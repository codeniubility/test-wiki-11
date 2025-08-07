import invariant from "invariant";
import filter from "lodash/filter";
import find from "lodash/find";
import isUndefined from "lodash/isUndefined";
import orderBy from "lodash/orderBy";
import { create } from "zustand";
import type { Required } from "utility-types";
import type { JSONObject } from "@shared/types";
import Share from "~/models/Share";
import type { Properties } from "~/types";
import { client } from "~/utils/ApiClient";
import RootStore from "./RootStore";
import Store, { RPCAction } from "./base/Store";

type SharesStoreState = {
  isFetching: boolean;
  isLoaded: boolean;
  data: Map<string, Share>;
  rootStore: RootStore;
  add: (data: any) => Share;
  remove: (id: string) => void;
  orderedData: Share[];
  published: Share[];
  revoke: (share: Share) => Promise<void>;
  create: (params: Required<Properties<Share>, "documentId">) => Promise<Share>;
  fetch: (documentId: string, options?: JSONObject) => Promise<any>;
  getByDocumentParents: (documentId: string) => Share | undefined;
  getByCollectionId: (collectionId: string) => Share | null | undefined;
  getByDocumentId: (documentId: string) => Share | null | undefined;
};

export const useSharesStore = create<SharesStoreState>((set, get) => ({
  isFetching: false,
  isLoaded: false,
  data: new Map(),
  rootStore: {} as RootStore,
  
  add: (data) => {
    const share = new Share(data, get().rootStore);
    set((state) => {
      const newData = new Map(state.data);
      newData.set(share.id, share);
      return { data: newData };
    });
    return share;
  },
  
  remove: (id) => {
    set((state) => {
      const newData = new Map(state.data);
      newData.delete(id);
      return { data: newData };
    });
  },
  
  get orderedData() {
    return orderBy(Array.from(get().data.values()), "createdAt", "asc");
  },
  
  get published() {
    return filter(get().orderedData, (share) => share.published);
  },
  
  revoke: async (share) => {
    await client.post("/shares.revoke", {
      id: share.id,
    });
    get().remove(share.id);
  },
  
  create: async (params) => {
    const item = get().getByDocumentId(params.documentId);
    if (item) {
      return item;
    }
    
    const res = await client.post("/shares.create", params);
    invariant(res?.data, "Share data should be available");
    return get().add(res.data);
  },
  
  fetch: async (documentId, options = {}) => {
    const item = get().getByDocumentId(documentId);
    if (item && !options.force) {
      return item;
    }
    set({ isFetching: true });
    
    try {
      const res = await client.post(`/shares.info`, {
        documentId,
      });
      
      if (isUndefined(res)) {
        return;
      }
      invariant(res?.data, "Data should be available");
      return res.data.shares.map(get().add);
    } finally {
      set({ isFetching: false });
    }
  },
  
  getByDocumentParents: (documentId) => {
    const { rootStore } = get();
    const document = rootStore.documents.get(documentId);
    if (!document) {
      return;
    }
    
    const collection = document.collectionId
      ? rootStore.collections.get(document.collectionId)
      : undefined;
    if (!collection) {
      return;
    }
    
    const parentIds = collection
      .pathToDocument(documentId)
      .slice(0, -1)
      .map((p) => p.id);
    
    for (const parentId of parentIds) {
      const share = get().getByDocumentId(parentId);
      
      if (share?.includeChildDocuments && share.published) {
        return share;
      }
    }
    
    return undefined;
  },
  
  getByCollectionId: (collectionId) =>
    find(get().orderedData, (share) => share.collectionId === collectionId),
  
  getByDocumentId: (documentId) =>
    find(get().orderedData, (share) => share.documentId === documentId),
}));

export default class SharesStore extends Store<Share> {
  actions = [
    RPCAction.Info,
    RPCAction.List,
    RPCAction.Create,
    RPCAction.Update,
  ];
  
  constructor(rootStore: RootStore) {
    super(rootStore, Share);
    useSharesStore.setState({ rootStore });
  }
}
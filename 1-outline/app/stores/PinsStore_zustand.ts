import invariant from "invariant";
import { create } from "zustand";
import Pin from "~/models/Pin";
import { PaginationParams } from "~/types";
import { client } from "~/utils/ApiClient";
import { AuthorizationError, NotFoundError } from "~/utils/errors";
import RootStore from "./RootStore";
import Store from "./base/Store";

type FetchParams = PaginationParams & { collectionId?: string };

type PinsStoreState = {
  isFetching: boolean;
  isLoaded: boolean;
  data: Map<string, Pin>;
  rootStore: RootStore;
  add: (data: any) => Pin;
  remove: (id: string) => void;
  orderedData: Pin[];
  home: Pin[];
  inCollection: (collectionId: string) => Pin[];
  fetchOne: ({
    documentId,
    collectionId,
  }: {
    documentId: string;
    collectionId: string | null;
  }) => Promise<Pin | undefined>;
  fetchPage: (params?: FetchParams) => Promise<Pin[]>;
};

export const usePinsStore = create<PinsStoreState>((set, get) => ({
  isFetching: false,
  isLoaded: false,
  data: new Map(),
  rootStore: {} as RootStore,
  
  add: (data) => {
    const pin = new Pin(data, get().rootStore);
    set((state) => {
      const newData = new Map(state.data);
      newData.set(pin.id, pin);
      return { data: newData };
    });
    return pin;
  },
  
  remove: (id) => {
    set((state) => {
      const newData = new Map(state.data);
      newData.delete(id);
      return { data: newData };
    });
  },
  
  get orderedData() {
    const pins = Array.from(get().data.values());
    
    return pins.sort((a, b) => {
      if (a.index === b.index) {
        return a.updatedAt > b.updatedAt ? -1 : 1;
      }
      
      return a.index < b.index ? -1 : 1;
    });
  },
  
  get home() {
    return get().orderedData.filter((pin) => !pin.collectionId);
  },
  
  inCollection: (collectionId) => {
    return get().orderedData.filter((pin) => pin.collectionId === collectionId);
  },
  
  fetchOne: async ({ documentId, collectionId }) => {
    const pin = get().orderedData.find(
      (p) => p.documentId === documentId && p.collectionId === collectionId
    );
    
    if (pin) {
      return pin;
    }
    
    set({ isFetching: true });
    
    try {
      const res = await client.post(`/pins.info`, {
        documentId,
        collectionId,
      });
      invariant(res?.data, "Data should be available");
      return get().add(res.data);
    } catch (err) {
      if (err instanceof AuthorizationError || err instanceof NotFoundError) {
        return;
      }
      throw err;
    } finally {
      set({ isFetching: false });
    }
  },
  
  fetchPage: async (params) => {
    set({ isFetching: true });
    
    try {
      const res = await client.post(`/pins.list`, params);
      invariant(res?.data, "Data not available");
      
      const { rootStore } = get();
      res.data.documents.forEach(rootStore.documents.add);
      
      const models = res.data.pins.map(get().add);
      set({ isLoaded: true });
      
      return models;
    } finally {
      set({ isFetching: false });
    }
  },
}));

export default class PinsStore extends Store<Pin> {
  constructor(rootStore: RootStore) {
    super(rootStore, Pin);
    usePinsStore.setState({ rootStore });
  }
}
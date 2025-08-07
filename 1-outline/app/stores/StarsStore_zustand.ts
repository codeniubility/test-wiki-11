import invariant from "invariant";
import { create } from "zustand";
import Star from "~/models/Star";
import { PaginationParams } from "~/types";
import { client } from "~/utils/ApiClient";
import RootStore from "./RootStore";
import Store from "./base/Store";

type StarsStoreState = {
  isFetching: boolean;
  isLoaded: boolean;
  data: Map<string, Star>;
  rootStore: RootStore;
  add: (data: any) => Star;
  remove: (id: string) => void;
  orderedData: Star[];
  fetchPage: (params?: PaginationParams) => Promise<Star[]>;
};

export const useStarsStore = create<StarsStoreState>((set, get) => ({
  isFetching: false,
  isLoaded: false,
  data: new Map(),
  rootStore: {} as RootStore,
  
  add: (data) => {
    const star = new Star(data, get().rootStore);
    set((state) => {
      const newData = new Map(state.data);
      newData.set(star.id, star);
      return { data: newData };
    });
    return star;
  },
  
  remove: (id) => {
    set((state) => {
      const newData = new Map(state.data);
      newData.delete(id);
      return { data: newData };
    });
  },
  
  get orderedData() {
    const stars = Array.from(get().data.values());
    
    return stars.sort((a, b) => {
      if (a.index === b.index) {
        return a.updatedAt > b.updatedAt ? -1 : 1;
      }
      
      return a.index < b.index ? -1 : 1;
    });
  },
  
  fetchPage: async (params) => {
    set({ isFetching: true });
    
    try {
      const res = await client.post(`/stars.list`, params);
      invariant(res?.data, "Data not available");
      
      const { rootStore } = get();
      res.data.documents.forEach(rootStore.documents.add);
      
      const models = res.data.stars.map(get().add);
      set({ isLoaded: true });
      
      return models;
    } finally {
      set({ isFetching: false });
    }
  },
}));

export default class StarsStore extends Store<Star> {
  constructor(rootStore: RootStore) {
    super(rootStore, Star);
    useStarsStore.setState({ rootStore });
  }
}
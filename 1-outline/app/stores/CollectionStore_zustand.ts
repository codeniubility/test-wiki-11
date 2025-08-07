import { create } from 'zustand'  
import { immer } from 'zustand/middleware/immer'  
import { subscribeWithSelector } from 'zustand/middleware'  
import { NavigationNode } from '@shared/types'
  
interface Collection {  
  id: string  
  name: string  
  data: ProsemirrorData  
  icon: string  
  color?: string | null  
  permission?: CollectionPermission  
  sharing: boolean  
  index: string  
  sort: { field: string; direction: "asc" | "desc" }  
  documents?: NavigationNode[]  
  url: string  
  urlId: string  
  archivedAt?: string  
  isPrivate: boolean  
  updatedAt: string  
  deletedAt?: string  
}  
  
interface CollectionStore {  
  // 状态  
  collections: Map<string, Collection>  
  isFetching: boolean  
  isSaving: boolean  
  isLoaded: boolean  
  activeCollectionId?: string  
    
  // 计算属性 (getters)  
  getActive: () => Collection | undefined  
  getAllActive: () => Collection[]  
  getOrderedData: () => Collection[]  
  getPrivate: () => Collection[]  
  getNonPrivate: () => Collection[]  
  getAll: () => Collection[]  
  getArchived: () => Collection[]  
  getNavigationNodes: () => NavigationNode[]  
    
  // 操作方法  
  add: (collection: Collection) => void  
  remove: (id: string) => void  
  get: (id: string) => Collection | undefined  
  clear: () => void  
    
  // API 方法  
  fetch: (id: string, options?: { force: boolean }) => Promise<Collection>  
  create: (params: Partial<Collection>) => Promise<Collection>  
  update: (params: Partial<Collection> & { id: string }) => Promise<Collection>  
  delete: (collection: Collection) => Promise<void>  
  archive: (collection: Collection) => Promise<void>  
  restore: (collection: Collection) => Promise<void>  
  move: (collectionId: string, index: string) => Promise<void>  
  import: (attachmentId: string, options: any) => Promise<void>  
  export: (format: string, includeAttachments: boolean) => Promise<void>  
    
  // Collection 实例方法  
  star: (collection: Collection, index?: string) => Promise<void>  
  unstar: (collection: Collection) => Promise<void>  
  subscribe: (collection: Collection) => Promise<void>  
  unsubscribe: (collection: Collection) => Promise<void>  
  exportCollection: (collection: Collection, format: string, includeAttachments: boolean) => Promise<void>  
    
  // 设置方法  
  setActiveCollectionId: (id?: string) => void  
  setFetching: (fetching: boolean) => void  
  setSaving: (saving: boolean) => void  
  setLoaded: (loaded: boolean) => void  
}  
  
export const useCollectionStore = create<CollectionStore>()(  
  subscribeWithSelector(  
    immer((set, get) => ({  
      // 初始状态  
      collections: new Map(),  
      isFetching: false,  
      isSaving: false,  
      isLoaded: false,  
      activeCollectionId: undefined,  
        
      // 计算属性实现  
      getActive: () => {  
        const { activeCollectionId, collections } = get()  
        return activeCollectionId ? collections.get(activeCollectionId) : undefined  
      },  
        
      getAllActive: () => {  
        return get().getOrderedData().filter(c => !c.archivedAt && !c.deletedAt)  
      },  
        
      getOrderedData: () => {  
        const { collections } = get()  
        let collectionsArray = Array.from(collections.values())  
        collectionsArray = collectionsArray  
          .filter(collection => !collection.deletedAt)  
          // 这里需要权限检查，简化处理  
          
        return collectionsArray.sort((a, b) => {  
          if (a.index === b.index) {  
            return a.updatedAt > b.updatedAt ? -1 : 1  
          }  
          return a.index < b.index ? -1 : 1  
        })  
      },  
        
      getPrivate: () => {  
        return get().getAll().filter(collection => collection.isPrivate)  
      },  
        
      getNonPrivate: () => {  
        return get().getAll().filter(collection => !collection.archivedAt && !collection.deletedAt && !collection.isPrivate)  
      },  
        
      getAll: () => {  
        const { collections } = get()  
        return Array.from(collections.values()).sort((a, b) => a.name.localeCompare(b.name))  
      },  
        
      getArchived: () => {  
        return get().getOrderedData()  
          .filter(c => c.archivedAt && !c.deletedAt)  
          .sort((a, b) => (b.archivedAt || '').localeCompare(a.archivedAt || ''))  
      },  
        
      getNavigationNodes: () => {  
        return get().getOrderedData().map(collection => ({  
          type: 'collection' as const,  
          id: collection.id,  
          title: collection.name,  
          color: collection.color,  
          icon: collection.icon,  
          children: collection.documents || [],  
          url: collection.url,  
        }))  
      },  
        
      // 基础操作  
      add: (collection) => set(state => {  
        state.collections.set(collection.id, collection)  
      }),  
        
      remove: (id) => set(state => {  
        state.collections.delete(id)  
      }),  
        
      get: (id) => {  
        return get().collections.get(id)  
      },  
        
      clear: () => set(state => {  
        state.collections.clear()  
      }),  
        
      // API 方法实现  
      fetch: async (id, options) => {  
        const { collections, setFetching } = get()  
        const existing = collections.get(id)  
          
        if (existing && !options?.force) {  
          return existing  
        }  
          
        setFetching(true)  
        try {  
          const res = await client.post('/collections.info', { id })  
          const collection = res.data  
            
          set(state => {  
            state.collections.set(collection.id, collection)  
          })  
            
          // 获取文档结构  
          await get().fetchDocuments(collection.id)  
            
          return collection  
        } finally {  
          setFetching(false)  
        }  
      },  
        
      create: async (params) => {  
        const { setSaving } = get()  
        setSaving(true)  
          
        try {  
          const res = await client.post('/collections.create', params)  
          const collection = res.data  
            
          set(state => {  
            state.collections.set(collection.id, collection)  
          })  
            
          return collection  
        } finally {  
          setSaving(false)  
        }  
      },  
        
      update: async (params) => {  
        const { setSaving } = get()  
        setSaving(true)  
          
        try {  
          const res = await client.post('/collections.update', params)  
          const collection = res.data  
            
          set(state => {  
            state.collections.set(collection.id, collection)  
          })  
            
          return collection  
        } finally {  
          setSaving(false)  
        }  
      },  
        
      delete: async (collection) => {  
        await client.post('/collections.delete', { id: collection.id })  
        set(state => {  
          state.collections.delete(collection.id)  
        })  
      },  
        
      archive: async (collection) => {  
        const res = await client.post('/collections.archive', { id: collection.id })  
        set(state => {  
          state.collections.set(collection.id, res.data)  
        })  
      },  
        
      restore: async (collection) => {  
        const res = await client.post('/collections.restore', { id: collection.id })  
        set(state => {  
          state.collections.set(collection.id, res.data)  
        })  
      },  
        
      move: async (collectionId, index) => {  
        const res = await client.post('/collections.move', { id: collectionId, index })  
        set(state => {  
          const collection = state.collections.get(collectionId)  
          if (collection) {  
            collection.index = res.data.index  
          }  
        })  
      },  
        
      import: async (attachmentId, options) => {  
        await client.post('/collections.import', { attachmentId, ...options })  
      },  
        
      export: async (format, includeAttachments) => {  
        return client.post('/collections.export_all', { format, includeAttachments })  
      },  
        
      // Collection 实例方法  
      star: async (collection, index) => {  
        // 这里需要调用 stars store，简化处理  
        await client.post('/stars.create', { collectionId: collection.id, index })  
      },  
        
      unstar: async (collection) => {  
        // 这里需要调用 stars store，简化处理  
        await client.post('/stars.delete', { collectionId: collection.id })  
      },  
        
      subscribe: async (collection) => {  
        await client.post('/subscriptions.create', {   
          collectionId: collection.id,   
          event: 'documents.create'   
        })  
      },  
        
      unsubscribe: async (collection) => {  
        await client.post('/subscriptions.delete', { collectionId: collection.id })  
      },  
        
      exportCollection: async (collection, format, includeAttachments) => {  
        return client.post('/collections.export', {  
          id: collection.id,  
          format,  
          includeAttachments,  
        })  
      },  
        
      // 辅助方法  
      fetchDocuments: async (collectionId) => {  
        const res = await client.post('/collections.documents', { id: collectionId })  
        set(state => {  
          const collection = state.collections.get(collectionId)  
          if (collection) {  
            collection.documents = res.data  
          }  
        })  
      },  
        
      // 设置方法  
      setActiveCollectionId: (id) => set(state => {  
        state.activeCollectionId = id  
      }),  
        
      setFetching: (fetching) => set(state => {  
        state.isFetching = fetching  
      }),  
        
      setSaving: (saving) => set(state => {  
        state.isSaving = saving  
      }),  
        
      setLoaded: (loaded) => set(state => {  
        state.isLoaded = loaded  
      }),  
    }))  
  )  
)
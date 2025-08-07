import { create } from 'zustand'  
import { immer } from 'zustand/middleware/immer'  
import { subscribeWithSelector } from 'zustand/middleware'  
  
interface Document {  
  id: string  
  urlId: string  
  title: string  
  summary: string  
  data: ProsemirrorData  
  text?: string  
  content?: ProsemirrorData | null  
  state?: Uint8Array | null  
  template: boolean  
  fullWidth: boolean  
  insightsEnabled: boolean  
  icon?: string | null  
  color?: string | null  
  collectionId?: string | null  
  parentDocumentId?: string | null  
  collaboratorIds: string[]  
  publishedAt?: Date | null  
  archivedAt?: string  
  deletedAt?: string  
  updatedAt: string  
  createdAt: string  
  templateId?: string  
  embedsDisabled: boolean  
  lastViewedAt?: string  
  isSaving?: boolean  
}  
  
interface DocumentStore {  
  // 状态  
  documents: Map<string, Document>  
  backlinks: Map<string, string[]>  
  movingDocumentId: string | null  
  sharedCache: Map<string, { sharedTree: NavigationNode; team: PublicTeam } | undefined>  
  isFetching: boolean  
  isSaving: boolean  
  isLoaded: boolean  
  activeDocumentId?: string  
    
  // 计算属性 (getters)  
  getActive: () => Document | undefined  
  getAll: () => Document[]  
  getRecentlyViewed: () => Document[]  
  getRecentlyUpdated: () => Document[]  
  getTemplates: () => Document[]  
  getArchived: () => Document[]  
  getDeleted: () => Document[]  
  getTemplatesAlphabetical: () => Document[]  
    
  // 文档状态检查  
  isArchived: (doc: Document) => boolean  
  isDeleted: (doc: Document) => boolean  
  isTemplate: (doc: Document) => boolean  
  isDraft: (doc: Document) => boolean  
    
  // 操作方法  
  add: (document: Document) => void  
  remove: (id: string) => void  
  get: (id: string) => Document | undefined  
  clear: () => void  
    
  // API 方法  
  fetch: (id: string, options?: { force?: boolean; prefetch?: boolean }) => Promise<Document>  
  fetchWithSharedTree: (id: string, options?: { shareId?: string; force?: boolean }) => Promise<{ document: Document; team?: PublicTeam; sharedTree?: NavigationNode }>  
  create: (params: Partial<Document>) => Promise<Document>  
  update: (params: Partial<Document> & { id: string }) => Promise<Document>  
  save: (document: Document, fields?: Partial<Document>, options?: any) => Promise<Document>  
  delete: (document: Document, options?: { permanent?: boolean }) => Promise<void>  
  archive: (document: Document) => Promise<void>  
  restore: (document: Document, options?: { revisionId?: string; collectionId?: string }) => Promise<void>  
  unpublish: (document: Document, options?: { detach?: boolean }) => Promise<void>  
  templatize: (params: { id: string; collectionId: string | null; publish: boolean }) => Promise<Document | null>  
    
  // 获取方法  
  fetchChildDocuments: (documentId: string) => Promise<void>  
  fetchBacklinks: (documentId: string) => Promise<void>  
  fetchNamedPage: (request?: string, options?: any) => Promise<Document[]>  
  fetchRecentlyViewed: (options?: any) => Promise<Document[]>  
  fetchRecentlyUpdated: (options?: any) => Promise<Document[]>  
  fetchStarred: (options?: any) => Promise<Document[]>  
  fetchArchived: (options?: any) => Promise<Document[]>  
  fetchDeleted: (options?: any) => Promise<Document[]>  
    
  // 辅助方法  
  getBacklinkedDocuments: (documentId: string) => Document[]  
  getSharedTree: (documentId: string) => NavigationNode | undefined  
  inCollection: (collectionId: string) => Document[]  
  drafts: (options?: { collectionId?: string }) => Document[]  
  publishedInCollection: (collectionId: string) => Document[]  
    
  // Document 实例方法  
  shareDocument: (document: Document) => Promise<void>  
    
  // 设置方法  
  setActiveDocumentId: (id?: string) => void  
  setFetching: (fetching: boolean) => void  
  setSaving: (saving: boolean) => void  
  setLoaded: (loaded: boolean) => void  
  setMovingDocumentId: (id: string | null) => void  
}  
  
export const useDocumentStore = create<DocumentStore>()(  
  subscribeWithSelector(  
    immer((set, get) => ({  
      // 初始状态  
      documents: new Map(),  
      backlinks: new Map(),  
      movingDocumentId: null,  
      sharedCache: new Map(),  
      isFetching: false,  
      isSaving: false,  
      isLoaded: false,  
      activeDocumentId: undefined,  
        
      // 计算属性实现  
      getActive: () => {  
        const { activeDocumentId, documents } = get()  
        return activeDocumentId ? documents.get(activeDocumentId) : undefined  
      },  
        
      getAll: () => {  
        const { documents } = get()  
        return Array.from(documents.values()).filter(  
          d => !d.archivedAt && !d.deletedAt && !d.template  
        )  
      },  
        
      getRecentlyViewed: () => {  
        return get().getAll()  
          .filter(d => d.lastViewedAt)  
          .sort((a, b) => (b.lastViewedAt || '').localeCompare(a.lastViewedAt || ''))  
      },  
        
      getRecentlyUpdated: () => {  
        return get().getAll().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))  
      },  
        
      getTemplates: () => {  
        const { documents } = get()  
        return Array.from(documents.values())  
          .filter(d => !d.archivedAt && !d.deletedAt && d.template)  
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))  
      },  
        
      getArchived: () => {  
        const { documents } = get()  
        return Array.from(documents.values())  
          .filter(d => d.archivedAt && !d.deletedAt)  
          .sort((a, b) => (b.archivedAt || '').localeCompare(a.archivedAt || ''))  
      },  
        
      getDeleted: () => {  
        const { documents } = get()  
        return Array.from(documents.values())  
          .filter(d => d.deletedAt)  
          .sort((a, b) => (b.deletedAt || '').localeCompare(a.deletedAt || ''))  
      },  
        
      getTemplatesAlphabetical: () => {  
        return get().getTemplates().sort((a, b) => a.title.localeCompare(b.title))  
      },  
        
      // 文档状态检查  
      isArchived: (doc) => !!doc.archivedAt,  
      isDeleted: (doc) => !!doc.deletedAt,  
      isTemplate: (doc) => !!doc.template,  
      isDraft: (doc) => !doc.publishedAt,  
        
      // 基础操作  
      add: (document) => set(state => {  
        state.documents.set(document.id, document)  
      }),  
        
      remove: (id) => set(state => {  
        state.documents.delete(id)  
      }),  
        
      get: (id) => {  
        const { documents } = get()  
        return documents.get(id) || Array.from(documents.values()).find(doc => id.endsWith(doc.urlId))  
      },  
        
      clear: () => set(state => {  
        state.documents.clear()  
      }),  
        
      // API 方法实现  
      fetch: async (id, options = {}) => {  
        const { documents, setFetching } = get()  
        const existing = documents.get(id)  
          
        if (existing && !options.force) {  
          return existing  
        }  
          
        if (!options.prefetch) {  
          setFetching(true)  
        }  
          
        try {  
          const res = await client.post('/documents.info', { id })  
          const document = res.data  
            
          set(state => {  
            state.documents.set(document.id, document)  
          })  
            
          return document  
        } finally {  
          if (!options.prefetch) {  
            setFetching(false)  
          }  
        }  
      },  
        
      fetchWithSharedTree: async (id, options = {}) => {  
        const { documents, sharedCache, setFetching } = get()  
          
        if (!options.force) {  
          setFetching(true)  
        }  
          
        try {  
          const doc = documents.get(id)  
            
          if (doc && !options.shareId && !options.force) {  
            return { document: doc }  
          }  
            
          if (doc && options.shareId && !options.force && sharedCache.has(options.shareId)) {  
            return {  
              document: doc,  
              ...sharedCache.get(options.shareId)  
            }  
          }  
            
          const res = await client.post('/documents.info', {  
            id,  
            shareId: options.shareId,  
          })  
            
          const document = res.data.document  
            
          set(state => {  
            state.documents.set(document.id, document)  
              
            if (options.shareId) {  
              state.sharedCache.set(options.shareId, {  
                sharedTree: res.data.sharedTree,  
                team: res.data.team,  
              })  
            }  
          })  
            
          if (options.shareId) {  
            return {  
              document,  
              sharedTree: res.data.sharedTree,  
              team: res.data.team,  
            }  
          }  
            
          return { document }  
        } finally {  
          setFetching(false)  
        }  
      },  
        
      create: async (params) => {  
        const { setSaving } = get()  
        setSaving(true)  
          
        try {  
          const res = await client.post('/documents.create', params)  
          const document = res.data  
            
          set(state => {  
            state.documents.set(document.id, document)  
          })  
            
          return document  
        } finally {  
          setSaving(false)  
        }  
      },  
        
      update: async (params) => {  
        const { setSaving } = get()  
        setSaving(true)  
          
        try {  
          const res = await client.post('/documents.update', params)  
          const document = res.data  
            
          set(state => {  
            state.documents.set(document.id, document)  
          })  
            
          return document  
        } finally {  
          setSaving(false)  
        }  
      },  
        
      save: async (document, fields, options) => {  
        const params = fields || document  
          
        set(state => {  
          const doc = state.documents.get(document.id)  
          if (doc) {  
            doc.isSaving = true  
          }  
        })  
          
        try {  
          const res = await client.post('/documents.update', {  
            ...params,  
            id: document.id,  
            ...options,  
          })  
            
          const updatedDocument = res.data  
            
          set(state => {  
            state.documents.set(document.id, {  
              ...updatedDocument,  
              isSaving: false,  
            })  
          })  
            
          return updatedDocument  
        } finally {  
          set(state => {  
            const doc = state.documents.get(document.id)  
            if (doc) {  
              doc.isSaving = false  
            }  
          })  
        }  
      },  
        
      delete: async (document, options) => {  
        await client.post('/documents.delete', {  
          id: document.id,  
          ...options,  
        })  
          
        set(state => {  
          state.documents.delete(document.id)  
        })  
      },  
        
      archive: async (document) => {  
        const res = await client.post('/documents.archive', {  
          id: document.id,  
        })  
          
        set(state => {  
          state.documents.set(document.id, res.data)  
        })  
      },  
        
      restore: async (document, options = {}) => {  
        const res = await client.post('/documents.restore', {  
          id: document.id,  
          ...options,  
        })  
          
        set(state => {  
          state.documents.set(document.id, res.data)  
        })  
      },  
        
      unpublish: async (document, options = { detach: false }) => {  
        const res = await client.post('/documents.unpublish', {  
          id: document.id,  
          ...options,  
        })  
          
        set(state => {  
          state.documents.set(document.id, res.data)  
        })  
      },  
        
      templatize: async ({ id, collectionId, publish }) => {  
        const { documents } = get()  
        const doc = documents.get(id)  
          
        if (!doc || doc.template) {  
          return null  
        }  
          
        const res = await client.post('/documents.templatize', {  
          id,  
          collectionId,  
          publish,  
        })  
          
        set(state => {  
          state.documents.set(res.data.id, res.data)  
        })  
          
        return documents.get(res.data.id) || null  
      },
    }))
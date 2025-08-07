// import { create } from "zustand";
// import invariant from "invariant";
// import { client } from "~/utils/ApiClient";
// import { CollectionPermission, DocumentPermission } from "@shared/types";
// import { PaginationParams } from "~/types";
// import { CollectionPermission, DocumentPermission } from "@shared/types";
// import { PaginationParams } from "~/types";

// export const PAGINATION_SYMBOL = Symbol("pagination");

// export interface Membership {
//   id: string;
//   userId: string;
//   collectionId: string;
//   permission: CollectionPermission;
// }

// export interface GroupMembership {
//   id: string;
//   groupId: string;
//   documentId?: string;
//   collectionId?: string;
//   sourceId?: string;
//   permission: CollectionPermission | DocumentPermission;
// }

// export interface PaginatedResponse<T> extends Array<T> {
//   [PAGINATION_SYMBOL]?: {
//     limit: number;
//     offset: number;
//     total: number;
//   };
// }

// export interface MembershipsState {
//   memberships: Membership[];
//   isLoaded: boolean;
//   isFetching: boolean;
//   fetchPage: (params?: PaginationParams & { id?: string }) => Promise<PaginatedResponse<Membership>>;
//   create: (params: {
//     collectionId: string;
//     userId: string;
//     permission?: CollectionPermission;
//   }) => Promise<Membership>;
//   delete: (params: {
//     collectionId: string;
//     userId: string;
//   }) => Promise<void>;
//   removeCollectionMemberships: (collectionId: string) => void;
//   inCollection: (collectionId: string) => Membership[];
// }

// export interface GroupMembershipsState {
//   groupMemberships: GroupMembership[];
//   isLoaded: boolean;
//   isFetching: boolean;
//   fetchPage: (params: PaginationParams & {
//     documentId?: string;
//     collectionId?: string;
//     groupId?: string;
//   }) => Promise<PaginatedResponse<GroupMembership>>;
//   create: (params: {
//     collectionId?: string;
//     documentId?: string;
//     groupId: string;
//     permission?: CollectionPermission | DocumentPermission;
//   }) => Promise<GroupMembership>;
//   delete: (params: {
//     collectionId?: string;
//     documentId?: string;
//     groupId: string;
//   }) => Promise<void>;
//   inCollection: (collectionId: string) => GroupMembership[];
//   inDocument: (documentId: string) => GroupMembership[];
// }

// export const useGroupMembershipsStore = create<GroupMembershipsState>((set, get) => ({
//   groupMemberships: [],
//   isLoaded: false,
//   isFetching: false,

//   fetchPage: async ({
//     collectionId,
//     documentId,
//     ...params
//   }: PaginationParams & {
//     documentId?: string;
//     collectionId?: string;
//     groupId?: string;
//   }) => {
//     set({ isFetching: true });

//     try {
//       const res = collectionId
//         ? await client.post(`/collections.group_memberships`, {
//             id: collectionId,
//             ...params,
//           })
//         : documentId
//         ? await client.post(`/documents.group_memberships`, {
//             id: documentId,
//             ...params,
//           })
//         : await client.post(`/groupMemberships.list`, params);
//       invariant(res?.data, "Data not available");

//       // Add groups and documents to their respective stores
//       res.data.groups?.forEach((group: any) => {
//         // Add group to groups store
//       });
//       res.data.documents?.forEach((document: any) => {
//         // Add document to documents store
//       });

//       const groupMemberships = res.data.groupMemberships;
//       set((state) => ({
//         groupMemberships,
//         isLoaded: true,
//         isFetching: false,
//       }));

//       const response = [...groupMemberships] as PaginatedResponse<GroupMembership>;
//       response[PAGINATION_SYMBOL] = res.pagination;
//       return response;
//     } finally {
//       set({ isFetching: false });
//     }
//   },

//   create: async ({
//     collectionId,
//     documentId,
//     groupId,
//     permission,
//   }: {
//     collectionId?: string;
//     documentId?: string;
//     groupId: string;
//     permission?: CollectionPermission | DocumentPermission;
//   }) => {
//     const res = collectionId
//       ? await client.post("/collections.add_group", {
//           id: collectionId,
//           groupId,
//           permission,
//         })
//       : await client.post("/documents.add_group", {
//           id: documentId,
//           groupId,
//           permission,
//         });
//     invariant(res?.data, "Membership data should be available");

//     const groupMemberships = res.data.groupMemberships;
//     set((state) => ({
//       groupMemberships: [...state.groupMemberships, ...groupMemberships],
//     }));

//     return groupMemberships[0];
//   },

//   delete: async ({
//     collectionId,
//     documentId,
//     groupId,
//   }: {
//     collectionId?: string;
//     documentId?: string;
//     groupId: string;
//   }) => {
//     collectionId
//       ? await client.post("/collections.remove_group", {
//           id: collectionId,
//           groupId,
//         })
//       : await client.post("/documents.remove_group", {
//           id: documentId,
//           groupId,
//         });

//     set((state) => ({
//       groupMemberships: state.groupMemberships.filter(
//         (m) =>
//           !(
//             m.groupId === groupId &&
//             ((collectionId && m.collectionId === collectionId) ||
//               (documentId && m.documentId === documentId))
//           )
//       ),
//     }));
//   },

//   inCollection: (collectionId: string) => {
//     return get().groupMemberships.filter(
//       (membership) => membership.collectionId === collectionId
//     );
//   },

//   inDocument: (documentId: string) => {
//     return get().groupMemberships.filter(
//       (membership) => membership.documentId === documentId
//     );
//   },
// }));

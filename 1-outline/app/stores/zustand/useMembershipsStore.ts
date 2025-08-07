// import { create } from "zustand";
// import invariant from "invariant";
// import { client } from "~/utils/ApiClient";
// import { CollectionPermission } from "@shared/types";
// import { PaginationParams } from "~/types";
// import { MembershipsState, Membership, PaginatedResponse } from "./types";

// const PAGINATION_SYMBOL = Symbol("pagination");

// export const useMembershipsStore = create<MembershipsState>((set, get) => ({
//   memberships: [],
//   isLoaded: false,
//   isFetching: false,

//   fetchPage: async (params?: PaginationParams & { id?: string }) => {
//     set({ isFetching: true });

//     try {
//       const res = await client.post(`/collections.memberships`, params);
//       invariant(res?.data, "Data not available");

//       // Add users to the users store (you'll need to implement this)
//       res.data.users.forEach((user: any) => {
//         // Add user to users store
//       });

//       const memberships = res.data.memberships;
//       set((state) => ({
//         memberships,
//         isLoaded: true,
//         isFetching: false,
//       }));

//       const response = [...memberships] as PaginatedResponse<Membership>;
//       response[PAGINATION_SYMBOL] = res.pagination;
//       return response;
//     } finally {
//       set({ isFetching: false });
//     }
//   },

//   create: async ({
//     collectionId,
//     userId,
//     permission,
//   }: {
//     collectionId: string;
//     userId: string;
//     permission?: CollectionPermission;
//   }) => {
//     const res = await client.post("/collections.add_user", {
//       id: collectionId,
//       userId,
//       permission,
//     });
//     invariant(res?.data, "Membership data should be available");

//     // Add users to the users store
//     res.data.users.forEach((user: any) => {
//       // Add user to users store
//     });

//     const memberships = res.data.memberships;
//     set((state) => ({
//       memberships: [...state.memberships, ...memberships],
//     }));

//     return memberships[0];
//   },

//   delete: async ({
//     collectionId,
//     userId,
//   }: {
//     collectionId: string;
//     userId: string;
//   }) => {
//     await client.post("/collections.remove_user", {
//       id: collectionId,
//       userId,
//     });

//     set((state) => ({
//       memberships: state.memberships.filter(
//         (m) => !(m.userId === userId && m.collectionId === collectionId)
//       ),
//     }));
//   },

//   removeCollectionMemberships: (collectionId: string) => {
//     set((state) => ({
//       memberships: state.memberships.filter(
//         (m) => m.collectionId !== collectionId
//       ),
//     }));
//   },

//   inCollection: (collectionId: string) => {
//     return get().memberships.filter(
//       (membership) => membership.collectionId === collectionId
//     );
//   },
// }));

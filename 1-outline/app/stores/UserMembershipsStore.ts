import invariant from "invariant";
import { action, runInAction, computed } from "mobx";
import UserMembership from "~/models/UserMembership";
import { PaginationParams } from "~/types";
import { client } from "~/utils/ApiClient";
import RootStore from "./RootStore";
import Store, { PAGINATION_SYMBOL, RPCAction } from "./base/Store";

/*

These three stores manage different types of membership relationships in Outline's permission system. <cite/>

## UserMembershipsStore

`UserMembershipsStore` manages individual user access to specific documents. [1](#1-0)  It handles document-level permissions where users are directly granted access to individual documents. [2](#1-1) 

The store provides methods to:
- Fetch documents shared with the current user via `/userMemberships.list`
- Fetch all users with access to a specific document via `/documents.memberships` 
- Create and delete individual user permissions for documents [3](#1-2) 

## MembershipsStore

`MembershipsStore` manages user memberships at the collection level. [4](#1-3)  It handles permissions where users are granted access to entire collections rather than individual documents. [5](#1-4) 

The store provides methods to:
- Fetch collection memberships via `/collections.memberships`
- Add users to collections via `/collections.add_user`
- Remove users from collections via `/collections.remove_user` [6](#1-5) 

## GroupMembershipsStore

`GroupMembershipsStore` manages group-based permissions for both collections and documents. [7](#1-6)  Instead of granting permissions to individual users, it grants permissions to groups of users. [8](#1-7) 

The store handles three different API endpoints based on context:
- `/collections.group_memberships` for collection-level group access
- `/documents.group_memberships` for document-level group access  
- `/groupMemberships.list` for listing all group memberships [9](#1-8) 


*/
export default class UserMembershipsStore extends Store<UserMembership> {
  actions = [
    RPCAction.List,
    RPCAction.Create,
    RPCAction.Delete,
    RPCAction.Update,
  ];

  constructor(rootStore: RootStore) {
    super(rootStore, UserMembership);
  }

  @action
  fetchPage = async (
    params?: PaginationParams | undefined
  ): Promise<UserMembership[]> => {
    this.isFetching = true;

    try {
      // userMemberships.list filters by the current user's ID and returns documents shared with them
      // https://deepwiki.com/search/-fetchpage-async-params-pagina_758f184c-1df9-4512-9887-8eb16b59ab49#1
      const res = await client.post(`/userMemberships.list`, params);
      invariant(res?.data, "Data not available");

      return runInAction(`UserMembershipsStore#fetchPage`, () => {
        res.data.documents.forEach(this.rootStore.documents.add);
        this.addPolicies(res.policies);
        this.isLoaded = true;
        return res.data.memberships.map(this.add);
      });
    } finally {
      this.isFetching = false;
    }
  };

  @action
  fetchDocumentMemberships = async (
    params: (PaginationParams & { id: string }) | undefined
  ): Promise<UserMembership[]> => {
    this.isFetching = true;

    try {
      // documents.memberships filters by document ID and returns all users with access to that document
      const res = await client.post(`/documents.memberships`, params);
      invariant(res?.data, "Data not available");

      return runInAction(`MembershipsStore#fetchDocmentMemberships`, () => {
        res.data.users.forEach(this.rootStore.users.add);

        const response = res.data.memberships.map(this.add);
        this.isLoaded = true;

        response[PAGINATION_SYMBOL] = res.pagination;
        return response;
      });
    } finally {
      this.isFetching = false;
    }
  };

  @action
  async create({ documentId, userId, permission }: Partial<UserMembership>) {
    const res = await client.post("/documents.add_user", {
      id: documentId,
      userId,
      permission,
    });

    return runInAction(`UserMembershipsStore#create`, () => {
      invariant(res?.data, "Membership data should be available");
      res.data.users.forEach(this.rootStore.users.add);

      const memberships = res.data.memberships.map(this.add);
      return memberships[0];
    });
  }

  @action
  async delete({ documentId, userId }: UserMembership) {
    await client.post("/documents.remove_user", {
      id: documentId,
      userId,
    });
    this.removeAll({ userId, documentId });
  }

  @computed
  get orderedData(): UserMembership[] {
    const memberships = Array.from(this.data.values());

    return memberships.sort((a, b) => {
      if (a.index === b.index) {
        return a.updatedAt > b.updatedAt ? -1 : 1;
      }

      return a.index < b.index ? -1 : 1;
    });
  }
}

import { type GroceryList, type GroceryItem, type InsertGroceryList, type InsertGroceryItem, type UpdateGroceryList, type UpdateGroceryItem } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Grocery Lists
  getGroceryLists(): Promise<GroceryList[]>;
  getGroceryList(id: string): Promise<GroceryList | undefined>;
  createGroceryList(list: InsertGroceryList): Promise<GroceryList>;
  updateGroceryList(id: string, updates: UpdateGroceryList): Promise<GroceryList | undefined>;
  deleteGroceryList(id: string): Promise<boolean>;

  // Grocery Items
  getGroceryItems(listId: string): Promise<GroceryItem[]>;
  getGroceryItem(id: string): Promise<GroceryItem | undefined>;
  createGroceryItem(item: InsertGroceryItem): Promise<GroceryItem>;
  updateGroceryItem(id: string, updates: UpdateGroceryItem): Promise<GroceryItem | undefined>;
  deleteGroceryItem(id: string): Promise<boolean>;
  getAllGroceryItems(): Promise<GroceryItem[]>;
}

export class MemStorage implements IStorage {
  private groceryLists: Map<string, GroceryList>;
  private groceryItems: Map<string, GroceryItem>;

  constructor() {
    this.groceryLists = new Map();
    this.groceryItems = new Map();
  }

  // Grocery Lists
  async getGroceryLists(): Promise<GroceryList[]> {
    return Array.from(this.groceryLists.values()).sort((a, b) => 
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async getGroceryList(id: string): Promise<GroceryList | undefined> {
    return this.groceryLists.get(id);
  }

  async createGroceryList(insertList: InsertGroceryList): Promise<GroceryList> {
    const id = randomUUID();
    const now = new Date();
    const list: GroceryList = {
      ...insertList,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.groceryLists.set(id, list);
    return list;
  }

  async updateGroceryList(id: string, updates: UpdateGroceryList): Promise<GroceryList | undefined> {
    const existing = this.groceryLists.get(id);
    if (!existing) return undefined;

    const updated: GroceryList = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.groceryLists.set(id, updated);
    return updated;
  }

  async deleteGroceryList(id: string): Promise<boolean> {
    // Delete all items in the list first
    const items = await this.getGroceryItems(id);
    for (const item of items) {
      this.groceryItems.delete(item.id);
    }
    
    return this.groceryLists.delete(id);
  }

  // Grocery Items
  async getGroceryItems(listId: string): Promise<GroceryItem[]> {
    return Array.from(this.groceryItems.values())
      .filter(item => item.listId === listId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  async getAllGroceryItems(): Promise<GroceryItem[]> {
    return Array.from(this.groceryItems.values());
  }

  async getGroceryItem(id: string): Promise<GroceryItem | undefined> {
    return this.groceryItems.get(id);
  }

  async createGroceryItem(insertItem: InsertGroceryItem): Promise<GroceryItem> {
    const id = randomUUID();
    const now = new Date();
    const item: GroceryItem = {
      ...insertItem,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.groceryItems.set(id, item);
    
    // Update the list's updatedAt timestamp
    await this.updateGroceryList(insertItem.listId, {});
    
    return item;
  }

  async updateGroceryItem(id: string, updates: UpdateGroceryItem): Promise<GroceryItem | undefined> {
    const existing = this.groceryItems.get(id);
    if (!existing) return undefined;

    const updated: GroceryItem = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.groceryItems.set(id, updated);
    
    // Update the list's updatedAt timestamp
    await this.updateGroceryList(existing.listId, {});
    
    return updated;
  }

  async deleteGroceryItem(id: string): Promise<boolean> {
    const item = this.groceryItems.get(id);
    if (item) {
      // Update the list's updatedAt timestamp
      await this.updateGroceryList(item.listId, {});
    }
    return this.groceryItems.delete(id);
  }
}

export const storage = new MemStorage();

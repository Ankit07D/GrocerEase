import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertGroceryListSchema, insertGroceryItemSchema, updateGroceryListSchema, updateGroceryItemSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Grocery Lists routes
  app.get("/api/grocery-lists", async (req, res) => {
    try {
      const lists = await storage.getGroceryLists();
      res.json(lists);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch grocery lists" });
    }
  });

  app.get("/api/grocery-lists/:id", async (req, res) => {
    try {
      const list = await storage.getGroceryList(req.params.id);
      if (!list) {
        return res.status(404).json({ message: "Grocery list not found" });
      }
      res.json(list);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch grocery list" });
    }
  });

  app.post("/api/grocery-lists", async (req, res) => {
    try {
      const validatedData = insertGroceryListSchema.parse(req.body);
      const list = await storage.createGroceryList(validatedData);
      res.status(201).json(list);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create grocery list" });
    }
  });

  app.patch("/api/grocery-lists/:id", async (req, res) => {
    try {
      const validatedData = updateGroceryListSchema.parse(req.body);
      const list = await storage.updateGroceryList(req.params.id, validatedData);
      if (!list) {
        return res.status(404).json({ message: "Grocery list not found" });
      }
      res.json(list);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update grocery list" });
    }
  });

  app.delete("/api/grocery-lists/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteGroceryList(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Grocery list not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete grocery list" });
    }
  });

  // Grocery Items routes
  app.get("/api/grocery-lists/:listId/items", async (req, res) => {
    try {
      const items = await storage.getGroceryItems(req.params.listId);
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch grocery items" });
    }
  });

  app.get("/api/grocery-items", async (req, res) => {
    try {
      const items = await storage.getAllGroceryItems();
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch grocery items" });
    }
  });

  app.get("/api/grocery-items/:id", async (req, res) => {
    try {
      const item = await storage.getGroceryItem(req.params.id);
      if (!item) {
        return res.status(404).json({ message: "Grocery item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch grocery item" });
    }
  });

  app.post("/api/grocery-items", async (req, res) => {
    try {
      const validatedData = insertGroceryItemSchema.parse(req.body);
      const item = await storage.createGroceryItem(validatedData);
      res.status(201).json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create grocery item" });
    }
  });

  app.patch("/api/grocery-items/:id", async (req, res) => {
    try {
      const validatedData = updateGroceryItemSchema.parse(req.body);
      const item = await storage.updateGroceryItem(req.params.id, validatedData);
      if (!item) {
        return res.status(404).json({ message: "Grocery item not found" });
      }
      res.json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update grocery item" });
    }
  });

  app.delete("/api/grocery-items/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteGroceryItem(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Grocery item not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete grocery item" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

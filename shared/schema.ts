import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const groceryLists = pgTable("grocery_lists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  color: text("color").notNull().default("#34C759"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const groceryItems = pgTable("grocery_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  listId: varchar("list_id").notNull().references(() => groceryLists.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(),
  unit: text("unit").notNull().default("gram"),
  price: decimal("price", { precision: 10, scale: 2 }),
  completed: boolean("completed").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertGroceryListSchema = createInsertSchema(groceryLists).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertGroceryItemSchema = createInsertSchema(groceryItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  quantity: z.number().positive(),
  price: z.number().positive().optional(),
});

export const updateGroceryListSchema = insertGroceryListSchema.partial();
export const updateGroceryItemSchema = insertGroceryItemSchema.partial().extend({
  quantity: z.number().positive().optional(),
  price: z.number().positive().optional(),
});

export type GroceryList = typeof groceryLists.$inferSelect;
export type GroceryItem = typeof groceryItems.$inferSelect;
export type InsertGroceryList = z.infer<typeof insertGroceryListSchema>;
export type InsertGroceryItem = z.infer<typeof insertGroceryItemSchema>;
export type UpdateGroceryList = z.infer<typeof updateGroceryListSchema>;
export type UpdateGroceryItem = z.infer<typeof updateGroceryItemSchema>;

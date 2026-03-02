import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";

export const servers = pgTable("servers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  game: text("game").notNull(), // e.g. Minecraft, GTA RP, Rust, FiveM, CS2, Valorant
  address: text("address").notNull(),
  port: integer("port").notNull(),
  bannerUrl: text("banner_url"),
  status: text("status").default('online'), // online, offline
  votes: integer("votes").default(0),
  tags: text("tags").array(),
  ownerId: text("owner_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertServerSchema = createInsertSchema(servers).omit({ 
  id: true, 
  createdAt: true, 
  votes: true,
  ownerId: true // We'll set this on the backend
});

export type Server = typeof servers.$inferSelect;
export type InsertServer = z.infer<typeof insertServerSchema>;

export type CreateServerRequest = InsertServer;
export type UpdateServerRequest = Partial<InsertServer>;

export interface ServerQueryParams {
  search?: string;
  game?: string;
  sortBy?: 'votes' | 'recent';
}

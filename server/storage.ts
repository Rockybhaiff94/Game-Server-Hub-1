import { db } from "./db";
import { servers, type Server, type InsertServer, type CreateServerRequest, type UpdateServerRequest, type ServerQueryParams } from "@shared/schema";
import { eq, like, desc, ilike, and } from "drizzle-orm";

export interface IStorage {
  getServers(query?: ServerQueryParams): Promise<Server[]>;
  getServer(id: number): Promise<Server | undefined>;
  createServer(server: CreateServerRequest): Promise<Server>;
  updateServer(id: number, updates: UpdateServerRequest): Promise<Server>;
  deleteServer(id: number): Promise<void>;
  voteForServer(id: number): Promise<Server>;
}

export class DatabaseStorage implements IStorage {
  async getServers(query?: ServerQueryParams): Promise<Server[]> {
    let conditions = [];
    
    if (query?.search) {
      conditions.push(ilike(servers.name, `%${query.search}%`));
    }
    
    if (query?.game) {
      conditions.push(eq(servers.game, query.game));
    }

    let q = db.select().from(servers);
    
    if (conditions.length > 0) {
      q = q.where(and(...conditions)) as any;
    }
    
    if (query?.sortBy === 'recent') {
      q = q.orderBy(desc(servers.createdAt)) as any;
    } else {
      q = q.orderBy(desc(servers.votes)) as any;
    }

    return await q;
  }

  async getServer(id: number): Promise<Server | undefined> {
    const [server] = await db.select().from(servers).where(eq(servers.id, id));
    return server;
  }

  async createServer(server: CreateServerRequest): Promise<Server> {
    const [newServer] = await db.insert(servers).values({
      ...server,
      ownerId: "system", // We'll add real auth later
    }).returning();
    return newServer;
  }

  async updateServer(id: number, updates: UpdateServerRequest): Promise<Server> {
    const [updated] = await db.update(servers)
      .set(updates)
      .where(eq(servers.id, id))
      .returning();
    return updated;
  }

  async deleteServer(id: number): Promise<void> {
    await db.delete(servers).where(eq(servers.id, id));
  }

  async voteForServer(id: number): Promise<Server> {
    const [server] = await db.select({ votes: servers.votes }).from(servers).where(eq(servers.id, id));
    if (!server) {
      throw new Error("Server not found");
    }
    const [updated] = await db.update(servers)
      .set({ votes: (server.votes || 0) + 1 })
      .where(eq(servers.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
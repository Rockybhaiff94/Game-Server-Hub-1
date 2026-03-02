import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // GET /api/servers
  app.get(api.servers.list.path, async (req, res) => {
    try {
      const query = api.servers.list.input?.parse(req.query) || {};
      const servers = await storage.getServers(query);
      res.json(servers);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid query parameters" });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  // GET /api/servers/:id
  app.get(api.servers.get.path, async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid server ID" });
    }
    const server = await storage.getServer(id);
    if (!server) {
      return res.status(404).json({ message: "Server not found" });
    }
    res.json(server);
  });

  // POST /api/servers
  app.post(api.servers.create.path, async (req, res) => {
    try {
      const input = api.servers.create.input.parse(req.body);
      const server = await storage.createServer(input);
      res.status(201).json(server);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // PUT /api/servers/:id
  app.put(api.servers.update.path, async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid server ID" });
    }
    try {
      const input = api.servers.update.input.parse(req.body);
      const server = await storage.getServer(id);
      if (!server) {
        return res.status(404).json({ message: "Server not found" });
      }
      const updated = await storage.updateServer(id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // DELETE /api/servers/:id
  app.delete(api.servers.delete.path, async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid server ID" });
    }
    const server = await storage.getServer(id);
    if (!server) {
      return res.status(404).json({ message: "Server not found" });
    }
    await storage.deleteServer(id);
    res.status(204).end();
  });

  // POST /api/servers/:id/vote
  app.post(api.servers.vote.path, async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid server ID" });
    }
    try {
      const updated = await storage.voteForServer(id);
      res.json(updated);
    } catch (err: any) {
      if (err.message === "Server not found") {
        return res.status(404).json({ message: "Server not found" });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Seed database if empty
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existing = await storage.getServers();
  if (existing.length === 0) {
    const serversToInsert = [
      {
        name: "Hypixel",
        description: "One of the largest and highest quality Minecraft Server Networks in the world, featuring original and fun games such as SkyBlock, BedWars, SkyWars, and many more!",
        game: "Minecraft",
        address: "mc.hypixel.net",
        port: 25565,
        status: "online",
        votes: 15420,
        tags: ["minigames", "skyblock", "bedwars"]
      },
      {
        name: "Grand RP",
        description: "The premier GTA V Roleplay experience. Build your criminal empire, join the police force, or live a peaceful life as a civilian. Endless possibilities!",
        game: "GTA RP",
        address: "play.grandrp.com",
        port: 30120,
        status: "online",
        votes: 8940,
        tags: ["roleplay", "economy", "custom-cars"]
      },
      {
        name: "Rustafied.com - Main",
        description: "The original and largest official Rust community. Vanilla gameplay on a large map with a massive population. Wipes weekly.",
        game: "Rust",
        address: "main.rustafied.com",
        port: 28015,
        status: "online",
        votes: 6230,
        tags: ["vanilla", "pvp", "weekly-wipe"]
      },
      {
        name: "CS2 Retakes - NA East",
        description: "Practice your retakes and holds with high-tier players on 128-tick servers. Custom plugins for smooth gameplay.",
        game: "CS2",
        address: "retakes.na.cs2servers.net",
        port: 27015,
        status: "online",
        votes: 3150,
        tags: ["retakes", "practice", "128tick"]
      },
      {
        name: "ValoCustoms - TenZ Scrims",
        description: "Custom 10-man lobbies for high Elo players. Must be Ascendant+ to join. Strictly moderated for quality games.",
        game: "Valorant",
        address: "us.valocustoms.net",
        port: 4000,
        status: "online",
        votes: 2100,
        tags: ["scrims", "competitive", "high-elo"]
      },
      {
        name: "Wynncraft",
        description: "The largest MMORPG in Minecraft. Explore a massive custom world, complete hundreds of quests, and level up your character!",
        game: "Minecraft",
        address: "play.wynncraft.com",
        port: 25565,
        status: "online",
        votes: 11200,
        tags: ["mmorpg", "quests", "custom-items"]
      }
    ];

    for (const s of serversToInsert) {
      await storage.createServer(s);
    }
  }
}

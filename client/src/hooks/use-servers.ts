import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type ServerInput, type ServerQueryParams } from "@shared/routes";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function useServers(params?: ServerQueryParams) {
  return useQuery({
    queryKey: [api.servers.list.path, params],
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      if (params?.search) queryParams.set("search", params.search);
      if (params?.game) queryParams.set("game", params.game);
      if (params?.sortBy) queryParams.set("sortBy", params.sortBy);
      
      const queryString = queryParams.toString();
      const url = `${api.servers.list.path}${queryString ? `?${queryString}` : ''}`;
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch servers");
      
      const data = await res.json();
      return parseWithLogging(api.servers.list.responses[200], data, "servers.list");
    },
  });
}

export function useServer(id: number) {
  return useQuery({
    queryKey: [api.servers.get.path, id],
    queryFn: async () => {
      if (isNaN(id)) return null;
      const url = buildUrl(api.servers.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch server details");
      
      const data = await res.json();
      return parseWithLogging(api.servers.get.responses[200], data, "servers.get");
    },
    enabled: !!id && !isNaN(id),
  });
}

export function useCreateServer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ServerInput) => {
      const validated = api.servers.create.input.parse(data);
      const res = await fetch(api.servers.create.path, {
        method: api.servers.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to create server");
      }
      
      const responseData = await res.json();
      return parseWithLogging(api.servers.create.responses[201], responseData, "servers.create");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.servers.list.path] }),
  });
}

export function useUpdateServer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & Partial<ServerInput>) => {
      const validated = api.servers.update.input.parse(updates);
      const url = buildUrl(api.servers.update.path, { id });
      const res = await fetch(url, {
        method: api.servers.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to update server");
      }
      
      const responseData = await res.json();
      return parseWithLogging(api.servers.update.responses[200], responseData, "servers.update");
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.servers.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.servers.get.path, variables.id] });
    },
  });
}

export function useDeleteServer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.servers.delete.path, { id });
      const res = await fetch(url, { 
        method: api.servers.delete.method, 
        credentials: "include" 
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to delete server");
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.servers.list.path] }),
  });
}

export function useVoteServer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.servers.vote.path, { id });
      const res = await fetch(url, { 
        method: api.servers.vote.method,
        credentials: "include" 
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to vote for server");
      }
      
      const responseData = await res.json();
      return parseWithLogging(api.servers.vote.responses[200], responseData, "servers.vote");
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [api.servers.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.servers.get.path, id] });
    },
  });
}

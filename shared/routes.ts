import { z } from 'zod';
import { insertServerSchema, servers } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string()
  })
};

export const api = {
  servers: {
    list: {
      method: 'GET' as const,
      path: '/api/servers' as const,
      input: z.object({
        search: z.string().optional(),
        game: z.string().optional(),
        sortBy: z.enum(['votes', 'recent']).optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof servers.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/servers/:id' as const,
      responses: {
        200: z.custom<typeof servers.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/servers' as const,
      input: insertServerSchema,
      responses: {
        201: z.custom<typeof servers.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/servers/:id' as const,
      input: insertServerSchema.partial(),
      responses: {
        200: z.custom<typeof servers.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/servers/:id' as const,
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    vote: {
      method: 'POST' as const,
      path: '/api/servers/:id/vote' as const,
      responses: {
        200: z.custom<typeof servers.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    }
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type ServerInput = z.infer<typeof api.servers.create.input>;
export type ServerResponse = z.infer<typeof api.servers.create.responses[201]>;
export type ServerListResponse = z.infer<typeof api.servers.list.responses[200]>;
export type ValidationError = z.infer<typeof errorSchemas.validation>;
export type NotFoundError = z.infer<typeof errorSchemas.notFound>;

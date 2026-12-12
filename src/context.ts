import { z } from 'zod';

/**
 * Who is asking, on what device, and what they are allowed to do. The request
 * usually already carries this; context makes it explicit.
 */
export const ContextSchema = z
  .object({
    viewer: z.object({
      role: z.string().min(1),
      id: z.string().optional(),
      locale: z.string().min(2).optional(),
    }),
    environment: z.object({
      theme: z.enum(['light', 'dark']),
      device: z.enum(['phone', 'tablet', 'desktop']),
    }),
    permissions: z.record(z.string(), z.boolean()),
  })
  .strict();

export type Context = z.infer<typeof ContextSchema>;

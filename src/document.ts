import { z } from 'zod';

/**
 * A document says what an interface is for. It names neither widgets nor
 * positions on a screen; those are the renderer's decisions.
 */
export const DocumentSchema = z
  .object({
    view: z.string().min(1),
    purpose: z.string().min(1),
    /** Named fields, each pointing at data by a reference such as `data.orders`. */
    content: z.record(z.string().min(1), z.string().min(1)),
    /** The fields that matter most, shown before the rest. */
    highlight: z.array(z.string()).optional(),
    /** What the viewer may do. Each name is matched against permissions. */
    actions: z.array(z.string().min(1)),
  })
  .strict();

export type Document = z.infer<typeof DocumentSchema>;

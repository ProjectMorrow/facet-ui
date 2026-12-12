import { z } from 'zod';

/**
 * A document says what an interface is for. It names neither widgets nor
 * positions on a screen; those are the renderer's decisions.
 */
/** Where the data for a field comes from, and what to call it on screen. */
const ReferenceSchema = z.union([
  z.string().min(1),
  z.object({ ref: z.string().min(1), label: z.string().min(1) }).strict(),
]);

/** An action: its name, and optionally the words shown for it. */
const ActionSchema = z.union([
  z.string().min(1),
  z.object({ key: z.string().min(1), label: z.string().min(1) }).strict(),
]);

export const DocumentSchema = z
  .object({
    view: z.string().min(1),
    purpose: z.string().min(1),
    /** Named fields, each pointing at data by a reference such as `data.orders`. */
    content: z.record(z.string().min(1), ReferenceSchema),
    /** The fields that matter most, shown before the rest. */
    highlight: z.array(z.string()).optional(),
    /** What the viewer may do. Each name is matched against permissions. */
    actions: z.array(ActionSchema),
  })
  .strict();

export type Document = z.infer<typeof DocumentSchema>;

/** The reference behind a field. */
export function referenceOf(field: Document['content'][string]): string {
  return typeof field === 'string' ? field : field.ref;
}

/** The words shown for a field, or its name when none are given. */
export function labelOf(field: Document['content'][string], key: string): string {
  return typeof field === 'string' ? key : field.label;
}

/** The name of an action, used to check permissions. */
export function actionKey(action: Document['actions'][number]): string {
  return typeof action === 'string' ? action : action.key;
}

/** The words shown for an action, or its name when none are given. */
export function actionLabel(action: Document['actions'][number]): string {
  return typeof action === 'string' ? action : action.label;
}

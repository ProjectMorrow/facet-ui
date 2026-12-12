import { actionKey, actionLabel, type Document } from './document.js';
import type { Context } from './context.js';

/**
 * Every choice the renderer makes lives in this file. Each rule is a plain
 * function of the document and the context, with nothing random or external,
 * so the same input always produces the same interface.
 */

export type Layout = 'single-column' | 'two-column';
export type Direction = 'ltr' | 'rtl';

/** Phones get one column. Larger screens get two. */
export function layoutFor(device: Context['environment']['device']): Layout {
  return device === 'phone' ? 'single-column' : 'two-column';
}

const RIGHT_TO_LEFT = /^(ar|he|fa)(-|$)/i;

/** Follow the viewer's language; default to left-to-right. */
export function directionFor(locale: string | undefined): Direction {
  return locale && RIGHT_TO_LEFT.test(locale) ? 'rtl' : 'ltr';
}

/** The fields shown first: the ones highlighted, then the ones about the viewer's role. */
export function emphasisedKeys(document: Document, role: string): string[] {
  const result: string[] = [];
  const add = (key: string) => {
    if (document.content[key] !== undefined && !result.includes(key)) result.push(key);
  };
  for (const key of document.highlight ?? []) add(key);
  const wanted = role.toLowerCase();
  for (const key of Object.keys(document.content)) {
    if (wanted.length > 0 && key.toLowerCase().includes(wanted)) add(key);
  }
  return result;
}

export interface VisibleAction {
  key: string;
  label: string;
  primary: boolean;
  why: string;
}

/** Only actions the viewer is allowed. The first of them is the primary one. */
export function visibleActions(
  document: Document,
  permissions: Record<string, boolean>
): VisibleAction[] {
  return document.actions
    .map(action => ({ action, key: actionKey(action) }))
    .filter(({ key }) => permissions[key] !== false)
    .map(({ action, key }, index) => ({
      key,
      label: actionLabel(action),
      primary: index === 0,
      why: permissions[key] === true ? `allowed by permissions` : `not restricted by permissions`,
    }));
}

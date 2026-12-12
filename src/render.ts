import { DocumentSchema, labelOf, referenceOf, type Document } from './document.js';
import { ContextSchema, type Context } from './context.js';
import { directionFor, emphasisedKeys, layoutFor, visibleActions, type Direction, type Layout } from './rules.js';

export type Item =
  | { kind: 'field'; key: string; ref: string; label: string; why: string }
  | { kind: 'action'; key: string; label: string; primary: boolean; why: string };

export interface Section {
  kind: 'section';
  /** `primary` holds what matters most; `secondary` holds the rest on wide screens. */
  key: 'primary' | 'secondary' | 'actions';
  why: string;
  children: Item[];
}

/**
 * The renderer's decisions, before any HTML is produced. Each field keeps the
 * data reference it is bound to; the reference is not shown to the viewer.
 */
export interface Decision {
  kind: 'root';
  view: string;
  purpose: string;
  layout: Layout;
  direction: Direction;
  theme: Context['environment']['theme'];
  why: string;
  sections: Section[];
}

/**
 * Turn one document and one context into an interface description. This is a
 * pure function: the same inputs always give the same result.
 */
export function render(documentInput: unknown, contextInput: unknown): Decision {
  const document = DocumentSchema.parse(documentInput);
  const context = ContextSchema.parse(contextInput);
  const layout = layoutFor(context.environment.device);
  const direction = directionFor(context.viewer.locale);
  const emphasised = emphasisedKeys(document, context.viewer.role);
  const rest = Object.keys(document.content).filter(key => !emphasised.includes(key));

  const field = (key: string, why: string): Item => ({
    kind: 'field',
    key,
    ref: referenceOf(document.content[key]),
    label: labelOf(document.content[key], key),
    why,
  });
  const whyFirst = (key: string): string =>
    document.highlight?.includes(key)
      ? `first: highlighted in the document`
      : `early: the field name mentions the role ${context.viewer.role}`;

  const sections: Section[] = [];
  sections.push({
    kind: 'section',
    key: 'primary',
    why: `${layout === 'two-column' ? 'left' : 'top'}: the fields that matter most`,
    children: emphasised.map(key => field(key, whyFirst(key))),
  });
  if (layout === 'two-column' && rest.length > 0) {
    sections.push({
      kind: 'section',
      key: 'secondary',
      why: 'right: the remaining fields on a wide screen',
      children: rest.map(key => field(key, 'after the emphasised fields')),
    });
  } else {
    sections[0].children.push(
      ...rest.map(key => field(key, 'after the emphasised fields')),
    );
  }
  sections.push({
    kind: 'section',
    key: 'actions',
    why: 'bottom: what the viewer may do',
    children: visibleActions(document, context.permissions).map<Item>(action => ({
      kind: 'action',
      key: action.key,
      label: action.label,
      primary: action.primary,
      why: action.why,
    })),
  });

  return {
    kind: 'root',
    view: document.view,
    purpose: document.purpose,
    layout,
    direction,
    theme: context.environment.theme,
    why: `interface for ${context.viewer.role} on ${context.environment.device}`,
    sections,
  };
}

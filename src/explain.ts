import type { Decision } from './render.js';

/** Every reason behind an interface, as plain lines. */
export function explain(decision: Decision): string[] {
  const lines = [`${decision.layout}: device of the viewer`, `${decision.direction}: language of the viewer`];
  for (const section of decision.sections) {
    lines.push(`section ${section.key}: ${section.why}`);
    for (const item of section.children) {
      lines.push(`  ${item.kind} ${item.key}: ${item.why}`);
    }
  }
  return lines;
}

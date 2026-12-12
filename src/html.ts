import type { Decision, Item, Section } from './render.js';

/** Escape every character that could be read as markup. */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const STYLE = `
:root { color-scheme: light dark; --bg: #ffffff; --fg: #1a1a1a; --panel: #f3f3f3; --accent: #1d4ed8; --accent-fg: #ffffff; }
[data-theme="dark"] { --bg: #141414; --fg: #f2f2f2; --panel: #232323; --accent: #8ab4f8; --accent-fg: #0b1a33; }
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; background: var(--bg); color: var(--fg); }
main { padding: 16px; }
[data-layout="two-column"] .columns { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
section { background: var(--panel); border-radius: 8px; padding: 12px; margin-bottom: 12px; }
h1 { font-size: 20px; margin: 0 0 4px; }
p { margin: 0 0 12px; }
.field { display: flex; justify-content: space-between; gap: 12px; padding: 4px 0; }
.field .ref { font-family: ui-monospace, monospace; opacity: .75; }
.action { margin: 0 8px 8px 0; padding: 8px 14px; border: 1px solid var(--fg); border-radius: 6px; background: transparent; color: var(--fg); font: inherit; cursor: pointer; }
.action[data-primary="true"] { background: var(--accent); border-color: var(--accent); color: var(--accent-fg); }
`;

function itemHtml(item: Item): string {
  if (item.kind === 'field') {
    return `<div class="field" title="${escapeHtml(item.why)}"><span class="label">${escapeHtml(item.key)}</span><span class="ref">${escapeHtml(item.ref)}</span></div>`;
  }
  return `<button type="button" class="action" data-primary="${item.primary}" title="${escapeHtml(item.why)}">${escapeHtml(item.key)}</button>`;
}

function sectionHtml(section: Section): string {
  const label = section.key === 'actions' ? 'Actions' : section.key === 'primary' ? 'Main' : 'More';
  return `<section aria-label="${label}" data-facet="${section.key}">${section.children.map(itemHtml).join('')}</section>`;
}

/** Plain accessible HTML for a decision. No scripts, nothing loaded from the network. */
export function toHtml(decision: Decision): string {
  const grouped = decision.sections.filter(section => section.key !== 'actions');
  const actions = decision.sections.find(section => section.key === 'actions');
  const columns = `<div class="columns">${grouped.map(sectionHtml).join('')}</div>`;
  return [
    '<!doctype html>',
    `<html lang="en" dir="${decision.direction}">`,
    '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${escapeHtml(decision.view)}</title>`,
    `<style>${STYLE}</style></head>`,
    `<body><main data-theme="${decision.theme}" data-layout="${decision.layout}">`,
    `<h1>${escapeHtml(decision.view)}</h1><p>${escapeHtml(decision.purpose)}</p>`,
    columns,
    actions ? sectionHtml(actions) : '',
    '</main></body></html>',
  ].join('\n');
}

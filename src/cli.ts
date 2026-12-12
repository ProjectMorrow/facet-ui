#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { explain } from './explain.js';
import { toHtml } from './html.js';
import { render } from './render.js';

function load(file: string): unknown {
  return JSON.parse(readFileSync(file, 'utf8'));
}

const [command, documentFile, contextFile] = process.argv.slice(2);

if (!command || (command !== 'render' && command !== 'explain') || !documentFile || !contextFile) {
  process.stderr.write(
    'Usage:\n  facet render <document.json> <context.json>   print the interface as HTML\n' +
      '  facet explain <document.json> <context.json>  print why it looks that way\n'
  );
  process.exitCode = 1;
} else {
  try {
    const decision = render(load(documentFile), load(contextFile));
    process.stdout.write(
      command === 'render' ? `${toHtml(decision)}\n` : `${explain(decision).join('\n')}\n`
    );
  } catch (error) {
    process.stderr.write(`facet: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}

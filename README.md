<div align="center">

# facet-ui

**One JSON description. The interface that fits the person asking for it.**

[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](./LICENSE)
[![Status](https://img.shields.io/badge/status-early%20prototype-orange.svg)](#status)
[![npm](https://img.shields.io/npm/v/@projectmorrow/facet-ui?label=npm)](https://www.npmjs.com/package/@projectmorrow/facet-ui)
[![CI](https://github.com/ProjectMorrow/facet-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/ProjectMorrow/facet-ui/actions/workflows/ci.yml)

</div>

---

A language model can describe a user interface as JSON quickly and cheaply. We
have tested this ourselves and the results were good. What happens next is the
part we care about: turning that JSON into an interface for a particular person.

Most systems today answer a different question. They take a description and
render it into their own set of components, the same way for everyone.

`facet-ui` is our own path from description to screen:

- **A format** that describes what an interface is for, not which widgets to use.
- **Context** that says who is asking and what device and settings they have.
- **A renderer we write ourselves** that turns the two into an interface.

The same description can produce a different interface for a finance lead, a
support agent and a customer, without anyone writing three screens.

> **Status: early prototype.** A first renderer exists. It takes a document
> and a context and produces an interface, with an explanation for each
> choice. Its rules are deliberately simple and easy to change.

## Try it

```bash
npx @projectmorrow/facet-ui explain examples/orders.document.json examples/finance-desktop.context.json
npx @projectmorrow/facet-ui render  examples/orders.document.json examples/support-phone.context.json
```

Or install it: \`npm install -g @projectmorrow/facet-ui\`.

The same `examples/orders.document.json` produces a two-column dark interface
for the finance context and a single-column light interface for the support
context on a phone.

**See it without building anything:** https://projectmorrow.github.io/facet-ui/demo/

The [right-to-left demo](docs/demo/support-ar.html) changes the phone support
context's viewer locale to `ar-EG`. Compare it with the
[left-to-right version](docs/demo/support.html): the direction changes, but
the English labels from the document are not translated.

```bash
npx @projectmorrow/facet-ui render examples/orders.document.json examples/support-phone-ar.context.json
```

### What the first renderer decides

| Choice | Rule today |
| --- | --- |
| Layout | One column on a phone, two columns on a tablet or desktop |
| Field order | Highlighted fields first, then fields whose name mentions the viewer's role, then the rest |
| Wording | The words given in the document; a field's name when none are given |
| Actions | Only those the viewer's permissions allow; the first is the primary action |
| Direction | Right to left for Arabic, Hebrew and Persian locales |
| Theme | Taken from the context |

Every rule is in `src/rules.ts`. Every part of the output carries the reason
for it, which `facet explain` prints.

## Why

### Interfaces are still built once, for everyone

A web platform receives a request that already says a lot: who the user is, where
they are, which language they read, whether they use dark or light mode, and what
size of screen they hold. That information is used for small adjustments, at
most. The layout itself is fixed.

### Generative UI exists, but it renders one way

Three large open-source projects already turn model-written descriptions into
interfaces: OpenUI, json-render and A2UI. Each is tied to its own format and its
own way of rendering.

In our research we found no system where the identity of the viewer changes what
is produced. Tools pass theme, locale and screen size to the finished view. The
interface itself does not adapt to the person.

### Users do not like screens that keep changing

- "Toolbars in apps do not tend to change and dance around on a whim."
  ([Hacker News](https://news.ycombinator.com/item?id=50795763))
- "People don't want 'personalized interfaces that change every second based on
  the whims of an unknowable black box'."
  ([Hacker News](https://news.ycombinator.com/item?id=47796817))

This is the hardest constraint on the project, and we treat it as a requirement:
an interface may differ between people. It must not keep changing for the same
person.

## What we are building

```
 model ──► document (JSON) ──┐
                            ├──► renderer ──► interface
 request ──► context (JSON) ┘      (ours)
```

### 1. The document

A small JSON format for describing an interface by its purpose, its content and
what the viewer can do. The example is an illustration of the direction. The
schema is not decided.

```json
{
  "view": "orders.attention",
  "purpose": "Help the viewer decide which orders need action today",
  "content": {
    "orders": "data.orders",
    "highlight": ["overdue", "disputed"]
  },
  "actions": ["contact.customer", "extend.due.date"]
}
```

A document does not name components from a specific library or set positions on
a page.

### 2. The context

The request already carries most of what is needed. Context makes it explicit.

```json
{
  "viewer": { "role": "support", "locale": "de-DE" },
  "environment": { "theme": "dark", "device": "phone" },
  "permissions": { "refund": false }
}
```

### 3. The renderer

The renderer is a plain function: document plus context in, interface out.

- **Deterministic.** The same document and context always produce the same
  interface.
- **Stable for a viewer.** An interface changes only when the document changes
  or something relevant about the viewer changes. It never changes at random.
- **Explains itself.** For any interface, it can say which parts of the document
  and context caused each choice.
- **Written by us.** It does not depend on another project's renderer or
  component catalogue.

### 4. The producer

Any model can write a document. We will measure how well small models do at this
task instead of assuming, and only then decide whether a dedicated small model is
worth training.

## Open questions

These are undecided. They are listed here so that anyone can help answer them.

- Which platform comes first? The current preference is the web.
- Should the renderer accept documents written in other formats, such as A2UI or
  json-render, as an input?
- How much of a viewer's context is enough, and what should never be used to
  change an interface?
- How should a viewer override a choice the renderer makes for them?
- How do we measure whether an adapted interface is actually better for a person?

## What already exists

| Project | Stars | What it does | How it differs from us |
| --- | --- | --- | --- |
| [OpenUI](https://github.com/thesysdev/openui) | 23,094 | Its own compact UI language, renderers and a dedicated model | Renders in its own way, with no viewer context |
| [json-render](https://github.com/vercel-labs/json-render) | 20,102 | Flat JSON limited to a catalogue of allowed components | The catalogue defines the result |
| [A2UI](https://github.com/a2ui-project/a2ui) | 19,706 | JSON messages rendered by native components on many platforms | Per-question adaptation, not per-person |
| MCP Apps | 3,238 | Pre-built pages shown inside chat hosts | No model-written interface |
| react-jsonschema-form, JSON Forms | 15,955, 2,770 | Forms from JSON Schema | Forms only |

Star counts were taken on 13 December 2026.

The full survey is in [`docs/RESEARCH.md`](./docs/RESEARCH.md).

## Roadmap

1. **Write the format.** Done in a first form; it will change with use.
2. **Build the first renderer.** Done for plain web pages.
3. **Measure.** Show the same document to different contexts and check that the
   result is stable and explainable.
4. **Test with real users.** Do people prefer an interface adapted to them, and
   does it stay familiar?

## Contributing

Questions and ideas go in [Discussions](https://github.com/ProjectMorrow/facet-ui/discussions).

Work happens on the `dev` branch. The `main` and `dev` branches are protected, so
changes arrive through pull requests. See [`CONTRIBUTING.md`](./CONTRIBUTING.md).

## License

Apache License 2.0. See [`LICENSE`](./LICENSE).

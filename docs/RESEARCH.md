# Research notes

**Date:** 13 December 2026
**Scope:** existing systems that turn model-written descriptions into user
interfaces.

## How this was gathered

Sources were GitHub (repository metadata and issues), Hacker News search, and
project documentation. General web search failed during the session and Reddit
blocked automated searches.

Claims are marked:

- **Checked:** a person on the project opened the source and confirmed the claim.
- **Reported:** found during the research pass but not independently opened
  afterwards.

Star counts change daily.

## What exists

| Project | Maker | Stars | Licence | Input | Renderers |
| --- | --- | --- | --- | --- | --- |
| [OpenUI](https://github.com/thesysdev/openui) | Thesys | 23,094 | MIT | Its own compact UI language | React, Vue, Svelte, Angular, SwiftUI, Compose, chat platforms |
| [json-render](https://github.com/vercel-labs/json-render) | Vercel Labs | 20,102 | Apache-2.0 | Flat JSON limited to a catalogue of components | React, Vue, Svelte, Solid, React Native and others |
| [A2UI](https://github.com/a2ui-project/a2ui) | Google-led open project | 19,706 | Apache-2.0 | JSON messages, usually written in a compact language | React, Lit, Angular, Flutter, SwiftUI, Compose |
| [MCP Apps](https://github.com/modelcontextprotocol/ext-apps) | MCP project | 3,238 | not checked | Pre-built pages shown inside chat hosts | Web hosts |
| [CopilotKit](https://github.com/CopilotKit/generative-ui) | CopilotKit | 39,257 | MIT | Event protocol between agent and front end | Web |
| [DivKit](https://github.com/divkit/divkit) | DivKit | 2,719 | not checked | Server-sent JSON | iOS, Android, web |

Star counts were confirmed through the GitHub API for OpenUI, json-render, A2UI
and MCP Apps on 13 December 2026.

All of the main projects use a general language model to write the description.
The one dedicated small model found is Thesys's OUI-1.

## Earlier work on the same idea

- **Form libraries:** react-jsonschema-form (15,955 stars), JSON Forms (2,770)
  and Formily (12,598) build forms from a schema.
- **Server-driven UI:** DivKit lets a server choose a layout per request.
- **Adaptation:** the A2UI project supports host styling for language and
  right-to-left text.

## What is wrong with what exists

- Small, fast models are unreliable. A comment on an A2UI issue reports a
  success rate of about 50% for one such model, and real-world token savings of
  about 25 to 30%.
  https://github.com/a2ui-project/a2ui/issues/3214 (Checked)
- These tools can require building new components. "We looked at AG-UI and A2UI,
  but they require building net-new components. We just wanted the agent to
  operate the clunky, existing UI we already had."
  https://news.ycombinator.com/item?id=47554272 (Checked)
- Users dislike interfaces that keep changing.
  https://news.ycombinator.com/item?id=50795763 (Checked)
  https://news.ycombinator.com/item?id=47796817 (Checked)
- ChatGPT's generated interfaces regenerate on each follow-up instead of being
  updated, according to a third-party analysis by Thesys. (Reported)

## The gap

- **Viewer context:** existing tools pass theme, locale, timezone, platform and
  container size to the finished view. No system was found in which the identity
  of the viewer changes what the generator produces.
- **In production:** the deployments found adapt per question, not per person.
- **Small models:** the smallest dedicated model found has 4 billion active
  parameters. Nothing was found between 0.5 and 3 billion parameters, and no
  benchmark takes viewer context as input.
- **Existing websites:** nothing was found that reshapes an existing site for
  each viewer.

These describe what the search found. They do not prove that nothing else
exists.

## Not verified

- Criticisms of json-render: little public discussion was found.
- The benchmark results for OUI-1 come from its vendor and were not reproduced.
- assistant-ui and tambo were checked by repository description only.

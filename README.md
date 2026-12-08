![ATELIER — Intelligence is an art.](website/assets/atelier-banner.webp)

# ATELIER

Independent model research into specialized programming, spatial intelligence and autonomous creation on consumer hardware.

[Website](https://keirimomiji.github.io/Atelier-/) · [Research documentation](docs/README.md) · [Roadmap](ROADMAP.md) · [ATELIER Bench](benchmarks/README.md)

## Research hypothesis

Can a specialized model running locally match or outperform a frontier general-purpose model on defined creative and technical tasks? ATELIER starts with Luau in Roblox Studio and Python in Blender. Experiments will measure programming, spatial and geometric reasoning, procedural asset creation, and a bounded sequence of building, testing and revision.

## Status and model families

ATELIER is establishing its research and publishing infrastructure. **ATELIER Graphite 1 — Codename Ivory** is the first planned experimental model. Model weights, application integrations and benchmark results are pending.

| Family | Direction | Status |
| --- | --- | --- |
| Graphite | Lightweight inference on consumer hardware | Graphite 1 planned |
| Ink | Balanced programming, reasoning and creative work | Planned research direction |
| Oil | Complex programming, modeling and spatial reasoning | Planned research direction |
| Fresco | Coordination across larger creative projects | Planned research direction |

Artistic media name families. Pigment-inspired codenames include Ivory, Ochre, Cobalt, Viridian, Vermilion, Ultramarine, Cerulean, Sienna, Umber and Tyrian.

## Proposed architecture

Local inference supplies a model to a bounded reasoning loop. Application adapters interact with fixtures in Roblox Studio and Blender. Verification uses execution tests, geometry checks and, where relevant, fixed-view renders. A structured record will capture each task, runtime configuration, tool actions and artifacts. The intended module boundaries are documented in the [architecture notes](docs/architecture.md).

## Hardware and evaluation

Start with one available consumer machine. Pin the checkpoint, quantization, context length, software versions, time and retry limits. Record peak RAM and VRAM alongside end-to-end time and task success. Compare the base model, tool-assisted configurations and any fine-tuned model on the same held-out task set. Document unsuccessful runs and maintain provenance for weights, training material, tools and dependencies.

## Development

The static website uses HTML, CSS and JavaScript. With Node.js 24 or later, run **npm test** to check links, site structure and publication privacy. Open **website/index.html** for a local preview. GitHub Actions publishes the contents of **website/** to GitHub Pages.

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md) for contribution and reporting guidance. Repository-authored software is licensed under [Apache 2.0](LICENSE). See [asset provenance and terms](assets/README.md) for imagery.

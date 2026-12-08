# Proposed architecture

Begin with an independently testable local inference baseline. Then add one application adapter at a time. The benchmark harness should be able to run the same tasks and acceptance checks independently of the model and the selected agent loop.

| Location | Responsibility |
| --- | --- |
| [atelier/inference](../atelier/inference/) | Local runtime, context and quantization settings, time and memory measurements |
| [atelier/models](../atelier/models/) | Checkpoint identity, model configuration and provenance |
| [atelier/reasoning](../atelier/reasoning/) | Bounded planning, tool calls and repair attempts |
| [atelier/vision](../atelier/vision/) | Fixed-view captures and image-based evaluation inputs |
| [atelier/spatial](../atelier/spatial/) | Transforms, geometric measurements and constraints |
| [atelier/integrations/roblox](../atelier/integrations/roblox/) | Disposable Luau and Studio fixtures, save and playtest operations |
| [atelier/integrations/blender](../atelier/integrations/blender/) | Disposable scene fixtures, geometry inspection and renders |
| [atelier/verification](../atelier/verification/) | Acceptance assertions and structured outcomes |
| [atelier/memory](../atelier/memory/) | Task-local state and trace references |

The inputs to each run should be a task brief, an application fixture, pinned tool and model settings, and a resource budget. The outputs should include the final artifact, a sanitized action trace, structured test results and resource measurements. Keep hidden evaluator checks outside the model’s visible context. Allow model-generated changes only against isolated fixtures without workspace credentials.

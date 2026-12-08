# ATELIER Bench

ATELIER Bench is a proposed evaluation framework. The first pilot will use independently authored fixtures in Roblox Studio and Blender. Results are pending.

## Task families

- Roblox API accuracy, Luau programming, gameplay implementation and debugging.
- Blender modeling, geometry and topology, and visual quality.
- Performance optimization and cross-application workflows.

## Protocol

1. Give each task a brief, a starting fixture, hidden acceptance tests, tool permissions and an execution budget. Validate that the evaluator accepts a reference solution and rejects a representative failure.
2. Version the task set and split by source or task family. Keep development, training and held-out evaluation material disjoint.
3. Pin the application versions, model revisions, prompts, quantization, context, hardware and retry budgets. Give comparison models equivalent task inputs and tools. Include the base checkpoint as a control when evaluating fine-tuning.
4. Score behavioral and geometric tests automatically. Use a predefined rubric with fixed render views and blind review where practical for visual quality.
5. Log all attempted tasks, including crashes and timeouts. Publish per-task outcomes, pass rates, time, peak host RAM and VRAM, comparisons with uncertainty where feasible, and representative artifacts and failures. Document hosted API cost separately from local resource use.

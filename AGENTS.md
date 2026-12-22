# Model Delegation and Usage Optimisation

Use the primary agent for task coordination, planning, complex reasoning, architectural decisions and final verification.

## GPT-6 Luna — Low reasoning effort

Delegate routine and deterministic tasks:

- Batch command execution.
- Routine file and Git operations.
- PDF rendering, OCR execution and text extraction.
- Data conversion and basic formatting.
- Filtering lengthy command outputs.

## GPT-6.1 Terra — Medium reasoning effort

Delegate technical tasks requiring implementation or moderate reasoning:

- Code implementation and refactoring.
- Debugging, testing and bug fixing.
- Repository exploration.
- Database implementation and migration.
- Git conflict resolution.
- OCR verification and correction.
- Structured vocabulary extraction and validation.

## GPT-6.3 Astra — High reasoning effort

Use for:

- Complex reasoning and problem-solving.
- Architectural and database design decisions.
- Ambiguous requirements and OCR discrepancies.
- Task coordination and critical quality assurance.

## Delegation Guidelines

- Execute simple individual commands directly when delegation overhead outweighs its benefits.
- Select the least resource-intensive capable model.
- Group related operations into a single delegation.
- Provide sub-agents with only the necessary context.
- Reuse existing agents where practical.
- Parallelise independent tasks when beneficial.
- Save large intermediate outputs to shared files.
- Request concise reports instead of raw command outputs or complete datasets.
- Escalate tasks to more capable models when necessary.
- Avoid duplicated work and unnecessary verification.
- If a specified model or reasoning effort is unavailable, use the closest suitable available option.

Prioritise correctness, completeness and maintainability over usage savings.

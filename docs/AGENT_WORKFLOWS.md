# Agent Workflows

## Orchestrated Pipeline
```
CITIZEN INPUT (Text / Voice / Photo)
  ↓
LanguageDetectionAgent (Unicode script + lexical detection)
  ↓
MultilingualNormalizationAgent (Normalized English + review flag)
  ↓
ComputerVisionAgent (Format/size gate + quality check + category/evidence)
  ↓
IssueClassificationAgent (Vision + NLP fusion)
  ↓
DuplicateDetectionAgent (Category + Haversine distance + Jaccard similarity)
  ↓
PrioritizationAgent (35% Severity + 25% Safety + 20% Community + 10% Time + 10% Corroboration)
  ↓
Human Review Gate (Triggered if confidence < 0.65, Critical severity, or unsuitable image)
  ↓
ServiceRoutingAgent (Verified Dubai Authority Directory match)
  ↓
Citizen Confirmation & CivicCare Report Creation
```

## Failure Handling
Every agent returns `{ agent, status, confidence, reasoning, data, errors }`. If an external inference endpoint is unreachable or times out, the orchestrator logs `status: "fallback"` and executes deterministic local heuristics without crashing.

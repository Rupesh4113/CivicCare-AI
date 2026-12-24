# Impact Methodology

CivicCare AI strictly separates three categories of impact data:
1. **Verified Outcomes**: Live (`is_demo = false`) reports marked `Resolved` with valid resolution timestamps.
2. **Estimated Potential Benefits**: Heuristic projections (e.g., residents benefiting by area/severity, estimated water saved at 4 L/min for rapid leak triage, estimated waste volume-to-mass at 0.35 kg/L).
3. **Demonstration Data**: Synthetic Dubai records (`is_demo = true`) labeled `DEMO DATA` for competition and training demonstrations.

## Average Resolution Time
Calculated **only** from reports that have valid `created_at` and `resolved_at` timestamps (`resolved_at >= created_at`), never fabricated from open or missing records.

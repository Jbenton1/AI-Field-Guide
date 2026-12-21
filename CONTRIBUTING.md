# Add a record

1. Fork this repository. Pick a short, lowercase hyphenated ID that does not change with display names. Search the relevant JSON file for duplicates.
2. Add the public proof to data/sources.json with id, title, category, https source_url, date_observed in YYYY-MM-DD format and confidence. Use an official specification for documentation, a reproducible benchmark for a documented suite, a single forum report for one setup, or a projection for estimates.
3. Copy a similar JSON row in the relevant table and link the source IDs. For prices include currency in USD, the low and high quotes, condition, date and purchase type. Never mix a whole computer with a bare card.
4. Models require an upstream official_repo and a separate repo_url for the build. Modified entries must name an original base_model_id and explain the edit and measured quality change, if known. Use null for unknown architecture details. Do not guess a license. The default local min_tier equals ceil(size_gb + 4 + 4096 × (kv_kib or 64) × 1024 / 1e9). Use null for hosted, server and helper records. For tasks reference a standard local model by ID.
5. Record the exact file, runtime version, driver, hardware, RAM, settings, context, prompt size, cache state, concurrent users, prompt and decode rates, observed VRAM and first-token delay. Include a public proof link. Time at least three runs when practical and report the median and range. New benchmark submissions should fill every issue-form field. Historical partial records can retain null with a note.
6. Run the commands in README, open the generated page offline, test your new row in both directions, and commit the updated output. A pull request should include the source, observation date, changed fields and reproduction steps.

Prefer public synthetic prompts and test documents. Remove account information, local paths, credentials and private text. Never attach model weights. Do not average conflicting results from different setups.

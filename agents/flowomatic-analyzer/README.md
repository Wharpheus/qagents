# Flowomatic Analyzer Agent

This agent is a thin wrapper around your backend's Flowomatic-powered `/api/audit/analyze-with-ai` endpoint. It is intended for use with Qodo Command so you can trigger Flowomatic analysis as part of larger agent workflows (code review, documentation, deployment gating, etc.).

## Requirements

- Backend running on `http://localhost:5000` (update `flowomatic_api_base` argument if different)
- Flowomatic analyzer/fixer keys configured in `backend/.env`
- Qodo Command with the `shell` MCP server enabled (agent configuration already requests it)

## Usage

```bash
qodo flowomatic_analyzer \
  --set contract_path=contracts/MyToken.sol \
  --set flowomatic_api_base=http://localhost:5000 \
  --set flowomatic_api_token=$FLOWOMATIC_ANALYZER_API_KEY
```

The agent will:

1. Read the Solidity contract file.
2. Prepare a JSON payload with optional existing audit context (if supplied).
3. Invoke the Flowomatic analyzer endpoint via `curl`.
4. Save the raw response to `flowomatic_analysis.json`.
5. Summarize key findings in its final response.

## Output

The agent writes the Flowomatic JSON to disk and returns a structured summary. Downstream agents (code review, README writer, deployment checklists) can ingest the saved JSON file to enrich their own prompts.

## Customization

- Adjust the `flowomatic_api_base` argument to point at staging/production backends.
- Use `additional_context_path` to inject prior scanner output or ML-derived vulnerabilities.
- Modify `agent.toml` if you want the agent to automatically trigger the Flowomatic fixer after analysis.

# Changelog

## Unreleased

- Use `https://api.tokenenergy.eu/v1` for login validation, model discovery, and
  completions. Existing API keys remain valid.

## [0.1.0] - 2026-12-03

- Initial release.
- Registers the `TokenEnergy` provider for the Pi coding agent.
- Dynamic model discovery from `https://tokenenergy.eu/v1/models` with local caching.
- Authentication through `/login` (stored API key) or the `TOKENENERGY_API_KEY` environment variable.
- Streaming through the OpenAI-compatible chat completions API.

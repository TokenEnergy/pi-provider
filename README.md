# @tokenenergy/pi-provider

A [Pi](https://pi.dev) coding-agent provider for [TokenEnergy](https://tokenenergy.eu).
It registers the `TokenEnergy` provider, discovers your live model catalog from the
TokenEnergy API, and streams completions through the OpenAI-compatible chat API —
no manual model lists to maintain.

## Install

```bash
pi install npm:@tokenenergy/pi-provider
```

Or install straight from git before the first npm release:

```bash
pi install git:github.com/TokenEnergy/pi-provider
```

To try it once without adding it to settings:

```bash
pi -e git:github.com/TokenEnergy/pi-provider
```

## Set up credentials

Run `/login` in Pi, choose **TokenEnergy**, and paste your TokenEnergy API key.
Credentials are stored in Pi's `auth.json`.

Alternatively, provide the key through an environment variable:

```bash
export TOKENENERGY_API_KEY="te-..."
```

Create a key in the TokenEnergy dashboard if you don't have one yet.

## Use it

Run `/model` and search for `TokenEnergy`. The provider discovers the catalog
dynamically, so new offerings appear automatically as they are added to
TokenEnergy — the list is cached locally and refreshed in the background, so it
also works right after startup.

Check what is currently discovered:

```bash
pi --list-models TokenEnergy
```

Model metadata (context window, output limits) comes from TokenEnergy's
`/v1/models` endpoint. Usage is reported per request; Pi's cost column shows
`0` because TokenEnergy bills in pre-markup EUR per token rather than the
USD-per-million estimate Pi expects.

## Development

```bash
git clone https://github.com/TokenEnergy/pi-provider
pi -e ./pi-provider --list-models TokenEnergy
```

The extension source is a single file, `extensions/tokenenergy.ts`. Changes take
effect in a running session after `/reload`.

## License

TBD — pick one before the first npm release.

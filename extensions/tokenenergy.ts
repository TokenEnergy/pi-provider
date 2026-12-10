import { createProvider, openAICompletionsApi, type Model } from "@earendil-works/pi-ai/compat";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

// The model picker shows the provider ID as the badge, so this doubles as its display tag.
const PROVIDER = "TokenEnergy";
const BASE_URL = "https://api.tokenenergy.eu/v1";
const KEY_ENV = "TOKENENERGY_API_KEY";

type ChatModel = Model<"openai-completions">;

function record(value: unknown): Record<string, unknown> | undefined {
	return value !== null && typeof value === "object" && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: undefined;
}

function tokenLimit(value: unknown, fallback: number): number {
	return typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : fallback;
}

async function fetchCatalog(key: string, signal: AbortSignal): Promise<ChatModel[]> {
	const response = await fetch(`${BASE_URL}/models`, {
		headers: { Authorization: `Bearer ${key}` },
		redirect: "error",
		signal: AbortSignal.any([signal, AbortSignal.timeout(8_000)]),
	});
	if (!response.ok) {
		throw new Error(`TokenEnergy catalog request failed (HTTP ${response.status}).`);
	}
	const data = record(await response.json())?.data;
	if (!Array.isArray(data)) throw new Error("TokenEnergy returned an invalid model catalog.");

	const models = new Map<string, ChatModel>();
	for (const value of data) {
		const entry = record(value);
		const id = entry?.id;
		if (!entry || typeof id !== "string" || !id.trim()) {
			throw new Error("TokenEnergy returned a catalog entry without a model ID.");
		}
		const metadata = record(entry.tokenenergy);
		// Pi streams its replies; a model explicitly marked non-streaming cannot work here.
		if (metadata?.supports_streaming === false) continue;
		const contextWindow = tokenLimit(metadata?.context_window_tokens, 16_384);
		models.set(id, {
			id,
			name: id,
			provider: PROVIDER,
			api: "openai-completions",
			baseUrl: BASE_URL,
			// The catalog doesn't specify image input or reasoning controls.
			input: ["text"],
			reasoning: false,
			contextWindow,
			maxTokens: Math.min(contextWindow, tokenLimit(metadata?.max_output_tokens, 65_536)),
			// Published rates are pre-markup EUR/token, not Pi's USD/million billing estimate.
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
		});
	}
	return [...models.values()];
}

export default function (pi: ExtensionAPI) {
	pi.registerProvider(createProvider<"openai-completions">({
		id: PROVIDER,
		name: "TokenEnergy",
		baseUrl: BASE_URL,
		api: openAICompletionsApi(),
		auth: {
			apiKey: {
				name: "TokenEnergy API key",
				async login(interaction) {
					const key = (await interaction.prompt({ type: "secret", message: "TokenEnergy API key", signal: interaction.signal })).trim();
					if (!key) throw new Error("A TokenEnergy API key is required.");
					await fetchCatalog(key, interaction.signal);
					return { type: "api_key", key };
				},
				async resolve({ ctx, credential }) {
					const stored = credential?.key?.trim();
					const key = stored || (await ctx.env(KEY_ENV))?.trim();
					return key ? { auth: { apiKey: key }, source: stored ? "stored TokenEnergy API key" : KEY_ENV } : undefined;
				},
			},
		},
		models: [],
		async fetchModels({ credential, signal }) {
			if (credential?.type !== "api_key" || !credential.key) {
				throw new Error("No TokenEnergy API key is configured.");
			}
			return fetchCatalog(credential.key, signal);
		},
	}));
}

import { isPlaceholderApiKey } from "../utils/apiKeys";
import { apiKeysStorage } from "../utils/storage";

export function getRequiredApiKey(envKey, providerName) {
  const apiKey = apiKeysStorage.getResolvedKey(envKey);

  if (apiKey) {
    return apiKey;
  }

  const rawStoredKey = apiKeysStorage.getKey(envKey);
  const rawEnvKey = import.meta.env?.[envKey];

  if (isPlaceholderApiKey(rawStoredKey) || isPlaceholderApiKey(rawEnvKey)) {
    throw new Error(
      `${providerName} API key is still using placeholder text. Add a real key in Settings before trying this assistant.`
    );
  }

  throw new Error(
    `${providerName} API key is required. Add it in Settings to use this assistant.`
  );
}

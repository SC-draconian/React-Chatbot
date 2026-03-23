const PLACEHOLDER_PATTERNS = [
  /^your(?:[-_ ]?[a-z0-9]+)*[-_ ]?key(?:[-_ ]?here)?$/i,
  /^paste(?:[-_ ]?[a-z0-9]+)*[-_ ]?here$/i,
  /^replace(?:[-_ ]?[a-z0-9]+)*$/i,
  /^example(?:[-_ ]?[a-z0-9]+)*$/i,
  /^test(?:[-_ ]?[a-z0-9]+)*$/i,
];

export function normalizeApiKey(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function isPlaceholderApiKey(value) {
  const normalizedValue = normalizeApiKey(value);

  if (!normalizedValue) {
    return false;
  }

  return PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(normalizedValue));
}

export function isConfiguredApiKey(value) {
  const normalizedValue = normalizeApiKey(value);
  return normalizedValue !== "" && !isPlaceholderApiKey(normalizedValue);
}

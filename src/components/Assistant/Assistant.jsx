import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import { apiKeysStorage } from "../../utils/storage";
import styles from "./Assistant.module.css";

const assistantLoaders = {
  googleai: () =>
    import("../../assistants/googleai").then((module) => module.Assistant),
  openai: () =>
    import("../../assistants/openai").then((module) => module.Assistant),
  deepseekai: () =>
    import("../../assistants/deepseekai").then((module) => module.Assistant),
  anthropicai: () =>
    import("../../assistants/anthropicai").then((module) => module.Assistant),
  xai: () => import("../../assistants/xai").then((module) => module.Assistant),
  groqai: () =>
    import("../../assistants/groqai").then((module) => module.Assistant),
};

const assistantOptions = [
  {
    group: "Groq (Free API Key)",
    label: "Groq - LLaMA 3.1 8B",
    value: "groqai:llama-3.1-8b-instant",
    envKey: "VITE_GROQ_API_KEY",
  },
  {
    group: "Groq (Free API Key)",
    label: "Groq - LLaMA 3.3 70B",
    value: "groqai:llama-3.3-70b-versatile",
    envKey: "VITE_GROQ_API_KEY",
  },
  {
    group: "Google AI",
    label: "Gemini 2.5 Flash",
    value: "googleai:gemini-2.5-flash",
    envKey: "VITE_GOOGLE_AI_API_KEY",
  },
  {
    group: "Google AI",
    label: "Gemini 2.5 Flash-Lite",
    value: "googleai:gemini-2.5-flash-lite",
    envKey: "VITE_GOOGLE_AI_API_KEY",
  },
  {
    group: "OpenAI",
    label: "GPT-4o mini",
    value: "openai:gpt-4o-mini",
    envKey: "VITE_OPEN_AI_API_KEY",
  },
  {
    group: "OpenAI",
    label: "GPT-4o",
    value: "openai:gpt-4o",
    envKey: "VITE_OPEN_AI_API_KEY",
  },
  {
    group: "DeepSeek",
    label: "DeepSeek-V3",
    value: "deepseekai:deepseek-chat",
    envKey: "VITE_DEEPSEEK_AI_API_KEY",
  },
  {
    group: "Anthropic",
    label: "Claude 3.5 Haiku",
    value: "anthropicai:claude-3-5-haiku-latest",
    envKey: "VITE_ANTHROPIC_AI_API_KEY",
  },
  {
    group: "xAI",
    label: "Grok 3 Mini",
    value: "xai:grok-3-mini",
    envKey: "VITE_X_AI_API_KEY",
  },
];

const preferredAssistantValues = [
  "groqai:llama-3.1-8b-instant",
  "groqai:llama-3.3-70b-versatile",
];

function hasApiKey(envKey) {
  return apiKeysStorage.hasKey(envKey);
}

function getDefaultAssistantValue(blockedAssistantMessages = {}) {
  const prioritizedOptions = [
    ...preferredAssistantValues
      .map((value) => assistantOptions.find((option) => option.value === value))
      .filter(Boolean),
    ...assistantOptions.filter(
      (option) => !preferredAssistantValues.includes(option.value)
    ),
  ];

  return (
    prioritizedOptions.find(
      ({ envKey, value }) =>
        hasApiKey(envKey) && !blockedAssistantMessages[value]
    )?.value ?? ""
  );
}

export function Assistant({
  blockedAssistantMessages = {},
  onAssistantChange,
  keysRefreshTrigger,
}) {
  const [value, setValue] = useState(() =>
    getDefaultAssistantValue(blockedAssistantMessages)
  );
  const [errorMessage, setErrorMessage] = useState("");

  function handleValueChange(event) {
    setValue(event.target.value);
  }

  useEffect(() => {
    let isCancelled = false;

    async function loadAssistant() {
      if (!value) {
        onAssistantChange(null);
        setErrorMessage(
          "Add an API key in Settings and select an assistant to start chatting."
        );
        return;
      }

      const [assistant, model] = value.split(":");
      const loadAssistantClass = assistantLoaders[assistant];
      const selectedOption = assistantOptions.find((option) => option.value === value);

      if (!loadAssistantClass || !selectedOption) {
        onAssistantChange(null);
        setErrorMessage(`Unknown assistant: ${assistant} or model: ${model}`);
        return;
      }

      if (!hasApiKey(selectedOption.envKey)) {
        onAssistantChange(null);
        setErrorMessage(
          `Missing ${selectedOption.envKey}. Add it in Settings to enable this assistant.`
        );
        return;
      }

      if (blockedAssistantMessages[value]) {
        onAssistantChange(null);
        setErrorMessage(blockedAssistantMessages[value]);
        return;
      }

      onAssistantChange(null);
      setErrorMessage(`Loading ${selectedOption.label}...`);

      try {
        const AssistantClass = await loadAssistantClass();

        if (isCancelled) {
          return;
        }

        onAssistantChange(new AssistantClass(model));
        setErrorMessage("");
      } catch (error) {
        if (isCancelled) {
          return;
        }

        onAssistantChange(null);
        setErrorMessage(
          error?.message || "The selected assistant could not be initialized."
        );
      }
    }

    loadAssistant();

    return () => {
      isCancelled = true;
    };
  }, [blockedAssistantMessages, value, keysRefreshTrigger]);

  useEffect(() => {
    const defaultAssistantValue = getDefaultAssistantValue(blockedAssistantMessages);
    const selectedOption = assistantOptions.find((option) => option.value === value);

    if (!value) {
      if (defaultAssistantValue) {
        setValue(defaultAssistantValue);
      }
      return;
    }

    if (!selectedOption || !hasApiKey(selectedOption.envKey)) {
      setValue(defaultAssistantValue);
      return;
    }

    if (
      blockedAssistantMessages[value] &&
      defaultAssistantValue &&
      defaultAssistantValue !== value
    ) {
      setValue(defaultAssistantValue);
    }
  }, [blockedAssistantMessages, keysRefreshTrigger, value]);

  return (
    <div className={styles.Assistant}>
      <span>Assistant:</span>
      <select value={value} onChange={handleValueChange}>
        <option value="">Select configured assistant</option>
        {Object.entries(
          assistantOptions.reduce((groups, option) => {
            groups[option.group] ??= [];
            groups[option.group].push(option);
            return groups;
          }, {})
        ).map(([group, options]) => (
          <optgroup key={group} label={group}>
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={
                  !hasApiKey(option.envKey) || Boolean(blockedAssistantMessages[option.value])
                }
              >
                {option.label}
                {!hasApiKey(option.envKey)
                  ? " (missing key)"
                  : blockedAssistantMessages[option.value]
                    ? " (unavailable)"
                    : ""}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      {errorMessage && <span className={styles.Message}>{errorMessage}</span>}
    </div>
  );
}

Assistant.propTypes = {
  blockedAssistantMessages: PropTypes.object,
  onAssistantChange: PropTypes.func.isRequired,
  keysRefreshTrigger: PropTypes.number,
};

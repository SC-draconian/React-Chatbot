import PropTypes from "prop-types";
import { useEffect, useRef, useState } from "react";
import { apiKeysStorage } from "../../utils/storage";
import styles from "./Settings.module.css";

const API_KEY_CONFIGS = [
  {
    envKey: "VITE_GROQ_API_KEY",
    label: "Groq API Key",
    description: "Get your free key at https://console.groq.com/keys",
    group: "Groq",
    url: "https://console.groq.com/keys",
  },
  {
    envKey: "VITE_GOOGLE_AI_API_KEY",
    label: "Google AI API Key",
    description: "Get your key at https://aistudio.google.com/app/apikey",
    group: "Google AI",
    url: "https://aistudio.google.com/app/apikey",
  },
  {
    envKey: "VITE_OPEN_AI_API_KEY",
    label: "OpenAI API Key",
    description: "Get your key at https://platform.openai.com/api-keys",
    group: "OpenAI",
    url: "https://platform.openai.com/api-keys",
  },
  {
    envKey: "VITE_ANTHROPIC_AI_API_KEY",
    label: "Anthropic API Key",
    description: "Get your key at https://console.anthropic.com/",
    group: "Anthropic",
    url: "https://console.anthropic.com/",
  },
  {
    envKey: "VITE_DEEPSEEK_AI_API_KEY",
    label: "DeepSeek API Key",
    description: "Get your key at https://platform.deepseek.com/api-keys",
    group: "DeepSeek",
    url: "https://platform.deepseek.com/api-keys",
  },
  {
    envKey: "VITE_X_AI_API_KEY",
    label: "xAI (Grok) API Key",
    description: "Get your key at https://console.x.ai/",
    group: "xAI",
    url: "https://console.x.ai/",
  },
];

export function Settings({ isOpen, onClose, onKeysUpdated }) {
  const [keys, setKeys] = useState(() => apiKeysStorage.getAllKeys());
  const [savedMessage, setSavedMessage] = useState("");
  const messageTimeoutRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setKeys(apiKeysStorage.getAllKeys());
    }
  }, [isOpen]);

  useEffect(() => () => {
    if (messageTimeoutRef.current) {
      window.clearTimeout(messageTimeoutRef.current);
    }
  }, []);

  function showSavedMessage(message) {
    setSavedMessage(message);

    if (messageTimeoutRef.current) {
      window.clearTimeout(messageTimeoutRef.current);
    }

    messageTimeoutRef.current = window.setTimeout(() => {
      setSavedMessage("");
    }, 3000);
  }

  const handleKeyChange = (envKey, value) => {
    setKeys((prev) => ({
      ...prev,
      [envKey]: value,
    }));
  };

  const handleSave = () => {
    Object.entries(keys).forEach(([envKey, value]) => {
      apiKeysStorage.saveKey(envKey, value);
    });

    const allConfigKeys = API_KEY_CONFIGS.map((config) => config.envKey);
    const storedKeys = apiKeysStorage.getAllKeys();
    allConfigKeys.forEach((envKey) => {
      if (!keys[envKey] && storedKeys[envKey]) {
        apiKeysStorage.deleteKey(envKey);
      }
    });

    showSavedMessage("API keys saved successfully.");

    if (onKeysUpdated) {
      onKeysUpdated();
    }
  };

  const handleClearAll = () => {
    if (window.confirm("Are you sure you want to clear all API keys?")) {
      apiKeysStorage.clearAllKeys();
      setKeys({});
      showSavedMessage("All API keys cleared.");

      if (onKeysUpdated) {
        onKeysUpdated();
      }
    }
  };

  const groupedConfigs = API_KEY_CONFIGS.reduce((acc, config) => {
    if (!acc[config.group]) {
      acc[config.group] = [];
    }
    acc[config.group].push(config);
    return acc;
  }, {});

  if (!isOpen) return null;

  return (
    <div className={styles.Overlay} onClick={onClose}>
      <div className={styles.Modal} onClick={(event) => event.stopPropagation()}>
        <div className={styles.Header}>
          <h2>Settings & API Keys</h2>
          <button
            type="button"
            className={styles.CloseButton}
            onClick={onClose}
            aria-label="Close settings"
          >
            {"\u2715"}
          </button>
        </div>

        <div className={styles.Content}>
          <div className={styles.InfoBox}>
            <p>
              <strong>Groq AI:</strong> Get a free API key at{" "}
              <a
                href="https://console.groq.com/keys"
                target="_blank"
                rel="noopener noreferrer"
              >
                console.groq.com/keys
              </a>{" "}
              and paste it below to start chatting.
            </p>
          </div>

          {Object.entries(groupedConfigs).map(([group, configs]) => (
            <div key={group} className={styles.Section}>
              <h3>{group}</h3>
              {configs.map((config) => (
                <div key={config.envKey} className={styles.ApiKeyField}>
                  <label htmlFor={config.envKey}>
                    <span>{config.label}</span>
                    <a
                      href={config.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.Link}
                    >
                      Get Key
                    </a>
                  </label>
                  <input
                    id={config.envKey}
                    type="password"
                    placeholder="Paste your API key here"
                    value={keys[config.envKey] || ""}
                    onChange={(event) =>
                      handleKeyChange(config.envKey, event.target.value)
                    }
                    className={styles.Input}
                  />
                  {keys[config.envKey] && (
                    <p className={styles.SavedIndicator}>{"\u2713"} Key saved</p>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className={styles.Footer}>
          {savedMessage && (
            <p className={styles.SuccessMessage}>{savedMessage}</p>
          )}
          <div className={styles.ButtonGroup}>
            <button
              type="button"
              className={styles.ClearButton}
              onClick={handleClearAll}
              title="Remove all saved API keys"
            >
              Clear All
            </button>
            <button
              type="button"
              className={styles.SaveButton}
              onClick={handleSave}
              title="Save your API keys locally"
            >
              Save Keys
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

Settings.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onKeysUpdated: PropTypes.func,
};

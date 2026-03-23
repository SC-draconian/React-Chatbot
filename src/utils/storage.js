import { isConfiguredApiKey, normalizeApiKey } from "./apiKeys";

// Chat History Storage Utilities
const CHAT_HISTORY_KEY = "chatbot_chat_history";
const API_KEYS_KEY = "chatbot_api_keys";
const CURRENT_CHAT_KEY = "chatbot_current_chat";
export const CHAT_HISTORY_UPDATED_EVENT = "chatbot:chat-history-updated";

function emitChatHistoryUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CHAT_HISTORY_UPDATED_EVENT));
  }
}

export const chatHistoryStorage = {
  // Get all chats
  getAllChats: () => {
    try {
      const data = localStorage.getItem(CHAT_HISTORY_KEY);
      return data ? JSON.parse(data) : {};
    } catch (error) {
      console.error("Error reading chat history:", error);
      return {};
    }
  },

  // Get a specific chat by ID
  getChat: (chatId) => {
    const chats = chatHistoryStorage.getAllChats();
    return chats[chatId] || null;
  },

  // Save a chat
  saveChat: (chatId, messages, assistantName, model) => {
    try {
      const chats = chatHistoryStorage.getAllChats();
      chats[chatId] = {
        id: chatId,
        messages,
        assistantName,
        model,
        createdAt: chats[chatId]?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        title: chatHistoryStorage.generateTitle(messages),
      };
      localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(chats));
      emitChatHistoryUpdated();
      return chatId;
    } catch (error) {
      console.error("Error saving chat:", error);
      return null;
    }
  },

  // Generate title from first message
  generateTitle: (messages) => {
    const userMessage = messages.find((msg) => msg.role === "user");
    if (!userMessage) return "New Chat";
    const title = userMessage.content.substring(0, 50);
    return title.length < 50 ? title : title + "...";
  },

  // Delete a chat
  deleteChat: (chatId) => {
    try {
      const chats = chatHistoryStorage.getAllChats();
      delete chats[chatId];
      localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(chats));
      emitChatHistoryUpdated();
      return true;
    } catch (error) {
      console.error("Error deleting chat:", error);
      return false;
    }
  },

  // Clear all chats
  clearAllChats: () => {
    try {
      localStorage.removeItem(CHAT_HISTORY_KEY);
      emitChatHistoryUpdated();
      return true;
    } catch (error) {
      console.error("Error clearing chats:", error);
      return false;
    }
  },

  // Export chats as JSON
  exportChats: () => {
    try {
      const chats = chatHistoryStorage.getAllChats();
      const json = JSON.stringify(chats, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `chatbot-history-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return true;
    } catch (error) {
      console.error("Error exporting chats:", error);
      return false;
    }
  },

  // Get chat list (for sidebar display)
  getChatList: () => {
    const chats = chatHistoryStorage.getAllChats();
    return Object.values(chats)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .map((chat) => ({
        id: chat.id,
        title: chat.title,
        updatedAt: chat.updatedAt,
        assistantName: chat.assistantName,
      }));
  },
};

// API Keys Storage Utilities
export const apiKeysStorage = {
  // Get all API keys
  getAllKeys: () => {
    try {
      const data = localStorage.getItem(API_KEYS_KEY);
      return data ? JSON.parse(data) : {};
    } catch (error) {
      console.error("Error reading API keys:", error);
      return {};
    }
  },

  // Get a specific API key
  getKey: (envKey) => {
    const keys = apiKeysStorage.getAllKeys();
    return keys[envKey] || "";
  },

  getResolvedKey: (envKey) => {
    const storedKey = normalizeApiKey(apiKeysStorage.getKey(envKey));
    if (isConfiguredApiKey(storedKey)) {
      return storedKey;
    }

    const envValue = normalizeApiKey(import.meta.env?.[envKey]);
    return isConfiguredApiKey(envValue) ? envValue : "";
  },

  hasKey: (envKey) => apiKeysStorage.getResolvedKey(envKey) !== "",

  // Save an API key
  saveKey: (envKey, value) => {
    try {
      const keys = apiKeysStorage.getAllKeys();
      const normalizedValue = normalizeApiKey(value);

      if (normalizedValue) {
        keys[envKey] = normalizedValue;
      } else {
        delete keys[envKey];
      }
      localStorage.setItem(API_KEYS_KEY, JSON.stringify(keys));
      return true;
    } catch (error) {
      console.error("Error saving API key:", error);
      return false;
    }
  },

  // Delete an API key
  deleteKey: (envKey) => {
    try {
      const keys = apiKeysStorage.getAllKeys();
      delete keys[envKey];
      localStorage.setItem(API_KEYS_KEY, JSON.stringify(keys));
      return true;
    } catch (error) {
      console.error("Error deleting API key:", error);
      return false;
    }
  },

  // Clear all API keys
  clearAllKeys: () => {
    try {
      localStorage.removeItem(API_KEYS_KEY);
      return true;
    } catch (error) {
      console.error("Error clearing API keys:", error);
      return false;
    }
  },
};

// Current chat storage
export const currentChatStorage = {
  getCurrentChatId: () => {
    try {
      return localStorage.getItem(CURRENT_CHAT_KEY) || null;
    } catch (error) {
      console.error("Error reading current chat ID:", error);
      return null;
    }
  },

  setCurrentChatId: (chatId) => {
    try {
      if (chatId) {
        localStorage.setItem(CURRENT_CHAT_KEY, chatId);
      } else {
        localStorage.removeItem(CURRENT_CHAT_KEY);
      }
      return true;
    } catch (error) {
      console.error("Error setting current chat ID:", error);
      return false;
    }
  },
};

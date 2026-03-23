import { useCallback, useEffect, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { Sidebar } from "./components/Sidebar/Sidebar";
import { Chat } from "./components/Chat/Chat";
import { Assistant } from "./components/Assistant/Assistant";
import { Theme } from "./components/Theme/Theme";
import { chatHistoryStorage, currentChatStorage } from "./utils/storage";
import chatBotLogo from "./assets/chat-bot-logo.svg";
import styles from "./App.module.css";

function App() {
  const [assistant, setAssistant] = useState();
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState();
  const [keysRefreshTrigger, setKeysRefreshTrigger] = useState(0);
  const [blockedAssistantMessages, setBlockedAssistantMessages] = useState({});
  const activeChat = chats.find((chat) => chat.id === activeChatId);

  useEffect(() => {
    setBlockedAssistantMessages({});
  }, [keysRefreshTrigger]);

  useEffect(() => {
    const savedChats = chatHistoryStorage.getChatList();
    if (savedChats.length > 0) {
      const loadedChats = savedChats
        .map((chatInfo) => {
          const fullChat = chatHistoryStorage.getChat(chatInfo.id);
          return {
            id: chatInfo.id,
            title: chatInfo.title,
            messages: fullChat?.messages ?? [],
          };
        })
        .filter((chat) => chat.messages.length > 0);

      if (loadedChats.length === 0) {
        handleNewChatCreate();
        return;
      }

      setChats(loadedChats);

      const savedActiveChatId = currentChatStorage.getCurrentChatId();
      if (savedActiveChatId && loadedChats.some((chat) => chat.id === savedActiveChatId)) {
        setActiveChatId(savedActiveChatId);
      } else {
        setActiveChatId(loadedChats[0].id);
      }
      return;
    }

    handleNewChatCreate();
  }, []);

  useEffect(() => {
    if (activeChatId) {
      currentChatStorage.setCurrentChatId(activeChatId);
    }
  }, [activeChatId]);

  function handleAssistantChange(newAssistant) {
    setAssistant(newAssistant);
  }

  const handleAssistantRequestError = useCallback(
    ({ assistantName, model, message, status }) => {
      if (!assistantName || !model || ![401, 403, 404, 429].includes(status)) {
        return;
      }

      const assistantValue = `${assistantName}:${model}`;

      setBlockedAssistantMessages((prevMessages) => {
        if (prevMessages[assistantValue] === message) {
          return prevMessages;
        }

        return {
          ...prevMessages,
          [assistantValue]: message,
        };
      });

      setAssistant((currentAssistant) =>
        currentAssistant?.name === assistantName &&
        currentAssistant?.model === model
          ? null
          : currentAssistant
      );
    },
    []
  );

  const handleChatMessagesUpdate = useCallback((id, messages) => {
    const nextMessages = messages ?? [];
    const title =
      nextMessages
        .find(({ role, content }) => role === "user" && content?.trim())
        ?.content.trim()
        .split(/\s+/)
        .slice(0, 7)
        .join(" ") ?? "New Chat";

    setChats((prevChats) => {
      let hasChanges = false;

      const updatedChats = prevChats.map((chat) => {
        if (chat.id !== id) {
          return chat;
        }

        const nextTitle =
          !chat.title || chat.title === "New Chat" ? title : chat.title;

        if (chat.messages === nextMessages && chat.title === nextTitle) {
          return chat;
        }

        hasChanges = true;
        return {
          ...chat,
          title: nextTitle,
          messages: nextMessages,
        };
      });

      return hasChanges ? updatedChats : prevChats;
    });

    if (nextMessages.length === 0) {
      chatHistoryStorage.deleteChat(id);
      return;
    }

    const assistantName = assistant?.name ?? "Unknown";
    const model = assistant?.model ?? "unknown";
    chatHistoryStorage.saveChat(id, nextMessages, assistantName, model);
  }, [assistant]);

  function handleNewChatCreate() {
    const id = uuidv4();

    setActiveChatId(id);
    setChats((prevChats) => [
      ...prevChats.filter(({ messages }) => messages.length > 0),
      { id, title: "New Chat", messages: [] },
    ]);
    currentChatStorage.setCurrentChatId(id);
  }

  function handleActiveChatIdChange(id) {
    setActiveChatId(id);
    setChats((prevChats) =>
      prevChats.filter((chat) => chat.id === id || chat.messages.length > 0)
    );
  }

  return (
    <div className={styles.App}>
      <header className={styles.Header}>
        <div className={styles.Brand}>
          <div className={styles.LogoFrame}>
            <img
              className={styles.Logo}
              src={chatBotLogo}
              alt="AI Chatbot logo"
            />
          </div>
          <h2 className={styles.Title}>AI Chatbot</h2>
        </div>
      </header>

      <div className={styles.Content}>
        <Sidebar
          activeChatId={activeChatId}
          onActiveChatIdChange={handleActiveChatIdChange}
          onNewChatCreate={handleNewChatCreate}
          onKeysUpdated={() => setKeysRefreshTrigger((prev) => prev + 1)}
        />

        <main className={styles.Main}>
          {activeChat && (
            <Chat
              key={activeChat.id}
              assistant={assistant}
              isActive
              chatId={activeChat.id}
              chatMessages={activeChat.messages}
              onChatMessagesUpdate={handleChatMessagesUpdate}
              onAssistantRequestError={handleAssistantRequestError}
            />
          )}

          <div className={styles.Configuration}>
            <Assistant
              blockedAssistantMessages={blockedAssistantMessages}
              onAssistantChange={handleAssistantChange}
              keysRefreshTrigger={keysRefreshTrigger}
            />
            <Theme />
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;

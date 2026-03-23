import PropTypes from "prop-types";
import { useEffect, useMemo, useState } from "react";
import {
  CHAT_HISTORY_UPDATED_EVENT,
  chatHistoryStorage,
  currentChatStorage,
} from "../../utils/storage";
import styles from "./ChatHistory.module.css";

export function ChatHistory({ currentChatId, onSelectChat, onNewChat }) {
  const [chats, setChats] = useState(() => chatHistoryStorage.getChatList());
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [expandedDate, setExpandedDate] = useState(new Date().toDateString());

  useEffect(() => {
    function syncChats() {
      setChats(chatHistoryStorage.getChatList());
    }

    window.addEventListener(CHAT_HISTORY_UPDATED_EVENT, syncChats);
    return () => window.removeEventListener(CHAT_HISTORY_UPDATED_EVENT, syncChats);
  }, []);

  const groupedChats = useMemo(() => {
    const grouped = {};
    chats.forEach((chat) => {
      const date = new Date(chat.updatedAt).toDateString();
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(chat);
    });
    return grouped;
  }, [chats]);

  const handleSelectChat = (chatId) => {
    currentChatStorage.setCurrentChatId(chatId);
    onSelectChat(chatId);
  };

  const handleDeleteChat = (chatId) => {
    chatHistoryStorage.deleteChat(chatId);
    setDeleteConfirmId(null);
    if (currentChatId === chatId) {
      onNewChat();
    }
  };

  const handleExportChats = () => {
    const success = chatHistoryStorage.exportChats();
    if (success) {
      alert("Chats exported successfully.");
    }
  };

  const handleClearAllChats = () => {
    if (window.confirm("Are you sure you want to delete all chats? This cannot be undone.")) {
      chatHistoryStorage.clearAllChats();
      setDeleteConfirmId(null);
      onNewChat();
    }
  };

  const sortedDates = Object.keys(groupedChats).sort(
    (a, b) => new Date(b) - new Date(a)
  );

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    }

    if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    }

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: date.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
    });
  };

  return (
    <div className={styles.ChatHistory}>
      <div className={styles.Header}>
        <h3>Chat History</h3>
        <button
          type="button"
          className={styles.NewChatBtn}
          onClick={onNewChat}
          title="Start a new chat"
        >
          +
        </button>
      </div>

      {chats.length === 0 ? (
        <div className={styles.Empty}>
          <p>No chats yet</p>
          <p className={styles.EmptySubtext}>Start a new conversation to begin.</p>
        </div>
      ) : (
        <>
          <div className={styles.ChatList}>
            {sortedDates.map((dateString) => (
              <div key={dateString} className={styles.DateGroup}>
                <button
                  type="button"
                  className={styles.DateHeader}
                  onClick={() =>
                    setExpandedDate((currentDate) =>
                      currentDate === dateString ? null : dateString
                    )
                  }
                >
                  <span>{formatDate(dateString)}</span>
                  <span className={styles.Arrow}>
                    {expandedDate === dateString ? "\u25BC" : "\u25B6"}
                  </span>
                </button>

                {expandedDate === dateString && (
                  <div className={styles.DateChats}>
                    {groupedChats[dateString].map((chat) => (
                      <div key={chat.id} className={styles.ChatItem}>
                        <button
                          type="button"
                          className={`${styles.ChatButton} ${
                            currentChatId === chat.id ? styles.Active : ""
                          }`}
                          onClick={() => handleSelectChat(chat.id)}
                          title={chat.title}
                        >
                          <span className={styles.ChatTitle}>{chat.title}</span>
                          <span className={styles.ChatAssistant}>
                            {chat.assistantName}
                          </span>
                        </button>

                        <button
                          type="button"
                          className={styles.DeleteBtn}
                          onClick={(event) => {
                            event.stopPropagation();
                            setDeleteConfirmId(
                              deleteConfirmId === chat.id ? null : chat.id
                            );
                          }}
                          title="Delete this chat"
                        >
                          {"\u00D7"}
                        </button>

                        {deleteConfirmId === chat.id && (
                          <div className={styles.ConfirmDelete}>
                            <button
                              type="button"
                              className={styles.ConfirmBtn}
                              onClick={() => handleDeleteChat(chat.id)}
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              className={styles.CancelBtn}
                              onClick={() => setDeleteConfirmId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className={styles.Actions}>
            <button
              type="button"
              className={styles.ActionButton}
              onClick={handleExportChats}
              title="Export all chats as JSON"
            >
              {"\u2193"} Export
            </button>
            <button
              type="button"
              className={styles.ActionButton}
              onClick={handleClearAllChats}
              title="Delete all chats"
            >
              {"\u{1F5D1}"} Clear All
            </button>
          </div>
        </>
      )}
    </div>
  );
}

ChatHistory.propTypes = {
  currentChatId: PropTypes.string,
  onSelectChat: PropTypes.func.isRequired,
  onNewChat: PropTypes.func.isRequired,
};

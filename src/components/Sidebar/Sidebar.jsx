import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { ChatHistory } from "../ChatHistory/ChatHistory";
import { Settings } from "../Settings/Settings";
import styles from "./Sidebar.module.css";

export function Sidebar({
  activeChatId,
  onActiveChatIdChange,
  onNewChatCreate,
  onKeysUpdated,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  function handleSidebarToggle() {
    setIsOpen((prevIsOpen) => !prevIsOpen);
  }

  useEffect(() => {
    if (!isOpen && !showSettings) {
      return;
    }

    function handleEscapePress(event) {
      if (event.key !== "Escape") {
        return;
      }

      if (showSettings) {
        setShowSettings(false);
        return;
      }

      setIsOpen(false);
    }

    window.addEventListener("keydown", handleEscapePress);
    return () => window.removeEventListener("keydown", handleEscapePress);
  }, [isOpen, showSettings]);

  function handleChatClick(chatId) {
    onActiveChatIdChange(chatId);

    if (isOpen) {
      setIsOpen(false);
    }
  }

  function handleNewChat() {
    onNewChatCreate();
    if (isOpen) {
      setIsOpen(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className={styles.MenuButton}
        onClick={handleSidebarToggle}
        aria-label={isOpen ? "Close menu" : "Open menu"}
        title="Toggle menu"
      >
        <MenuIcon />
      </button>

      <div className={styles.Sidebar} data-open={isOpen}>
        <div className={styles.SidebarHeader}>
          <h2 className={styles.SidebarTitle}>My Chats</h2>
          <button
            type="button"
            className={styles.SettingsButton}
            onClick={() => setShowSettings(true)}
            aria-label="Open API keys and settings"
            title="API Keys & Settings"
          >
            {"\u2699\uFE0F"}
          </button>
        </div>

        <ChatHistory
          currentChatId={activeChatId}
          onSelectChat={handleChatClick}
          onNewChat={handleNewChat}
        />
      </div>

      {isOpen && (
        <div className={styles.Overlay} onClick={handleSidebarToggle} />
      )}

      <Settings
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onKeysUpdated={onKeysUpdated}
      />
    </>
  );
}

Sidebar.propTypes = {
  activeChatId: PropTypes.string,
  onActiveChatIdChange: PropTypes.func.isRequired,
  onNewChatCreate: PropTypes.func.isRequired,
  onKeysUpdated: PropTypes.func,
};

function MenuIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height="24px"
      viewBox="0 -960 960 960"
      width="24px"
      fill="#1f1f1f"
    >
      <path d="M120-240v-80h720v80H120Zm0-200v-80h720v80H120Zm0-200v-80h720v80H120Z" />
    </svg>
  );
}

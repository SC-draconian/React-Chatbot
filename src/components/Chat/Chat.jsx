import PropTypes from "prop-types";
import { useEffect, useRef, useState } from "react";
import { Loader } from "../Loader/Loader";
import { Messages } from "../Messages/Messages";
import { Controls } from "../Controls/Controls";
import styles from "./Chat.module.css";

export function Chat({
  assistant,
  isActive = false,
  chatId,
  chatMessages,
  onChatMessagesUpdate,
  onAssistantRequestError,
}) {
  const [messages, setMessages] = useState(() => chatMessages ?? []);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const activeRequestRef = useRef(0);

  useEffect(() => {
    const nextMessages = chatMessages ?? [];
    setMessages((prevMessages) =>
      prevMessages === nextMessages ? prevMessages : nextMessages
    );
  }, [chatId, chatMessages]);

  useEffect(() => () => {
    activeRequestRef.current += 1;
  }, []);

  useEffect(() => {
    onChatMessagesUpdate(chatId, messages);
  }, [chatId, messages, onChatMessagesUpdate]);

  function updateLastMessageContent(content) {
    setMessages((prevMessages) =>
      prevMessages.map((message, index) =>
        index === prevMessages.length - 1
          ? { ...message, content: `${message.content}${content}` }
          : message
      )
    );
  }

  function addMessage(message) {
    setMessages((prevMessages) => [...prevMessages, message]);
  }

  async function handleContentSend(content) {
    if (isLoading || isStreaming) {
      return;
    }

    const requestId = activeRequestRef.current + 1;
    activeRequestRef.current = requestId;

    if (!assistant?.chatStream) {
      addMessage({
        content: "Add an API key in Settings and select an assistant to start chatting.",
        role: "system",
      });
      return;
    }

    const history = messages.filter(({ role }) => role !== "system");

    if (assistant.name === "googleai") {
      assistant.createChat(history);
    }

    addMessage({ content, role: "user" });
    setIsLoading(true);
    try {
      const result = await assistant.chatStream(content, history);

      let isFirstChunk = false;
      for await (const chunk of result) {
        if (activeRequestRef.current !== requestId) {
          return;
        }

        if (!isFirstChunk) {
          isFirstChunk = true;
          addMessage({ content: "", role: "assistant" });
          setIsLoading(false);
          setIsStreaming(true);
        }

        updateLastMessageContent(chunk);
      }

      if (activeRequestRef.current !== requestId) {
        return;
      }

      setIsStreaming(false);
      setIsLoading(false);
    } catch (error) {
      if (activeRequestRef.current !== requestId) {
        return;
      }

      if ([401, 403, 404, 429].includes(error?.status)) {
        onAssistantRequestError?.({
          assistantName: assistant?.name,
          model: assistant?.model,
          message: error.message,
          status: error.status,
        });
      }

      addMessage({
        content:
          error?.message ??
          "Sorry, I couldn't process your request. Please try again!",
        role: "system",
      });
      setIsLoading(false);
      setIsStreaming(false);
    }
  }

  if (!isActive) return null;

  return (
    <>
      {isLoading && <Loader />}

      <div className={styles.Chat}>
        <Messages messages={messages} />
      </div>

      <Controls
        isDisabled={isLoading || isStreaming}
        onSend={handleContentSend}
      />
    </>
  );
}

Chat.propTypes = {
  assistant: PropTypes.shape({
    name: PropTypes.string,
    model: PropTypes.string,
    createChat: PropTypes.func,
    chatStream: PropTypes.func,
  }),
  isActive: PropTypes.bool,
  chatId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  chatMessages: PropTypes.array,
  onChatMessagesUpdate: PropTypes.func,
  onAssistantRequestError: PropTypes.func,
};

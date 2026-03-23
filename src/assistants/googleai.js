import { GoogleGenAI } from "@google/genai";
import { getRequiredApiKey } from "./apiKey";
import { createAssistantError } from "../utils/assistantErrors";

const GOOGLE_AI_API_KEY = "VITE_GOOGLE_AI_API_KEY";

export class Assistant {
  #client;
  #chat;
  #model;
  name = "googleai";

  constructor(model = "gemini-2.5-flash") {
    this.#model = model;
    this.#client = new GoogleGenAI({
      apiKey: getRequiredApiKey(GOOGLE_AI_API_KEY, "Google AI"),
    });
    this.createChat();
  }

  get model() {
    return this.#model;
  }

  createChat(history = []) {
    const safeHistory = history
      .filter(({ role, content }) => role !== "system" && content?.trim())
      .map(({ content, role }) => ({
        parts: [{ text: content }],
        role: role === "assistant" ? "model" : "user",
      }));

    this.#chat = this.#client.chats.create({
      model: this.#model,
      history: safeHistory,
    });
  }

  async chat(content) {
    try {
      const result = await this.#chat.sendMessage({ message: content });
      return result.text;
    } catch (error) {
      throw this.#parseError(error);
    }
  }

  async *chatStream(content) {
    try {
      const result = await this.#chat.sendMessageStream({ message: content });

      for await (const chunk of result) {
        yield chunk.text;
      }
    } catch (error) {
      throw this.#parseError(error);
    }
  }

  #parseError(error) {
    const status = error?.status || error?.code;

    if (status === 401 || status === 403) {
      return createAssistantError(
        "Google AI rejected the API key or project access. Update the key in Settings and try again."
        ,
        status
      );
    }

    if (status === 404) {
      return createAssistantError(
        `Google AI could not find the selected model "${this.#model}". Choose a different Gemini model and try again.`
        ,
        status
      );
    }

    if (status === 429) {
      return createAssistantError(
        "Google AI rate limit or quota was exceeded (429). Check your billing and usage limits, or switch to another configured assistant."
        ,
        status
      );
    }

    try {
      const message = typeof error?.message === "string" ? error.message : "";
      const messageParts = message.split(" . ");

      if (messageParts.length < 2) {
        return error;
      }

      // Extract and parse the outer error JSON from the message string
      const outerErrorJSON = messageParts[1];
      const outerErrorObject = JSON.parse(outerErrorJSON);

      const nestedMessage = outerErrorObject?.error?.message;
      if (typeof nestedMessage !== "string") {
        return createAssistantError(
          error?.message || "The Google AI request failed. Please try again."
          ,
          status
        );
      }

      // Parse the nested stringified JSON from the outer error
      const innerErrorObject = JSON.parse(nestedMessage);

      return createAssistantError(
        innerErrorObject?.error?.message ||
        error?.message ||
        "The Google AI request failed. Please try again."
        ,
        status
      );
    } catch {
      return createAssistantError(
        error?.message || "The Google AI request failed. Please try again."
        ,
        status
      );
    }
  }
}

import Groq from "groq-sdk";
import { getRequiredApiKey } from "./apiKey";
import { createAssistantError } from "../utils/assistantErrors";

const GROQ_API_KEY = "VITE_GROQ_API_KEY";

export class Assistant {
  #client;
  #model;
  name = "groqai";

  constructor(model = "llama-3.1-8b-instant", client) {
    this.#client =
      client ??
      new Groq({
        apiKey: getRequiredApiKey(GROQ_API_KEY, "Groq"),
        dangerouslyAllowBrowser: true,
      });
    this.#model = model;
  }

  get model() {
    return this.#model;
  }

  async chat(content, history) {
    try {
      const result = await this.#client.chat.completions.create({
        model: this.#model,
        messages: [...history, { content, role: "user" }],
      });

      return result.choices[0].message.content;
    } catch (error) {
      throw this.#parseError(error);
    }
  }

  async *chatStream(content, history) {
    try {
      const result = await this.#client.chat.completions.create({
        model: this.#model,
        messages: [...history, { content, role: "user" }],
        stream: true,
      });

      for await (const chunk of result) {
        yield chunk.choices[0]?.delta?.content || "";
      }
    } catch (error) {
      throw this.#parseError(error);
    }
  }

  #parseError(error) {
    const status = error?.status;

    if (status === 401 || status === 403) {
      return createAssistantError(
        "Groq rejected the API key or account access. Update the key in Settings and try again."
        ,
        status
      );
    }

    if (status === 404) {
      return createAssistantError(
        `Groq could not find the selected model "${this.#model}". Choose a different Groq model and try again.`
        ,
        status
      );
    }

    if (status === 429) {
      return createAssistantError(
        "Groq rate limit or quota was exceeded (429). Wait a moment, check your usage limits, or switch to another configured assistant."
        ,
        status
      );
    }

    return createAssistantError(
      error?.error?.message ||
      error?.message ||
      "The Groq request failed. Please try again.",
      status
    );
  }
}

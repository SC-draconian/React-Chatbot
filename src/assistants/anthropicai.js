import Anthropic from "@anthropic-ai/sdk";
import { getRequiredApiKey } from "./apiKey";
import { createAssistantError } from "../utils/assistantErrors";

const ANTHROPIC_API_KEY = "VITE_ANTHROPIC_AI_API_KEY";

export class Assistant {
  #client;
  #model;
  name = "anthropicai";

  constructor(model = "claude-3-5-haiku-latest", client) {
    this.#client =
      client ??
      new Anthropic({
        apiKey: getRequiredApiKey(ANTHROPIC_API_KEY, "Anthropic"),
        dangerouslyAllowBrowser: true,
      });
    this.#model = model;
  }

  get model() {
    return this.#model;
  }

  async chat(content, history) {
    try {
      const result = await this.#client.messages.create({
        model: this.#model,
        messages: [...history, { content, role: "user" }],
        max_tokens: 1024,
      });

      return result.content[0].text;
    } catch (error) {
      throw this.#parseError(error);
    }
  }

  async *chatStream(content, history) {
    try {
      const result = await this.#client.messages.create({
        model: this.#model,
        messages: [...history, { content, role: "user" }],
        max_tokens: 1024,
        stream: true,
      });

      for await (const chunk of result) {
        if (chunk.type === "content_block_delta") {
          yield chunk.delta.text || "";
        }
      }
    } catch (error) {
      throw this.#parseError(error);
    }
  }

  #parseError(error) {
    const status = error?.status || error?.error?.status_code;

    if (status === 401 || status === 403) {
      return createAssistantError(
        "Anthropic rejected the API key or account access. Update the key in Settings and try again."
        ,
        status
      );
    }

    if (status === 404) {
      return createAssistantError(
        `Anthropic could not find the selected model "${this.#model}". Choose a different Claude model and try again.`
        ,
        status
      );
    }

    if (status === 429) {
      return createAssistantError(
        "Anthropic rate limit or quota was exceeded (429). Check your plan and usage limits, or switch to another configured assistant."
        ,
        status
      );
    }

    const message =
      error?.error?.error?.message ||
      error?.error?.message ||
      error?.message ||
      "The Anthropic request failed. Please try again.";

    return createAssistantError(message, status);
  }
}

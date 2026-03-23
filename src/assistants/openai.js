import OpenAI from "openai";
import { getRequiredApiKey } from "./apiKey";
import { createAssistantError } from "../utils/assistantErrors";

const OPENAI_API_KEY = "VITE_OPEN_AI_API_KEY";

export class Assistant {
  #client;
  #model;
  #providerName;
  name = "openai";

  constructor(model = "gpt-4o-mini", client, providerName = "OpenAI") {
    this.#client =
      client ??
      new OpenAI({
        apiKey: getRequiredApiKey(OPENAI_API_KEY, "OpenAI"),
        dangerouslyAllowBrowser: true,
      });
    this.#model = model;
    this.#providerName = providerName;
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
        yield chunk?.choices?.[0]?.delta?.content || "";
      }
    } catch (error) {
      throw this.#parseError(error);
    }
  }

  #parseError(error) {
    const status = error?.status;
    const providerName = this.#providerName;

    if (status === 401 || status === 403) {
      return createAssistantError(
        `${providerName} rejected the API key or account access (${status}). Update the key in Settings and try again.`
        ,
        status
      );
    }

    if (status === 429) {
      return createAssistantError(
        `${providerName} rate limit or quota was exceeded (429). Check your billing and usage limits, wait a moment, or switch to another configured assistant such as Groq.`
        ,
        status
      );
    }

    if (status === 404) {
      return createAssistantError(
        `${providerName} could not find the selected model "${this.#model}". Choose a different model and try again.`
        ,
        status
      );
    }

    const message =
      error?.error?.message ||
      error?.message ||
      `The ${providerName} request failed. Please try again.`;

    return createAssistantError(message, status);
  }
}

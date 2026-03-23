import OpenAI from "openai";
import { getRequiredApiKey } from "./apiKey";
import { Assistant as OpenAIAssistant } from "./openai";

const DEEPSEEK_API_KEY = "VITE_DEEPSEEK_AI_API_KEY";

export class Assistant extends OpenAIAssistant {
  name = "deepseekai";

  constructor(model = "deepseek-chat", client) {
    super(
      model,
      client ??
        new OpenAI({
          baseURL: "https://api.deepseek.com",
          apiKey: getRequiredApiKey(DEEPSEEK_API_KEY, "DeepSeek"),
          dangerouslyAllowBrowser: true,
        }),
      "DeepSeek"
    );
  }
}

import OpenAI from "openai";
import { getRequiredApiKey } from "./apiKey";
import { Assistant as OpenAIAssistant } from "./openai";

const XAI_API_KEY = "VITE_X_AI_API_KEY";

export class Assistant extends OpenAIAssistant {
  name = "xai";

  constructor(model = "grok-3-mini", client) {
    super(
      model,
      client ??
        new OpenAI({
          baseURL: "https://api.x.ai/v1",
          apiKey: getRequiredApiKey(XAI_API_KEY, "xAI"),
          dangerouslyAllowBrowser: true,
        }),
      "xAI"
    );
  }
}

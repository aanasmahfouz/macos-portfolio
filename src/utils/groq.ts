const GROQ_API_URL = "https://api.groq.com/openai/v1";

// Active Groq models ordered by preference
const CHAT_MODELS = [
  "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant"
];

function getAudioFilename(mimeType: string): string {
  if (mimeType.includes("mp4") || mimeType.includes("m4a")) return "audio.mp4";
  if (mimeType.includes("ogg")) return "audio.ogg";
  if (mimeType.includes("wav")) return "audio.wav";
  return "audio.webm";
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs = 20000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function transcribeAudio(
  audioBlob: Blob,
  apiKey: string
): Promise<string> {
  if (!apiKey) {
    throw new Error("Missing Groq API key");
  }

  const formData = new FormData();
  formData.append("file", audioBlob, getAudioFilename(audioBlob.type || ""));
  formData.append("model", "whisper-large-v3");

  const response = await fetchWithTimeout(`${GROQ_API_URL}/audio/transcriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: formData
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Whisper API Error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  return data.text || "";
}

export interface ChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  name?: string;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
}

export interface ToolCall {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
}

export async function getGroqChatCompletion(
  messages: ChatMessage[],
  apiKey: string,
  tools: any[]
): Promise<any> {
  if (!apiKey) {
    throw new Error("Missing Groq API key");
  }

  let lastError = "";

  for (const model of CHAT_MODELS) {
    try {
      const body: Record<string, any> = {
        model,
        messages,
        temperature: 0.1,
        max_tokens: 1024
      };

      if (tools && tools.length > 0) {
        body.tools = tools;
        body.tool_choice = "auto";
      }

      const response = await fetchWithTimeout(`${GROQ_API_URL}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });

      if (response.ok) {
        return await response.json();
      }

      const errText = await response.text();
      lastError = `${model}: ${response.status} - ${errText}`;
    } catch (err: any) {
      lastError = `${model}: ${err?.message || String(err)}`;
    }
  }

  throw new Error(`All models failed. Last error: ${lastError}`);
}

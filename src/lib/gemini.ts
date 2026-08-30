import { ChatMessage, ChatRole, GeminiModelId, JobApplication } from '../types';

export interface SendChatMessageParams {
  messages: { role: 'user' | 'model'; content: string }[];
  model?: GeminiModelId;
  role?: ChatRole;
  customSystemInstruction?: string;
  applicationContext?: Partial<JobApplication> | null;
}

export interface ChatResponse {
  reply: string;
  model: string;
  role: string;
}

export async function sendChatMessage(params: SendChatMessageParams): Promise<ChatResponse> {
  const res = await fetch('/api/gemini/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    let errorDetail = 'Failed to get response from Gemini.';
    try {
      const data = await res.json();
      if (data.error) {
        errorDetail = data.error;
      }
    } catch {
      // ignore
    }
    throw new Error(errorDetail);
  }

  return res.json();
}

import { GoogleGenAI } from '@google/genai';

const geminiApiKey = process.env['GEMINI_API_KEY'];

export const ai = new GoogleGenAI({
  apiKey: geminiApiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export interface ChatTurnMessage {
  role: 'user' | 'assistant';
  text: string;
}

export async function generateGoldenAssistantReply(params: {
  systemInstruction: string;
  history: ChatTurnMessage[];
  userMessage: string;
}): Promise<string> {
  if (!process.env['GEMINI_API_KEY']) {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi pada server.');
  }

  const boundedHistory = params.history.slice(-10);
  const input = [
    ...boundedHistory.map((turn) =>
      turn.role === 'user'
        ? {
            type: 'user_input' as const,
            content: [{ type: 'text' as const, text: turn.text }],
          }
        : {
            type: 'model_output' as const,
            content: [{ type: 'text' as const, text: turn.text }],
          }
    ),
    {
      type: 'user_input' as const,
      content: [{ type: 'text' as const, text: params.userMessage }],
    },
  ];

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input,
    system_instruction: params.systemInstruction,
    generation_config: {
      thinking_level: 'low',
    },
    store: false,
  });

  const reply = interaction.output_text?.trim();
  if (!reply) {
    throw new Error('GG Agent tidak mengembalikan teks jawaban.');
  }
  return reply;
}

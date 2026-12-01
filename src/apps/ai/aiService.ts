import { GoogleGenAI } from '@google/genai';

export type AiErrorCode =
  | 'CONFIG_ERROR'
  | 'AI_TIMEOUT'
  | 'AI_SERVICE_ERROR';

export class AiServiceError extends Error {
  public readonly code: AiErrorCode;
  public readonly statusCode: number;

  constructor(code: AiErrorCode, message: string, statusCode: number) {
    super(message);
    this.name = 'AiServiceError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export interface AskAiResult {
  question: string;
  answer: string;
  model: string;
}

const DEFAULT_MODEL = 'gemini-2.5-flash';
const DEFAULT_TIMEOUT_MS = 30000;

function getTimeoutMs(): number {
  const raw = process.env.AI_TIMEOUT_MS;
  if (!raw) {
    return DEFAULT_TIMEOUT_MS;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_TIMEOUT_MS;
}

function getModelName(): string {
  const raw = process.env.GEMINI_MODEL;
  return raw && raw.trim().length > 0 ? raw.trim() : DEFAULT_MODEL;
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timerId: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timerId = setTimeout(() => {
      reject(
        new AiServiceError(
          'AI_TIMEOUT',
          'AIからの応答がタイムアウトしました。時間をおいて再度お試しください。',
          504
        )
      );
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timerId !== undefined) {
      clearTimeout(timerId);
    }
  }
}

export async function askGemini(question: string): Promise<AskAiResult> {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey || apiKey.trim().length === 0) {
    throw new AiServiceError(
      'CONFIG_ERROR',
      'AI機能の設定に問題があります。管理者にお問い合わせください。',
      500
    );
  }

  const model = getModelName();
  const timeoutMs = getTimeoutMs();
  const ai = new GoogleGenAI({ apiKey: apiKey.trim() });

  try {
    const response = await withTimeout(
      ai.models.generateContent({
        model,
        contents: question,
      }),
      timeoutMs
    );

    const answerText = typeof response.text === 'string' ? response.text.trim() : '';
    if (!answerText) {
      throw new AiServiceError(
        'AI_SERVICE_ERROR',
        'AIから有効な回答を取得できませんでした。時間をおいて再度お試しください。',
        502
      );
    }

    return {
      question,
      answer: answerText,
      model,
    };
  } catch (error: unknown) {
    console.error('[askGemini] Error:', error);

    if (error instanceof AiServiceError) {
      throw error;
    }

    throw new AiServiceError(
      'AI_SERVICE_ERROR',
      'AIサービスとの通信に失敗しました。時間をおいて再度お試しください。',
      502
    );
  }
}
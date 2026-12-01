import { NextFunction, Request, Response } from 'express';
import { AiServiceError, askGemini } from './aiService';

const MAX_QUESTION_LENGTH = 2000;

interface AskRequestBody {
  question?: unknown;
}

export function renderAiPage(_req: Request, res: Response, next: NextFunction): void {
  try {
    res.render('ai/index', {
      title: 'AI質問',
      maxLength: MAX_QUESTION_LENGTH,
    });
  } catch (error: unknown) {
    next(error);
  }
}

export async function askAi(
  req: Request<unknown, unknown, AskRequestBody>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const body = req.body;
    if (!body || typeof body !== 'object' || typeof body.question !== 'string') {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: `質問を1文字以上${MAX_QUESTION_LENGTH.toLocaleString()}文字以内で入力してください。`,
        },
      });
      return;
    }

    const trimmedQuestion = body.question.trim();
    if (trimmedQuestion.length === 0 || trimmedQuestion.length > MAX_QUESTION_LENGTH) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: `質問を1文字以上${MAX_QUESTION_LENGTH.toLocaleString()}文字以内で入力してください。`,
        },
      });
      return;
    }

    const result = await askGemini(trimmedQuestion);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: unknown) {
    if (error instanceof AiServiceError) {
      res.status(error.statusCode).json({
        success: false,
        error: {
          code: error.code,
          message: error.message,
        },
      });
      return;
    }

    next(error);
  }
}
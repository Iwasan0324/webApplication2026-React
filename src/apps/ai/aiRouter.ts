import { NextFunction, Request, RequestHandler, Response, Router } from 'express';
import { askAi, renderAiPage } from './aiController';

const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<void>): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

const aiRouter = Router();

aiRouter.get('/', renderAiPage);
aiRouter.post('/ask', asyncHandler(askAi));

export default aiRouter;
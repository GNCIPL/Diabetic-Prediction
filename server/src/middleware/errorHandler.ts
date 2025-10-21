import { NextFunction, Request, Response } from 'express';

// Centralized error handler
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  const status = (typeof err === 'object' && err !== null && 'status' in err) ? (err as any).status : 500;
  const message = (typeof err === 'object' && err !== null && 'message' in err) ? (err as any).message : 'Internal Server Error';
  if (status >= 500) {
    // eslint-disable-next-line no-console
    console.error('[error]', err);
  }
  res.status(Number(status)).json({ error: message });
}

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ error: 'Not Found' });
}

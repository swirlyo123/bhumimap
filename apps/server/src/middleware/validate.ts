import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({
        error: 'ValidationError',
        message: 'Invalid request body',
        details: result.error.flatten().fieldErrors,
        statusCode: 400,
      });
      return;
    }
    req.body = result.data;
    next();
  };
}

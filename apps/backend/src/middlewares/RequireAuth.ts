import type { NextFunction } from 'express';
import { parse } from 'cookie';
import jwt, { JsonWebTokenError, type JwtPayload } from 'jsonwebtoken';
import mongoose from 'mongoose';
import { ApplicationMiddleware, Req, Res, toAppError } from '../app';
import User from '../models/user';

export const AUTH_COOKIE_NAME = 'fpl_session';

const isValidSubject = (subject: unknown): subject is string =>
  typeof subject === 'string' &&
  /^[a-f\d]{24}$/i.test(subject) &&
  mongoose.Types.ObjectId.isValid(subject);

export class RequireAuth extends ApplicationMiddleware {
  protected async run(req: Req, res: Res, next: NextFunction): Promise<void> {
    res.setHeader('Cache-Control', 'no-store');
    const cookies = parse(req.getHeaderValue('cookie') ?? '');
    const token = cookies[AUTH_COOKIE_NAME];
    if (!token) {
      throw toAppError('Unauthorized', 401, 'unauthorized');
    }

    const secret = process.env.JWT_SECRET;
    if (!secret?.trim()) {
      throw new Error('JWT_SECRET is not defined');
    }

    let payload: JwtPayload;
    try {
      const verified = jwt.verify(token, secret, { algorithms: ['HS256'] });
      if (typeof verified === 'string') {
        throw new JsonWebTokenError('Invalid token payload');
      }
      payload = verified;
    } catch (error) {
      if (error instanceof JsonWebTokenError) {
        throw toAppError('Unauthorized', 401, 'unauthorized');
      }
      throw error;
    }

    if (!Number.isFinite(payload.exp) || !isValidSubject(payload.sub)) {
      throw toAppError('Unauthorized', 401, 'unauthorized');
    }

    const user = await User.findById(payload.sub)
      .select('_id username createdAt')
      .lean();
    if (!user) {
      throw toAppError('Unauthorized', 401, 'unauthorized');
    }

    req.auth = {
      id: user._id.toString(),
      username: user.username,
      createdAt: user.createdAt.toISOString(),
    };

    next();
  }
}

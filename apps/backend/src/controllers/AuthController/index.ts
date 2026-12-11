import { isSignupBody, type PublicUser, type SignupBody } from '@fpl/contracts/fpl';
import { Routes } from '@fpl/contracts/self-service';
import { Decorators } from '@fpl/fpl-express';
import { Method } from '@fpl/network';
import bcrypt from 'bcrypt';
import { ApplicationController, Req, Res, toAppError } from '../../app';
import { RequireAuth } from '../../middlewares/RequireAuth';
import User from '../../models/user';

export class AuthController extends ApplicationController {
  /**
   * Signup a new user.
   *
   * @param req - the request object.
   * @param res - the response object.
   */
  @Decorators.Route(Method.Post, Routes.Signup)
  public async signup(
    req: Req<SignupBody>,
    res: Res<PublicUser>
  ): Promise<void> {
    const { username: rawUsername, password } = req.getBody(isSignupBody);
    const username = rawUsername.trim();

    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);
    const user = new User({ username, passwordHash });

    try {
      await user.save();
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        throw toAppError('Username is already in use', 409, 'conflict');
      }
      throw error;
    }

    res.send(
      {
        id: user._id.toString(),
        username: user.username,
        createdAt: user.createdAt.toISOString(),
      },
      201
    );
  }

  /**
   * Get the authenticated user's public profile.
   *
   * @param req - the request object.
   * @param res - the response object.
   */
  @Decorators.Middleware(RequireAuth)
  @Decorators.Route(Method.Get, Routes.Me)
  public async getMe(req: Req, res: Res<PublicUser>): Promise<void> {
    if (!req.auth) {
      throw toAppError('Unauthorized', 401, 'unauthorized');
    }

    res.send(req.auth);
  }
}

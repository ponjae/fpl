import { isObject, isString } from '@fpl/utils';
import type { SignupBody } from '../types';

const textEncoder = new TextEncoder();

/**
 * Check whether body is valid signup input.
 *
 * @param body - the unknown request body.
 * @returns true if body is a SignupBody, false otherwise.
 */
export const isSignupBody = (body: unknown): body is SignupBody => {
  if (!isObject(body) || !isString(body.username) || !isString(body.password)) {
    return false;
  }

  const usernameLength = body.username.trim().length;
  if (usernameLength < 3 || usernameLength > 30) {
    return false;
  }

  if (body.password.length > 72) {
    return false;
  }

  const passwordBytes = textEncoder.encode(body.password).byteLength;
  return passwordBytes <= 72 && Array.from(body.password).length >= 15;
};

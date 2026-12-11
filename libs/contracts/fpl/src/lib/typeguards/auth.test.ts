import { describe, expect, it } from 'vitest';
import { isSignupBody } from './auth';

const validPassword = 'a'.repeat(15);

describe('isSignupBody', () => {
  it('accepts a valid signup body', () => {
    expect(isSignupBody({ username: 'Player1', password: validPassword })).toBe(
      true
    );
  });

  it.each([null, undefined, [], 'body', 42])(
    'rejects non-object body %p',
    (body) => {
      expect(isSignupBody(body)).toBe(false);
    }
  );

  it.each([
    {},
    { username: 123, password: validPassword },
    { username: 'Player1', password: 123 },
  ])('rejects wrong or missing field types', (body) => {
    expect(isSignupBody(body)).toBe(false);
  });

  it('validates username length after trimming without mutating it', () => {
    const body = { username: '  abc  ', password: validPassword };

    expect(isSignupBody(body)).toBe(true);
    expect(body.username).toBe('  abc  ');
    expect(isSignupBody({ ...body, username: '  ab  ' })).toBe(false);
    expect(isSignupBody({ ...body, username: ` ${'a'.repeat(31)} ` })).toBe(
      false
    );
    expect(isSignupBody({ ...body, username: ` ${'a'.repeat(30)} ` })).toBe(
      true
    );
  });

  it('requires at least 15 Unicode code points without trimming password', () => {
    expect(isSignupBody({ username: 'Player1', password: 'a'.repeat(14) })).toBe(
      false
    );
    expect(isSignupBody({ username: 'Player1', password: 'a'.repeat(15) })).toBe(
      true
    );
    expect(
      isSignupBody({ username: 'Player1', password: '🔒'.repeat(14) })
    ).toBe(false);
    expect(
      isSignupBody({ username: 'Player1', password: '🔒'.repeat(15) })
    ).toBe(true);
    expect(
      isSignupBody({ username: 'Player1', password: 'a'.repeat(14) + ' ' })
    ).toBe(true);
  });

  it('enforces the 72 UTF-8 byte boundary', () => {
    expect(isSignupBody({ username: 'Player1', password: 'a'.repeat(72) })).toBe(
      true
    );
    expect(isSignupBody({ username: 'Player1', password: 'a'.repeat(73) })).toBe(
      false
    );
    expect(
      isSignupBody({ username: 'Player1', password: '🔒'.repeat(18) })
    ).toBe(true);
    expect(
      isSignupBody({ username: 'Player1', password: '🔒'.repeat(19) })
    ).toBe(false);
  });
});

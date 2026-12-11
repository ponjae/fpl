import type { PublicUser } from '@fpl/contracts/fpl';
import { Req as BaseReq } from '@fpl/express-app';

/**
 * FPL-specific request class.
 * Extends the base request with additional functionality as needed.
 */
export class Req<T = unknown> extends BaseReq<T> {
  /** Safe identity attached by the route-level authentication middleware. */
  public auth?: PublicUser;
}

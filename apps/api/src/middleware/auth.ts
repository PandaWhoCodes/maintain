import type { Context, Next } from 'hono';

export interface ActorContext {
  userId: string;
  householdId: string;
}

declare module 'hono' {
  interface ContextVariableMap {
    actor: ActorContext;
  }
}

/**
 * Plug-and-play tenant seam.
 *
 * Phase 1 (Today — Solo, Zero Login):
 *   Verifies optional X-Personal-Token header and binds every query to 'hh_personal'.
 *
 * Phase 2 (Millions of Users):
 *   Swap ONLY this middleware to verify a JWT / OTP / anonymous device token and
 *   resolve (userId, householdId) from `household_members`. Zero downstream route
 *   or schema changes needed.
 */
export async function resolveHouseholdContext(c: Context, next: Next) {
  const configuredToken = process.env.PERSONAL_ACCESS_TOKEN;
  const providedToken = c.req.header('x-personal-token');

  if (configuredToken && providedToken !== configuredToken) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  c.set('actor', {
    userId: 'usr_owner',
    householdId: 'hh_personal',
  });

  await next();
}

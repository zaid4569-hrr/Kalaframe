/**
 * Server-Side Authentication & RBAC Guards
 *
 * Verifies Supabase Auth JWT sessions server-side via supabase.auth.getUser()
 * (never trusting client-supplied headers or unverified session cookies) and
 * checks the `admin_roles` table for privileged admin operations.
 */

import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import type { User } from '@supabase/supabase-js';

export type AdminRole = 'super_admin' | 'admin' | 'ops' | 'support';

export class AuthError extends Error {
  public readonly status: 401 | 403 | 503;
  public readonly code: string;

  constructor(message: string, status: 401 | 403 | 503 = 401, code = 'UNAUTHORIZED') {
    super(message);
    this.name = 'AuthError';
    this.status = status;
    this.code = code;
  }
}

export interface AuthenticatedUser {
  user: User;
  userId: string;
  email: string | undefined;
}

export interface AuthenticatedAdmin extends AuthenticatedUser {
  role: AdminRole;
  permissions: string[];
}

async function createSupabaseServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new AuthError(
      'Authentication service is not configured',
      503,
      'AUTH_UNCONFIGURED'
    );
  }

  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component where setting cookies is a no-op
        }
      },
    },
  });
}

/**
 * Returns the authenticated user or null if unauthenticated.
 * Does not throw on missing/invalid session.
 */
export async function getOptionalUser(): Promise<AuthenticatedUser | null> {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return null;
    }

    return {
      user,
      userId: user.id,
      email: user.email,
    };
  } catch {
    return null;
  }
}

/**
 * Requires an authenticated Supabase user.
 * Throws AuthError(401) if not signed in or token is invalid.
 */
export async function requireUser(): Promise<AuthenticatedUser> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new AuthError('Authentication required', 401, 'UNAUTHORIZED');
  }

  return {
    user,
    userId: user.id,
    email: user.email,
  };
}

/**
 * Requires an authenticated user who also holds an active entry in `admin_roles`.
 * Optionally restricts to specific roles (e.g., ['super_admin', 'admin']).
 * Throws AuthError(401) if unauthenticated, AuthError(403) if not an authorized admin.
 */
export async function requireAdmin(
  allowedRoles?: AdminRole[]
): Promise<AuthenticatedAdmin> {
  const authUser = await requireUser();
  const supabase = await createSupabaseServerClient();

  const { data: roleRow, error } = await supabase
    .from('admin_roles')
    .select('role, permissions, is_active')
    .eq('user_id', authUser.userId)
    .maybeSingle();

  if (error || !roleRow || roleRow.is_active === false) {
    throw new AuthError('Admin privileges required', 403, 'FORBIDDEN');
  }

  const role = roleRow.role as AdminRole;
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    throw new AuthError(
      `Insufficient role. Required: ${allowedRoles.join(' or ')}`,
      403,
      'INSUFFICIENT_ROLE'
    );
  }

  const permissions = Array.isArray(roleRow.permissions)
    ? (roleRow.permissions as string[])
    : [];

  return {
    ...authUser,
    role,
    permissions,
  };
}

/**
 * Converts an AuthError (or unknown error) into a safe JSON NextResponse.
 */
export function handleAuthError(error: unknown): NextResponse {
  if (error instanceof AuthError) {
    return NextResponse.json(
      {
        error: error.message,
        code: error.code,
      },
      { status: error.status }
    );
  }

  return NextResponse.json(
    {
      error: 'Internal authentication error',
      code: 'INTERNAL_AUTH_ERROR',
    },
    { status: 500 }
  );
}

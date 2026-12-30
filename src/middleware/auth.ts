import type { Request, Response, NextFunction } from 'express';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { verifySessionToken } from '../lib/security.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

export type UserRole = 'user' | 'officer' | 'admin';

export interface SafeUser {
  id: number;
  uid: string | null;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  role: UserRole;
  department: string;
  createdAt: Date;
}

export interface AuthRequest extends Request {
  currentUser?: SafeUser;
}

function toSafeUser(row: typeof users.$inferSelect): SafeUser {
  return {
    id: row.id,
    uid: row.uid,
    fullName: row.fullName,
    email: row.email,
    phone: row.phone,
    address: row.address,
    role: (row.role === 'admin' || row.role === 'officer' ? row.role : 'user') as UserRole,
    department: row.department,
    createdAt: row.createdAt,
  };
}

export async function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }

  try {
    // Path 1: Custom email/password session token signed with HMAC-SHA256
    if (token.startsWith('ct.')) {
      const payload = verifySessionToken(token);
      if (!payload) {
        res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
        return;
      }

      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, payload.userId))
        .limit(1);

      if (!user) {
        res.status(401).json({ error: 'Account not found. Please sign in again.' });
        return;
      }

      req.currentUser = toSafeUser(user);
      next();
      return;
    }

    // Path 2: Firebase Auth ID token (Google Sign-In)
    const decoded = await adminAuth.verifyIdToken(token);
    const email = (decoded.email ?? '').toLowerCase().trim();
    if (!email) {
      res.status(401).json({ error: 'Unable to verify email address from token.' });
      return;
    }

    const [existingByUid] = await db
      .select()
      .from(users)
      .where(eq(users.uid, decoded.uid))
      .limit(1);

    if (existingByUid) {
      req.currentUser = toSafeUser(existingByUid);
      next();
      return;
    }

    // Link existing email account if user previously registered with password
    const [existingByEmail] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingByEmail) {
      await db
        .update(users)
        .set({ uid: decoded.uid })
        .where(eq(users.id, existingByEmail.id));
      const [updated] = await db
        .select()
        .from(users)
        .where(eq(users.id, existingByEmail.id))
        .limit(1);
      req.currentUser = toSafeUser(updated);
      next();
      return;
    }

    // Auto-provision first-time Google Sign-In user. If no admin exists yet, assign admin.
    const adminRows = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.role, 'admin'))
      .limit(1);

    const role: UserRole = adminRows.length === 0 ? 'admin' : 'user';
    await db
      .insert(users)
      .values({
        uid: decoded.uid,
        fullName: (decoded.name ?? email.split('@')[0]).slice(0, 120),
        email,
        role,
        department: role === 'admin' ? 'Civic Administration' : '',
      })
      .onDuplicateKeyUpdate({
        set: { uid: decoded.uid },
      });

    const [created] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    req.currentUser = toSafeUser(created);
    next();
  } catch (error) {
    console.error('Auth verification error:', error);
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.currentUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!allowedRoles.includes(req.currentUser.role)) {
      res.status(403).json({ error: 'You do not have permission to access this resource.' });
      return;
    }
    next();
  };
}

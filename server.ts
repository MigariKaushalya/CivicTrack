import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { eq } from 'drizzle-orm';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import { categories, contactMessages, reports, users } from './src/db/schema.ts';
import {
  assignReportToOfficer,
  createReport,
  createReportReply,
  getActiveCategories,
  getAllUsersSafe,
  getCategoryBreakdown,
  getContactMessagesList,
  getFilteredReports,
  getLatestPublicReports,
  getPublicStats,
  getReportDetailById,
  getReportsForUser,
  getUserReplyNotifications,
  isOfficerAssignedToReport,
  markReportRepliesRead,
  trackReportByReference,
  updateReportStatusAndRemarks,
  VALID_STATUSES,
  type ReportStatus,
} from './src/db/queries.ts';
import {
  requireAuth,
  requireRole,
  type AuthRequest,
  type UserRole,
} from './src/middleware/auth.ts';
import {
  createSessionToken,
  hashPassword,
  isValidEmail,
  normalizeSlug,
  validateImageUpload,
  verifyPassword,
} from './src/lib/security.ts';
import { MYSQL_SCHEMA_SQL } from './src/lib/mysql-reference.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env['PORT'] || 3000);

// Security response headers
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '4mb' }));

// ---------- Public Endpoints ----------

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/public/overview', async (_req, res) => {
  try {
    const [stats, categoryList, latestReports] = await Promise.all([
      getPublicStats(),
      getCategoryBreakdown(),
      getLatestPublicReports(6),
    ]);
    res.json({ stats, categories: categoryList, latestReports });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load public overview.';
    res.status(500).json({ error: message });
  }
});

app.get('/api/categories', async (_req, res) => {
  try {
    const rows = await getActiveCategories(false);
    res.json({ categories: rows });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load categories.';
    res.status(500).json({ error: message });
  }
});

app.get('/api/reports/track/:ref', async (req, res) => {
  try {
    const ref = String(req.params.ref || '').trim();
    if (!ref || ref.length > 40 || !/^[A-Za-z0-9-]+$/.test(ref)) {
      res.status(400).json({ error: 'Please enter a valid report reference number (e.g., CT-2026-104218).' });
      return;
    }
    const report = await trackReportByReference(ref);
    if (!report) {
      res.status(404).json({ error: 'No report found matching that reference number.' });
      return;
    }
    res.json({ report });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to look up report.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/contact', async (req, res) => {
  try {
    const fullName = String(req.body?.fullName ?? '').trim();
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const subject = String(req.body?.subject ?? '').trim();
    const message = String(req.body?.message ?? '').trim();

    if (fullName.length < 2 || fullName.length > 120) {
      res.status(400).json({ error: 'Please enter your full name (2–120 characters).' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (subject.length < 3 || subject.length > 180) {
      res.status(400).json({ error: 'Please enter a clear subject (3–180 characters).' });
      return;
    }
    if (message.length < 10 || message.length > 3000) {
      res.status(400).json({ error: 'Message must be between 10 and 3000 characters.' });
      return;
    }

    const [insertResult] = await db
      .insert(contactMessages)
      .values({ fullName, email, subject, message });

    const [created] = await db
      .select({ id: contactMessages.id, createdAt: contactMessages.createdAt })
      .from(contactMessages)
      .where(eq(contactMessages.id, Number(insertResult.insertId)))
      .limit(1);

    res.status(201).json({ message: 'Your inquiry has been received by the municipal desk.', id: created.id });
  } catch (error) {
    console.error('Contact submission error:', error);
    res.status(500).json({ error: 'Unable to submit message right now.' });
  }
});

app.get('/api/export/civictrack.sql', (_req, res) => {
  res.setHeader('Content-Type', 'application/sql; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="civictrack.sql"');
  res.send(MYSQL_SCHEMA_SQL);
});

// ---------- Authentication Endpoints ----------

app.get('/api/auth/setup-status', async (_req, res) => {
  try {
    const adminRows = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.role, 'admin'))
      .limit(1);
    res.json({ hasAdmin: adminRows.length > 0 });
  } catch {
    res.json({ hasAdmin: true });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const fullName = String(req.body?.fullName ?? '').trim();
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const phone = String(req.body?.phone ?? '').trim();
    const address = String(req.body?.address ?? '').trim();
    const password = String(req.body?.password ?? '');
    const confirmPassword = String(req.body?.confirmPassword ?? '');

    if (fullName.length < 2 || fullName.length > 120) {
      res.status(400).json({ error: 'Full name must be between 2 and 120 characters.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (phone.length < 6 || phone.length > 40) {
      res.status(400).json({ error: 'Please provide a valid phone number.' });
      return;
    }
    if (address.length < 4 || address.length > 255) {
      res.status(400).json({ error: 'Please provide your residential address.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({ error: 'Password confirmation does not match.' });
      return;
    }

    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const adminRows = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.role, 'admin'))
      .limit(1);
    const assignedRole: UserRole = adminRows.length === 0 ? 'admin' : 'user';

    const passwordHash = hashPassword(password);
    const [insertResult] = await db.insert(users).values({
      fullName,
      email,
      phone,
      address,
      passwordHash,
      role: assignedRole,
      department: assignedRole === 'admin' ? 'Civic Administration' : '',
    });

    const [created] = await db
      .select({
        id: users.id,
        uid: users.uid,
        fullName: users.fullName,
        email: users.email,
        phone: users.phone,
        address: users.address,
        role: users.role,
        department: users.department,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, Number(insertResult.insertId)))
      .limit(1);

    const token = createSessionToken(created.id, created.email, created.role);
    res.status(201).json({ token, user: created });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Please enter both your email address and password.' });
      return;
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email address or password.' });
      return;
    }

    const token = createSessionToken(user.id, user.email, user.role);
    res.json({
      token,
      user: {
        id: user.id,
        uid: user.uid,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        department: user.department,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
  res.json({ user: req.currentUser });
});

app.patch('/api/auth/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const fullName = String(req.body?.fullName ?? req.currentUser!.fullName).trim();
    const phone = String(req.body?.phone ?? req.currentUser!.phone).trim();
    const address = String(req.body?.address ?? req.currentUser!.address).trim();

    if (fullName.length < 2 || fullName.length > 120) {
      res.status(400).json({ error: 'Full name must be between 2 and 120 characters.' });
      return;
    }

    await db
      .update(users)
      .set({ fullName, phone: phone.slice(0, 40), address: address.slice(0, 255) })
      .where(eq(users.id, req.currentUser!.id));

    const [updated] = await db
      .select({
        id: users.id,
        uid: users.uid,
        fullName: users.fullName,
        email: users.email,
        phone: users.phone,
        address: users.address,
        role: users.role,
        department: users.department,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, req.currentUser!.id))
      .limit(1);

    res.json({ user: updated });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Unable to update profile.' });
  }
});

// ---------- Resident (User) Endpoints ----------

app.get('/api/user/dashboard', requireAuth, async (req: AuthRequest, res) => {
  try {
    const data = await getReportsForUser(req.currentUser!.id);
    res.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load dashboard.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/reports', requireAuth, async (req: AuthRequest, res) => {
  try {
    const title = String(req.body?.title ?? '').trim();
    const description = String(req.body?.description ?? '').trim();
    const categoryId = Number(req.body?.categoryId);
    const location = String(req.body?.location ?? '').trim();
    const district = String(req.body?.district ?? '').trim();

    if (title.length < 5 || title.length > 180) {
      res.status(400).json({ error: 'Issue title must be between 5 and 180 characters.' });
      return;
    }
    if (description.length < 15 || description.length > 3000) {
      res.status(400).json({ error: 'Please provide a clear description (at least 15 characters).' });
      return;
    }
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      res.status(400).json({ error: 'Please select a valid issue category.' });
      return;
    }
    if (location.length < 4 || location.length > 255) {
      res.status(400).json({ error: 'Please specify the street address or landmark.' });
      return;
    }
    if (district.length < 2 || district.length > 100) {
      res.status(400).json({ error: 'Please select or enter a district.' });
      return;
    }

    const [cat] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, categoryId))
      .limit(1);

    if (!cat) {
      res.status(400).json({ error: 'Selected category does not exist.' });
      return;
    }

    let validatedImage = null;
    try {
      validatedImage = validateImageUpload(req.body?.photoData, req.body?.photoName);
    } catch (imgErr) {
      res.status(400).json({
        error: imgErr instanceof Error ? imgErr.message : 'Invalid uploaded image.',
      });
      return;
    }

    const created = await createReport({
      userId: req.currentUser!.id,
      userName: req.currentUser!.fullName,
      categoryId,
      title,
      description,
      location,
      district,
      photoData: validatedImage?.dataUrl ?? null,
      photoMime: validatedImage?.mime ?? null,
      photoName: validatedImage?.safeName ?? null,
    });

    res.status(201).json({
      message: 'Your issue report has been submitted.',
      report: {
        id: created.id,
        referenceNo: created.referenceNo,
        title: created.title,
        status: created.status,
        createdAt: created.createdAt,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to submit report.';
    res.status(500).json({ error: message });
  }
});

app.get('/api/reports/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const reportId = Number(req.params.id);
    if (!Number.isInteger(reportId) || reportId <= 0) {
      res.status(400).json({ error: 'Invalid report ID.' });
      return;
    }

    const detail = await getReportDetailById(reportId);
    if (!detail) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }

    const user = req.currentUser!;
    const isOwner = detail.userId === user.id;
    const isAdmin = user.role === 'admin';
    const isAssignedOfficer =
      user.role === 'officer' && (await isOfficerAssignedToReport(user.id, reportId));

    if (!isOwner && !isAdmin && !isAssignedOfficer) {
      res.status(403).json({ error: 'You are not authorized to view this private report detail.' });
      return;
    }

    res.json({ report: detail });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to fetch report details.';
    res.status(500).json({ error: message });
  }
});

app.get('/api/user/notifications', requireAuth, async (req: AuthRequest, res) => {
  try {
    const data = await getUserReplyNotifications(req.currentUser!.id);
    res.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load notifications.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/reports/:id/replies', requireAuth, async (req: AuthRequest, res) => {
  try {
    const reportId = Number(req.params.id);
    const message = String(req.body?.message ?? '').trim();

    if (!Number.isInteger(reportId) || reportId <= 0) {
      res.status(400).json({ error: 'Invalid report ID.' });
      return;
    }
    if (message.length < 2 || message.length > 2000) {
      res.status(400).json({ error: 'Reply must be between 2 and 2000 characters.' });
      return;
    }

    const detail = await getReportDetailById(reportId);
    if (!detail) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }

    const user = req.currentUser!;
    const isOwner = detail.userId === user.id;
    const isAdmin = user.role === 'admin';
    const isAssignedOfficer =
      user.role === 'officer' && (await isOfficerAssignedToReport(user.id, reportId));

    if (!isOwner && !isAdmin && !isAssignedOfficer) {
      res.status(403).json({ error: 'You are not authorized to reply to this report.' });
      return;
    }

    const senderRole: 'user' | 'officer' | 'admin' = isAdmin
      ? 'admin'
      : isAssignedOfficer
        ? 'officer'
        : 'user';

    const reply = await createReportReply({
      reportId,
      senderId: user.id,
      senderName: user.fullName,
      senderRole,
      message,
    });

    res.status(201).json({ message: 'Reply sent.', reply });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to send reply.';
    res.status(500).json({ error: message });
  }
});

app.patch('/api/reports/:id/replies/read', requireAuth, async (req: AuthRequest, res) => {
  try {
    const reportId = Number(req.params.id);
    if (!Number.isInteger(reportId) || reportId <= 0) {
      res.status(400).json({ error: 'Invalid report ID.' });
      return;
    }

    const detail = await getReportDetailById(reportId);
    if (!detail) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }
    if (detail.userId !== req.currentUser!.id) {
      res.status(403).json({ error: 'Only the report owner can mark replies as read.' });
      return;
    }

    await markReportRepliesRead(reportId);
    res.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to mark replies as read.';
    res.status(500).json({ error: message });
  }
});

// ---------- Officer Endpoints ----------

app.get('/api/officer/reports', requireAuth, requireRole('officer', 'admin'), async (req: AuthRequest, res) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const categoryId = req.query.categoryId ? Number(req.query.categoryId) : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;

    const list = await getFilteredReports({
      officerId: req.currentUser!.role === 'officer' ? req.currentUser!.id : undefined,
      status,
      categoryId,
      search,
    });
    res.json({ reports: list });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load assigned reports.';
    res.status(500).json({ error: message });
  }
});

app.patch('/api/officer/reports/:id', requireAuth, requireRole('officer', 'admin'), async (req: AuthRequest, res) => {
  try {
    const reportId = Number(req.params.id);
    if (!Number.isInteger(reportId) || reportId <= 0) {
      res.status(400).json({ error: 'Invalid report ID.' });
      return;
    }

    if (req.currentUser!.role === 'officer') {
      const allowed = await isOfficerAssignedToReport(req.currentUser!.id, reportId);
      if (!allowed) {
        res.status(403).json({ error: 'Officers may only update reports assigned directly to them.' });
        return;
      }
    }

    const status = String(req.body?.status ?? '').trim() as ReportStatus;
    const remarks = String(req.body?.remarks ?? '').trim();

    if (!VALID_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }
    if (remarks.length > 2000) {
      res.status(400).json({ error: 'Remarks must be under 2000 characters.' });
      return;
    }

    const updated = await updateReportStatusAndRemarks({
      reportId,
      changedBy: req.currentUser!.id,
      changedByName: req.currentUser!.fullName,
      status,
      remarks,
    });

    if (!updated) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }

    res.json({ message: 'Report status updated.', report: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to update report.';
    res.status(500).json({ error: message });
  }
});

// ---------- Admin Endpoints ----------

app.get('/api/admin/overview', requireAuth, requireRole('admin'), async (_req, res) => {
  try {
    const [stats, breakdown, allUsers, allCategories, messages] = await Promise.all([
      getPublicStats(),
      getCategoryBreakdown(),
      getAllUsersSafe(),
      getActiveCategories(true),
      getContactMessagesList(),
    ]);

    const officers = allUsers.filter((u) => u.role === 'officer' || u.role === 'admin');
    res.json({ stats, breakdown, users: allUsers, officers, categories: allCategories, messages });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load admin overview.';
    res.status(500).json({ error: message });
  }
});

app.get('/api/admin/reports', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const list = await getFilteredReports({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      categoryId: req.query.categoryId ? Number(req.query.categoryId) : undefined,
      dateFrom: typeof req.query.dateFrom === 'string' ? req.query.dateFrom : undefined,
      dateTo: typeof req.query.dateTo === 'string' ? req.query.dateTo : undefined,
    });
    res.json({ reports: list });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to fetch reports.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/admin/reports/:id/assign', requireAuth, requireRole('admin'), async (req: AuthRequest, res) => {
  try {
    const reportId = Number(req.params.id);
    const officerId = Number(req.body?.officerId);
    const notes = String(req.body?.notes ?? '').trim();

    if (!Number.isInteger(reportId) || reportId <= 0 || !Number.isInteger(officerId) || officerId <= 0) {
      res.status(400).json({ error: 'Valid report and officer are required.' });
      return;
    }

    const result = await assignReportToOfficer({
      reportId,
      officerId,
      assignedBy: req.currentUser!.id,
      assignedByName: req.currentUser!.fullName,
      notes: notes.slice(0, 1000),
    });

    if ('error' in result) {
      res.status(400).json({ error: result.error });
      return;
    }

    res.json({ message: 'Report assigned successfully.', officer: result.officer });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to assign report.';
    res.status(500).json({ error: message });
  }
});

app.patch('/api/admin/reports/:id/status', requireAuth, requireRole('admin'), async (req: AuthRequest, res) => {
  try {
    const reportId = Number(req.params.id);
    const status = String(req.body?.status ?? '').trim() as ReportStatus;
    const remarks = String(req.body?.remarks ?? '').trim();

    if (!Number.isInteger(reportId) || reportId <= 0 || !VALID_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Valid report ID and status are required.' });
      return;
    }

    const updated = await updateReportStatusAndRemarks({
      reportId,
      changedBy: req.currentUser!.id,
      changedByName: req.currentUser!.fullName,
      status,
      remarks: remarks.slice(0, 2000),
    });

    if (!updated) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }

    res.json({ message: 'Report status updated.', report: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to update report status.';
    res.status(500).json({ error: message });
  }
});

app.patch('/api/admin/users/:id/role', requireAuth, requireRole('admin'), async (req: AuthRequest, res) => {
  try {
    const userId = Number(req.params.id);
    const role = String(req.body?.role ?? '').trim() as UserRole;
    const department = String(req.body?.department ?? '').trim().slice(0, 120);

    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(400).json({ error: 'Invalid user ID.' });
      return;
    }
    if (!['user', 'officer', 'admin'].includes(role)) {
      res.status(400).json({ error: 'Invalid role specified.' });
      return;
    }
    if (userId === req.currentUser!.id && role !== 'admin') {
      res.status(400).json({ error: 'You cannot remove your own administrator role.' });
      return;
    }

    await db
      .update(users)
      .set({ role, department })
      .where(eq(users.id, userId));

    const [updated] = await db
      .select({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        phone: users.phone,
        address: users.address,
        role: users.role,
        department: users.department,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!updated) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    res.json({ message: 'User account updated.', user: updated });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ error: 'Unable to update user account.' });
  }
});

app.post('/api/admin/users', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const fullName = String(req.body?.fullName ?? '').trim();
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const phone = String(req.body?.phone ?? '').trim().slice(0, 40);
    const department = String(req.body?.department ?? '').trim().slice(0, 120);
    const role = String(req.body?.role ?? 'officer').trim() as UserRole;
    const password = String(req.body?.password ?? '');

    if (fullName.length < 2 || !isValidEmail(email) || password.length < 8) {
      res.status(400).json({ error: 'Full name, valid email, and password (8+ chars) are required.' });
      return;
    }
    if (!['user', 'officer', 'admin'].includes(role)) {
      res.status(400).json({ error: 'Invalid role.' });
      return;
    }

    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const [insertResult] = await db.insert(users).values({
      fullName,
      email,
      phone,
      department,
      role,
      passwordHash: hashPassword(password),
    });

    const [created] = await db
      .select({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        phone: users.phone,
        address: users.address,
        role: users.role,
        department: users.department,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, Number(insertResult.insertId)))
      .limit(1);

    res.status(201).json({ message: 'Account created.', user: created });
  } catch (error) {
    console.error('Admin create user error:', error);
    res.status(500).json({ error: 'Unable to create account.' });
  }
});

app.post('/api/admin/categories', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const name = String(req.body?.name ?? '').trim();
    const description = String(req.body?.description ?? '').trim();
    const icon = String(req.body?.icon ?? 'clipboard-list').trim().slice(0, 40);

    if (name.length < 3 || name.length > 100) {
      res.status(400).json({ error: 'Category name must be between 3 and 100 characters.' });
      return;
    }

    const slug = normalizeSlug(name);
    const [insertResult] = await db.insert(categories).values({
      name,
      slug,
      description: description.slice(0, 400),
      icon,
      isActive: true,
    });

    const [created] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, Number(insertResult.insertId)))
      .limit(1);

    res.status(201).json({ message: 'Category added.', category: created });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(409).json({ error: 'A category with that name already exists.' });
  }
});

app.patch('/api/admin/categories/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : undefined;
    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim() : undefined;
    const isActive = typeof req.body?.isActive === 'boolean' ? req.body.isActive : undefined;

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid category ID.' });
      return;
    }

    const [existing] = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
    if (!existing) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }

    await db
      .update(categories)
      .set({
        name: name && name.length >= 3 ? name.slice(0, 100) : existing.name,
        description: description !== undefined ? description.slice(0, 400) : existing.description,
        isActive: isActive !== undefined ? isActive : existing.isActive,
      })
      .where(eq(categories.id, id));

    const [updated] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, id))
      .limit(1);

    res.json({ message: 'Category updated.', category: updated });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Unable to update category.' });
  }
});

app.patch('/api/admin/messages/:id/read', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid message ID.' });
      return;
    }

    await db
      .update(contactMessages)
      .set({ isRead: true })
      .where(eq(contactMessages.id, id));

    const [updated] = await db
      .select()
      .from(contactMessages)
      .where(eq(contactMessages.id, id))
      .limit(1);

    if (!updated) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    res.json({ message: 'Marked as read.', item: updated });
  } catch (error) {
    console.error('Mark message read error:', error);
    res.status(500).json({ error: 'Unable to update message.' });
  }
});

// Unknown API routes return JSON 404
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// ---------- Vite Middleware (Dev) / Static Dist (Prod) ----------

async function startServer() {
  const isProd = process.env['NODE_ENV'] === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CivicTrack server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CivicTrack server:', err);
  process.exit(1);
});

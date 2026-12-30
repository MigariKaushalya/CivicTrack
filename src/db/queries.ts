import { and, asc, count, desc, eq, inArray, like, ne, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  categories,
  contactMessages,
  reportAssignments,
  reportReplies,
  reports,
  statusHistory,
  users,
} from './schema.ts';
import { generateReferenceNo } from '../lib/security.ts';

function wrapDbError(context: string, error: unknown): never {
  console.error(`[DB] ${context}:`, error);
  throw new Error('A database error occurred. Please try again later.', { cause: error });
}

export const VALID_STATUSES = ['Submitted', 'In Progress', 'Resolved', 'Rejected'] as const;
export type ReportStatus = (typeof VALID_STATUSES)[number];

export async function getPublicStats() {
  try {
    const rows = await db
      .select({
        status: reports.status,
        total: count(),
      })
      .from(reports)
      .groupBy(reports.status);

    let total = 0;
    let submitted = 0;
    let inProgress = 0;
    let resolved = 0;
    let rejected = 0;

    for (const row of rows) {
      const n = Number(row.total);
      total += n;
      if (row.status === 'Submitted') submitted = n;
      else if (row.status === 'In Progress') inProgress = n;
      else if (row.status === 'Resolved') resolved = n;
      else if (row.status === 'Rejected') rejected = n;
    }

    const [userCountRow] = await db.select({ total: count() }).from(users);
    const totalUsers = Number(userCountRow?.total ?? 0);

    return {
      total,
      submitted,
      inProgress,
      resolved,
      rejected,
      pending: submitted + inProgress,
      totalUsers,
    };
  } catch (error) {
    wrapDbError('getPublicStats', error);
  }
}

export async function getActiveCategories(includeInactive = false) {
  try {
    const query = db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        description: categories.description,
        icon: categories.icon,
        isActive: categories.isActive,
        createdAt: categories.createdAt,
      })
      .from(categories);

    if (!includeInactive) {
      return await query.where(eq(categories.isActive, true)).orderBy(categories.id);
    }
    return await query.orderBy(categories.id);
  } catch (error) {
    wrapDbError('getActiveCategories', error);
  }
}

export async function getCategoryBreakdown() {
  try {
    const rows = await db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        description: categories.description,
        icon: categories.icon,
        reportCount: count(reports.id),
      })
      .from(categories)
      .leftJoin(reports, eq(reports.categoryId, categories.id))
      .where(eq(categories.isActive, true))
      .groupBy(categories.id)
      .orderBy(categories.id);

    return rows.map((r) => ({ ...r, reportCount: Number(r.reportCount) }));
  } catch (error) {
    wrapDbError('getCategoryBreakdown', error);
  }
}

export async function getLatestPublicReports(limit = 6) {
  try {
    const rows = await db
      .select({
        id: reports.id,
        referenceNo: reports.referenceNo,
        title: reports.title,
        description: reports.description,
        location: reports.location,
        district: reports.district,
        status: reports.status,
        hasPhoto: sql<boolean>`${reports.photoData} IS NOT NULL`,
        categoryId: reports.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        officerRemarks: reports.officerRemarks,
        createdAt: reports.createdAt,
        updatedAt: reports.updatedAt,
      })
      .from(reports)
      .innerJoin(categories, eq(reports.categoryId, categories.id))
      .where(eq(reports.isPublicShowcase, true))
      .orderBy(desc(reports.createdAt))
      .limit(limit);
    return rows.map((r) => ({ ...r, hasPhoto: Boolean(r.hasPhoto) }));
  } catch (error) {
    wrapDbError('getLatestPublicReports', error);
  }
}

export async function trackReportByReference(referenceNo: string) {
  try {
    const cleaned = referenceNo.trim().toUpperCase();
    const [report] = await db
      .select({
        id: reports.id,
        referenceNo: reports.referenceNo,
        title: reports.title,
        description: reports.description,
        location: reports.location,
        district: reports.district,
        status: reports.status,
        photoData: reports.photoData,
        officerRemarks: reports.officerRemarks,
        categoryId: reports.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        createdAt: reports.createdAt,
        updatedAt: reports.updatedAt,
      })
      .from(reports)
      .innerJoin(categories, eq(reports.categoryId, categories.id))
      .where(eq(reports.referenceNo, cleaned))
      .limit(1);

    if (!report) return null;

    const history = await db
      .select({
        id: statusHistory.id,
        status: statusHistory.status,
        remarks: statusHistory.remarks,
        changedByName: statusHistory.changedByName,
        createdAt: statusHistory.createdAt,
      })
      .from(statusHistory)
      .where(eq(statusHistory.reportId, report.id))
      .orderBy(desc(statusHistory.createdAt));

    const [assignment] = await db
      .select({
        officerName: users.fullName,
        department: users.department,
        assignedAt: reportAssignments.assignedAt,
      })
      .from(reportAssignments)
      .innerJoin(users, eq(reportAssignments.officerId, users.id))
      .where(and(eq(reportAssignments.reportId, report.id), eq(reportAssignments.isActive, true)))
      .orderBy(desc(reportAssignments.assignedAt))
      .limit(1);

    const replies = await db
      .select({
        id: reportReplies.id,
        senderName: reportReplies.senderName,
        senderRole: reportReplies.senderRole,
        message: reportReplies.message,
        createdAt: reportReplies.createdAt,
      })
      .from(reportReplies)
      .where(eq(reportReplies.reportId, report.id))
      .orderBy(asc(reportReplies.createdAt));

    return {
      ...report,
      history,
      replies,
      assignedOfficer: assignment ?? null,
    };
  } catch (error) {
    wrapDbError('trackReportByReference', error);
  }
}

export async function createReport(input: {
  userId: number;
  userName: string;
  categoryId: number;
  title: string;
  description: string;
  location: string;
  district: string;
  photoData?: string | null;
  photoMime?: string | null;
  photoName?: string | null;
}) {
  try {
    let referenceNo = generateReferenceNo();
    for (let attempt = 0; attempt < 5; attempt++) {
      const existing = await db
        .select({ id: reports.id })
        .from(reports)
        .where(eq(reports.referenceNo, referenceNo))
        .limit(1);
      if (existing.length === 0) break;
      referenceNo = generateReferenceNo();
    }

    const [insertResult] = await db.insert(reports).values({
      referenceNo,
      userId: input.userId,
      categoryId: input.categoryId,
      title: input.title,
      description: input.description,
      location: input.location,
      district: input.district,
      status: 'Submitted',
      photoData: input.photoData ?? null,
      photoMime: input.photoMime ?? null,
      photoName: input.photoName ?? null,
      officerRemarks: '',
      isPublicShowcase: true,
    });

    const [created] = await db
      .select()
      .from(reports)
      .where(eq(reports.id, Number(insertResult.insertId)))
      .limit(1);

    await db.insert(statusHistory).values({
      reportId: created.id,
      changedBy: input.userId,
      changedByName: input.userName,
      status: 'Submitted',
      remarks: 'Issue submitted by resident and assigned tracking reference number.',
    });

    return created;
  } catch (error) {
    wrapDbError('createReport', error);
  }
}

export async function getReportsForUser(userId: number) {
  try {
    const rows = await db
      .select({
        id: reports.id,
        referenceNo: reports.referenceNo,
        title: reports.title,
        description: reports.description,
        location: reports.location,
        district: reports.district,
        status: reports.status,
        officerRemarks: reports.officerRemarks,
        hasPhoto: sql<boolean>`${reports.photoData} IS NOT NULL`,
        categoryId: reports.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        createdAt: reports.createdAt,
        updatedAt: reports.updatedAt,
      })
      .from(reports)
      .innerJoin(categories, eq(reports.categoryId, categories.id))
      .where(eq(reports.userId, userId))
      .orderBy(desc(reports.createdAt));

    const reportIds = rows.map((r) => r.id);
    const replyMap = new Map<
      number,
      { count: number; unread: number; latestMessage: string; latestSender: string; latestAt: Date }
    >();

    if (reportIds.length > 0) {
      const replyRows = await db
        .select({
          reportId: reportReplies.reportId,
          senderId: reportReplies.senderId,
          senderName: reportReplies.senderName,
          senderRole: reportReplies.senderRole,
          message: reportReplies.message,
          isReadByOwner: reportReplies.isReadByOwner,
          createdAt: reportReplies.createdAt,
        })
        .from(reportReplies)
        .where(inArray(reportReplies.reportId, reportIds))
        .orderBy(desc(reportReplies.createdAt));

      for (const rr of replyRows) {
        const existing = replyMap.get(rr.reportId);
        const isUnreadOfficial =
          rr.senderRole !== 'user' && rr.senderId !== userId && !rr.isReadByOwner;
        if (!existing) {
          replyMap.set(rr.reportId, {
            count: 1,
            unread: isUnreadOfficial ? 1 : 0,
            latestMessage: rr.message,
            latestSender: rr.senderName,
            latestAt: rr.createdAt,
          });
        } else {
          existing.count += 1;
          if (isUnreadOfficial) existing.unread += 1;
        }
      }
    }

    const enriched = rows.map((r) => {
      const meta = replyMap.get(r.id);
      return {
        ...r,
        hasPhoto: Boolean(r.hasPhoto),
        replyCount: meta?.count ?? 0,
        unreadReplyCount: meta?.unread ?? 0,
        latestReplyMessage: meta?.latestMessage ?? null,
        latestReplySender: meta?.latestSender ?? null,
        latestReplyAt: meta?.latestAt ?? null,
      };
    });

    const stats = {
      total: rows.length,
      submitted: rows.filter((r) => r.status === 'Submitted').length,
      inProgress: rows.filter((r) => r.status === 'In Progress').length,
      resolved: rows.filter((r) => r.status === 'Resolved').length,
      rejected: rows.filter((r) => r.status === 'Rejected').length,
      pending: rows.filter((r) => r.status === 'Submitted' || r.status === 'In Progress').length,
      unreadReplies: enriched.reduce((sum, r) => sum + r.unreadReplyCount, 0),
    };

    return { reports: enriched, stats };
  } catch (error) {
    wrapDbError('getReportsForUser', error);
  }
}

export async function getFilteredReports(filters: {
  search?: string;
  status?: string;
  categoryId?: number;
  dateFrom?: string;
  dateTo?: string;
  officerId?: number;
}) {
  try {
    const conditions = [];

    if (filters.status && VALID_STATUSES.includes(filters.status as ReportStatus)) {
      conditions.push(eq(reports.status, filters.status));
    }
    if (filters.categoryId && Number.isFinite(filters.categoryId)) {
      conditions.push(eq(reports.categoryId, filters.categoryId));
    }
    if (filters.search && filters.search.trim()) {
      const pattern = `%${filters.search.trim()}%`;
      conditions.push(
        or(
          like(reports.referenceNo, pattern),
          like(reports.title, pattern),
          like(reports.location, pattern),
          like(reports.district, pattern),
        ),
      );
    }
    if (filters.dateFrom && /^\d{4}-\d{2}-\d{2}$/.test(filters.dateFrom)) {
      conditions.push(sql`DATE(${reports.createdAt}) >= ${filters.dateFrom}`);
    }
    if (filters.dateTo && /^\d{4}-\d{2}-\d{2}$/.test(filters.dateTo)) {
      conditions.push(sql`DATE(${reports.createdAt}) <= ${filters.dateTo}`);
    }

    if (filters.officerId) {
      const assigned = await db
        .select({ reportId: reportAssignments.reportId })
        .from(reportAssignments)
        .where(
          and(
            eq(reportAssignments.officerId, filters.officerId),
            eq(reportAssignments.isActive, true),
          ),
        );
      const ids = assigned.map((a) => a.reportId);
      if (ids.length === 0) return [];
      conditions.push(inArray(reports.id, ids));
    }

    const rows = await db
      .select({
        id: reports.id,
        referenceNo: reports.referenceNo,
        userId: reports.userId,
        reporterName: users.fullName,
        reporterEmail: users.email,
        categoryId: reports.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        title: reports.title,
        description: reports.description,
        location: reports.location,
        district: reports.district,
        status: reports.status,
        officerRemarks: reports.officerRemarks,
        hasPhoto: sql<boolean>`${reports.photoData} IS NOT NULL`,
        createdAt: reports.createdAt,
        updatedAt: reports.updatedAt,
      })
      .from(reports)
      .innerJoin(categories, eq(reports.categoryId, categories.id))
      .leftJoin(users, eq(reports.userId, users.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(reports.createdAt));

    if (rows.length === 0) return [];

    const reportIds = rows.map((r) => r.id);
    const activeAssignments = await db
      .select({
        reportId: reportAssignments.reportId,
        officerId: reportAssignments.officerId,
        officerName: users.fullName,
        officerDepartment: users.department,
        assignedAt: reportAssignments.assignedAt,
        notes: reportAssignments.notes,
      })
      .from(reportAssignments)
      .innerJoin(users, eq(reportAssignments.officerId, users.id))
      .where(
        and(inArray(reportAssignments.reportId, reportIds), eq(reportAssignments.isActive, true)),
      )
      .orderBy(desc(reportAssignments.assignedAt));

    const assignmentMap = new Map<number, (typeof activeAssignments)[number]>();
    for (const a of activeAssignments) {
      if (!assignmentMap.has(a.reportId)) assignmentMap.set(a.reportId, a);
    }

    return rows.map((r) => {
      const a = assignmentMap.get(r.id);
      return {
        ...r,
        hasPhoto: Boolean(r.hasPhoto),
        assignedOfficerId: a?.officerId ?? null,
        assignedOfficerName: a?.officerName ?? null,
        assignedOfficerDepartment: a?.officerDepartment ?? null,
        assignmentNotes: a?.notes ?? '',
      };
    });
  } catch (error) {
    wrapDbError('getFilteredReports', error);
  }
}

export async function getReportDetailById(reportId: number) {
  try {
    const [report] = await db
      .select({
        id: reports.id,
        referenceNo: reports.referenceNo,
        userId: reports.userId,
        reporterName: users.fullName,
        reporterEmail: users.email,
        reporterPhone: users.phone,
        categoryId: reports.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        title: reports.title,
        description: reports.description,
        location: reports.location,
        district: reports.district,
        status: reports.status,
        photoData: reports.photoData,
        photoName: reports.photoName,
        officerRemarks: reports.officerRemarks,
        createdAt: reports.createdAt,
        updatedAt: reports.updatedAt,
      })
      .from(reports)
      .innerJoin(categories, eq(reports.categoryId, categories.id))
      .leftJoin(users, eq(reports.userId, users.id))
      .where(eq(reports.id, reportId))
      .limit(1);

    if (!report) return null;

    const history = await db
      .select({
        id: statusHistory.id,
        status: statusHistory.status,
        remarks: statusHistory.remarks,
        changedByName: statusHistory.changedByName,
        createdAt: statusHistory.createdAt,
      })
      .from(statusHistory)
      .where(eq(statusHistory.reportId, reportId))
      .orderBy(desc(statusHistory.createdAt));

    const [activeAssignment] = await db
      .select({
        officerId: reportAssignments.officerId,
        officerName: users.fullName,
        department: users.department,
        notes: reportAssignments.notes,
        assignedAt: reportAssignments.assignedAt,
      })
      .from(reportAssignments)
      .innerJoin(users, eq(reportAssignments.officerId, users.id))
      .where(and(eq(reportAssignments.reportId, reportId), eq(reportAssignments.isActive, true)))
      .orderBy(desc(reportAssignments.assignedAt))
      .limit(1);

    const replies = await db
      .select({
        id: reportReplies.id,
        senderName: reportReplies.senderName,
        senderRole: reportReplies.senderRole,
        message: reportReplies.message,
        isReadByOwner: reportReplies.isReadByOwner,
        createdAt: reportReplies.createdAt,
      })
      .from(reportReplies)
      .where(eq(reportReplies.reportId, reportId))
      .orderBy(asc(reportReplies.createdAt));

    return {
      ...report,
      history,
      replies,
      activeAssignment: activeAssignment ?? null,
    };
  } catch (error) {
    wrapDbError('getReportDetailById', error);
  }
}

export async function isOfficerAssignedToReport(officerId: number, reportId: number): Promise<boolean> {
  try {
    const [row] = await db
      .select({ id: reportAssignments.id })
      .from(reportAssignments)
      .where(
        and(
          eq(reportAssignments.reportId, reportId),
          eq(reportAssignments.officerId, officerId),
          eq(reportAssignments.isActive, true),
        ),
      )
      .limit(1);
    return Boolean(row);
  } catch (error) {
    wrapDbError('isOfficerAssignedToReport', error);
  }
}

export async function assignReportToOfficer(input: {
  reportId: number;
  officerId: number;
  assignedBy: number;
  assignedByName: string;
  notes: string;
}) {
  try {
    const [officer] = await db
      .select({ id: users.id, fullName: users.fullName, role: users.role, department: users.department })
      .from(users)
      .where(eq(users.id, input.officerId))
      .limit(1);

    if (!officer || (officer.role !== 'officer' && officer.role !== 'admin')) {
      return { error: 'Selected user is not an authorized officer.' };
    }

    const [report] = await db
      .select({ id: reports.id, status: reports.status })
      .from(reports)
      .where(eq(reports.id, input.reportId))
      .limit(1);

    if (!report) {
      return { error: 'Report not found.' };
    }

    await db
      .update(reportAssignments)
      .set({ isActive: false })
      .where(and(eq(reportAssignments.reportId, input.reportId), eq(reportAssignments.isActive, true)));

    await db.insert(reportAssignments).values({
      reportId: input.reportId,
      officerId: input.officerId,
      assignedBy: input.assignedBy,
      notes: input.notes.trim(),
      isActive: true,
    });

    const nextStatus = report.status === 'Submitted' ? 'In Progress' : report.status;
    await db
      .update(reports)
      .set({ status: nextStatus, updatedAt: new Date() })
      .where(eq(reports.id, input.reportId));

    await db.insert(statusHistory).values({
      reportId: input.reportId,
      changedBy: input.assignedBy,
      changedByName: input.assignedByName,
      status: nextStatus,
      remarks:
        input.notes.trim() ||
        `Assigned to ${officer.fullName}${officer.department ? ` (${officer.department})` : ''}.`,
    });

    return { ok: true, officer };
  } catch (error) {
    wrapDbError('assignReportToOfficer', error);
  }
}

export async function updateReportStatusAndRemarks(input: {
  reportId: number;
  changedBy: number;
  changedByName: string;
  status: ReportStatus;
  remarks: string;
}) {
  try {
    await db
      .update(reports)
      .set({
        status: input.status,
        officerRemarks: input.remarks.trim(),
        updatedAt: new Date(),
      })
      .where(eq(reports.id, input.reportId));

    const [updated] = await db
      .select()
      .from(reports)
      .where(eq(reports.id, input.reportId))
      .limit(1);

    if (!updated) return null;

    await db.insert(statusHistory).values({
      reportId: input.reportId,
      changedBy: input.changedBy,
      changedByName: input.changedByName,
      status: input.status,
      remarks: input.remarks.trim() || `Status updated to ${input.status}.`,
    });

    return updated;
  } catch (error) {
    wrapDbError('updateReportStatusAndRemarks', error);
  }
}

export async function getAllUsersSafe() {
  try {
    return await db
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
      .orderBy(desc(users.createdAt));
  } catch (error) {
    wrapDbError('getAllUsersSafe', error);
  }
}

export async function getContactMessagesList() {
  try {
    return await db
      .select({
        id: contactMessages.id,
        fullName: contactMessages.fullName,
        email: contactMessages.email,
        subject: contactMessages.subject,
        message: contactMessages.message,
        isRead: contactMessages.isRead,
        createdAt: contactMessages.createdAt,
      })
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt));
  } catch (error) {
    wrapDbError('getContactMessagesList', error);
  }
}

export async function createReportReply(input: {
  reportId: number;
  senderId: number;
  senderName: string;
  senderRole: 'user' | 'officer' | 'admin';
  message: string;
}) {
  try {
    const isResident = input.senderRole === 'user';
    const [currentReport] = await db
      .select({ status: reports.status, userId: reports.userId })
      .from(reports)
      .where(eq(reports.id, input.reportId))
      .limit(1);

    const isOwnerSelfReply =
      currentReport?.userId != null && currentReport.userId === input.senderId;

    const [insertResult] = await db.insert(reportReplies).values({
      reportId: input.reportId,
      senderId: input.senderId,
      senderName: input.senderName,
      senderRole: input.senderRole,
      message: input.message.trim(),
      isReadByOwner: isResident || isOwnerSelfReply,
    });

    const [created] = await db
      .select({
        id: reportReplies.id,
        reportId: reportReplies.reportId,
        senderName: reportReplies.senderName,
        senderRole: reportReplies.senderRole,
        message: reportReplies.message,
        isReadByOwner: reportReplies.isReadByOwner,
        createdAt: reportReplies.createdAt,
      })
      .from(reportReplies)
      .where(eq(reportReplies.id, Number(insertResult.insertId)))
      .limit(1);

    if (!isResident) {
      await db
        .update(reports)
        .set({
          officerRemarks: input.message.trim(),
          updatedAt: new Date(),
        })
        .where(eq(reports.id, input.reportId));

      await db.insert(statusHistory).values({
        reportId: input.reportId,
        changedBy: input.senderId,
        changedByName: input.senderName,
        status: currentReport?.status ?? 'In Progress',
        remarks: `Reply sent: ${input.message.trim()}`,
      });
    } else {
      await db
        .update(reports)
        .set({ updatedAt: new Date() })
        .where(eq(reports.id, input.reportId));
    }

    return created;
  } catch (error) {
    wrapDbError('createReportReply', error);
  }
}

export async function markReportRepliesRead(reportId: number) {
  try {
    await db
      .update(reportReplies)
      .set({ isReadByOwner: true })
      .where(
        and(eq(reportReplies.reportId, reportId), eq(reportReplies.isReadByOwner, false)),
      );
    return { ok: true };
  } catch (error) {
    wrapDbError('markReportRepliesRead', error);
  }
}

export async function getUserReplyNotifications(userId: number) {
  try {
    const rows = await db
      .select({
        id: reportReplies.id,
        reportId: reportReplies.reportId,
        referenceNo: reports.referenceNo,
        reportTitle: reports.title,
        senderName: reportReplies.senderName,
        senderRole: reportReplies.senderRole,
        message: reportReplies.message,
        isReadByOwner: reportReplies.isReadByOwner,
        createdAt: reportReplies.createdAt,
      })
      .from(reportReplies)
      .innerJoin(reports, eq(reportReplies.reportId, reports.id))
      .where(
        and(
          eq(reports.userId, userId),
          sql`${reportReplies.senderRole} <> 'user'`,
          ne(reportReplies.senderId, userId),
        ),
      )
      .orderBy(desc(reportReplies.createdAt))
      .limit(15);

    const unreadCount = rows.filter((r) => !r.isReadByOwner).length;
    return { unreadCount, items: rows };
  } catch (error) {
    wrapDbError('getUserReplyNotifications', error);
  }
}


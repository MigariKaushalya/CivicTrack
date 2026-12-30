import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  int,
  longtext,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/mysql-core';

export const users = mysqlTable('users', {
  id: int('id').autoincrement().primaryKey(),
  uid: varchar('uid', { length: 128 }).unique(),
  fullName: varchar('full_name', { length: 120 }).notNull(),
  email: varchar('email', { length: 160 }).notNull().unique(),
  phone: varchar('phone', { length: 40 }).notNull().default(''),
  address: varchar('address', { length: 255 }).notNull().default(''),
  passwordHash: varchar('password_hash', { length: 255 }),
  role: varchar('role', { length: 20 }).notNull().default('user'), // 'user' | 'officer' | 'admin'
  department: varchar('department', { length: 120 }).notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const categories = mysqlTable('categories', {
  id: int('id').autoincrement().primaryKey(),
  name: varchar('name', { length: 100 }).notNull().unique(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  description: varchar('description', { length: 500 }).notNull().default(''),
  icon: varchar('icon', { length: 50 }).notNull().default('alert-circle'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const reports = mysqlTable(
  'reports',
  {
    id: int('id').autoincrement().primaryKey(),
    referenceNo: varchar('reference_no', { length: 40 }).notNull().unique(),
    userId: int('user_id').references(() => users.id, { onDelete: 'set null' }),
    categoryId: int('category_id')
      .references(() => categories.id, { onDelete: 'restrict' })
      .notNull(),
    title: varchar('title', { length: 180 }).notNull(),
    description: text('description').notNull(),
    location: varchar('location', { length: 255 }).notNull(),
    district: varchar('district', { length: 100 }).notNull(),
    status: varchar('status', { length: 30 }).notNull().default('Submitted'), // 'Submitted' | 'In Progress' | 'Resolved' | 'Rejected'
    photoData: longtext('photo_data'),
    photoMime: varchar('photo_mime', { length: 50 }),
    photoName: varchar('photo_name', { length: 120 }),
    officerRemarks: text('officer_remarks').notNull(),
    isPublicShowcase: boolean('is_public_showcase').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (table) => [
    index('reports_status_idx').on(table.status),
    index('reports_category_idx').on(table.categoryId),
    index('reports_user_idx').on(table.userId),
  ],
);

export const reportAssignments = mysqlTable(
  'report_assignments',
  {
    id: int('id').autoincrement().primaryKey(),
    reportId: int('report_id')
      .references(() => reports.id, { onDelete: 'cascade' })
      .notNull(),
    officerId: int('officer_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    assignedBy: int('assigned_by').references(() => users.id, { onDelete: 'set null' }),
    notes: text('notes').notNull(),
    isActive: boolean('is_active').notNull().default(true),
    assignedAt: timestamp('assigned_at').defaultNow().notNull(),
  },
  (table) => [
    index('assignments_report_idx').on(table.reportId),
    index('assignments_officer_idx').on(table.officerId),
  ],
);

export const statusHistory = mysqlTable(
  'status_history',
  {
    id: int('id').autoincrement().primaryKey(),
    reportId: int('report_id')
      .references(() => reports.id, { onDelete: 'cascade' })
      .notNull(),
    changedBy: int('changed_by').references(() => users.id, { onDelete: 'set null' }),
    changedByName: varchar('changed_by_name', { length: 120 })
      .notNull()
      .default('CivicTrack System'),
    status: varchar('status', { length: 30 }).notNull(),
    remarks: text('remarks').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('status_history_report_idx').on(table.reportId)],
);

export const reportReplies = mysqlTable(
  'report_replies',
  {
    id: int('id').autoincrement().primaryKey(),
    reportId: int('report_id')
      .references(() => reports.id, { onDelete: 'cascade' })
      .notNull(),
    senderId: int('sender_id').references(() => users.id, { onDelete: 'set null' }),
    senderName: varchar('sender_name', { length: 120 }).notNull(),
    senderRole: varchar('sender_role', { length: 20 }).notNull().default('officer'), // 'user' | 'officer' | 'admin'
    message: text('message').notNull(),
    isReadByOwner: boolean('is_read_by_owner').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('report_replies_report_idx').on(table.reportId)],
);

export const contactMessages = mysqlTable('contact_messages', {
  id: int('id').autoincrement().primaryKey(),
  fullName: varchar('full_name', { length: 120 }).notNull(),
  email: varchar('email', { length: 160 }).notNull(),
  subject: varchar('subject', { length: 180 }).notNull(),
  message: text('message').notNull(),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  reports: many(reports),
  assignments: many(reportAssignments),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  reports: many(reports),
}));

export const reportsRelations = relations(reports, ({ one, many }) => ({
  reporter: one(users, {
    fields: [reports.userId],
    references: [users.id],
  }),
  category: one(categories, {
    fields: [reports.categoryId],
    references: [categories.id],
  }),
  assignments: many(reportAssignments),
  history: many(statusHistory),
  replies: many(reportReplies),
}));

export const reportRepliesRelations = relations(reportReplies, ({ one }) => ({
  report: one(reports, {
    fields: [reportReplies.reportId],
    references: [reports.id],
  }),
}));

export const reportAssignmentsRelations = relations(reportAssignments, ({ one }) => ({
  report: one(reports, {
    fields: [reportAssignments.reportId],
    references: [reports.id],
  }),
  officer: one(users, {
    fields: [reportAssignments.officerId],
    references: [users.id],
  }),
}));

export const statusHistoryRelations = relations(statusHistory, ({ one }) => ({
  report: one(reports, {
    fields: [statusHistory.reportId],
    references: [reports.id],
  }),
}));

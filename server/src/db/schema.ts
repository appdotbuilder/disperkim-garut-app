import { 
  serial, 
  text, 
  pgTable, 
  timestamp, 
  numeric, 
  integer, 
  boolean, 
  pgEnum,
  jsonb,
  varchar
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const userRoleEnum = pgEnum('user_role', ['admin', 'user', 'petugas']);
export const complaintStatusEnum = pgEnum('complaint_status', ['new', 'verified', 'in_progress', 'completed', 'rejected', 'cancelled']);
export const infrastructureTypeEnum = pgEnum('infrastructure_type', ['road', 'bridge', 'drainage', 'water', 'electricity', 'other']);
export const severityEnum = pgEnum('severity', ['low', 'medium', 'high', 'critical']);
export const newsStatusEnum = pgEnum('news_status', ['draft', 'published', 'scheduled', 'archived']);
export const announcementCategoryEnum = pgEnum('announcement_category', ['general', 'urgent', 'maintenance', 'event', 'policy']);
export const mediaTypeEnum = pgEnum('media_type', ['image', 'document', 'video', 'audio']);

// Roles table
export const rolesTable = pgTable('roles', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 50 }).notNull().unique(),
  description: text('description'),
  permissions: jsonb('permissions'), // JSON object for permissions
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Users table
export const usersTable = pgTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password_hash: varchar('password_hash', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  nik: varchar('nik', { length: 20 }),
  phone: varchar('phone', { length: 20 }),
  role_id: integer('role_id').notNull().references(() => rolesTable.id),
  is_active: boolean('is_active').default(true).notNull(),
  last_login: timestamp('last_login'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
  deleted_at: timestamp('deleted_at')
});

// Media table
export const mediaTable = pgTable('media', {
  id: serial('id').primaryKey(),
  filename: varchar('filename', { length: 255 }).notNull(),
  original_name: varchar('original_name', { length: 255 }).notNull(),
  mime_type: varchar('mime_type', { length: 100 }).notNull(),
  size: integer('size').notNull(), // File size in bytes
  path: text('path').notNull(),
  url: text('url'), // Full URL if hosted externally
  type: mediaTypeEnum('type').notNull(),
  entity_type: varchar('entity_type', { length: 50 }), // e.g., 'complaint', 'news', etc.
  entity_id: integer('entity_id'), // ID of the related entity
  uploaded_by: integer('uploaded_by').notNull().references(() => usersTable.id),
  created_at: timestamp('created_at').defaultNow().notNull()
});

// Complaints table
export const complaintsTable = pgTable('complaints', {
  id: serial('id').primaryKey(),
  ticket_number: varchar('ticket_number', { length: 20 }).notNull().unique(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  category: varchar('category', { length: 50 }).notNull(),
  status: complaintStatusEnum('status').default('new').notNull(),
  priority: severityEnum('priority').default('medium').notNull(),
  location: text('location'),
  coordinates: varchar('coordinates', { length: 100 }), // lat,lng format
  submitter_name: varchar('submitter_name', { length: 255 }).notNull(),
  submitter_email: varchar('submitter_email', { length: 255 }),
  submitter_phone: varchar('submitter_phone', { length: 20 }),
  assigned_to: integer('assigned_to').references(() => usersTable.id),
  due_date: timestamp('due_date'),
  resolution_notes: text('resolution_notes'),
  resolved_at: timestamp('resolved_at'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Complaint History table
export const complaintHistoryTable = pgTable('complaint_history', {
  id: serial('id').primaryKey(),
  complaint_id: integer('complaint_id').notNull().references(() => complaintsTable.id, { onDelete: 'cascade' }),
  status: complaintStatusEnum('status').notNull(),
  notes: text('notes'),
  changed_by: integer('changed_by').notNull().references(() => usersTable.id),
  created_at: timestamp('created_at').defaultNow().notNull()
});

// News table
export const newsTable = pgTable('news', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  subtitle: varchar('subtitle', { length: 255 }),
  content: text('content').notNull(),
  excerpt: text('excerpt'),
  featured_image: text('featured_image'),
  tags: jsonb('tags'), // Array of strings
  status: newsStatusEnum('status').default('draft').notNull(),
  published_at: timestamp('published_at'),
  author_id: integer('author_id').notNull().references(() => usersTable.id),
  views: integer('views').default(0).notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Announcements table
export const announcementsTable = pgTable('announcements', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  content: text('content').notNull(),
  category: announcementCategoryEnum('category').notNull(),
  link: text('link'),
  is_active: boolean('is_active').default(true).notNull(),
  published_at: timestamp('published_at'),
  expires_at: timestamp('expires_at'),
  created_by: integer('created_by').notNull().references(() => usersTable.id),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Housing Units table
export const housingUnitsTable = pgTable('housing_units', {
  id: serial('id').primaryKey(),
  unit_code: varchar('unit_code', { length: 50 }).notNull().unique(),
  address: text('address').notNull(),
  type: varchar('type', { length: 50 }).notNull(), // e.g., 'rumah', 'apartemen'
  status: varchar('status', { length: 50 }).notNull(), // e.g., 'occupied', 'vacant', 'maintenance'
  owner_name: varchar('owner_name', { length: 255 }),
  owner_nik: varchar('owner_nik', { length: 20 }),
  coordinates: varchar('coordinates', { length: 100 }), // lat,lng format
  area_m2: numeric('area_m2', { precision: 8, scale: 2 }),
  condition_score: integer('condition_score'), // 1-5 scale
  last_inspection: timestamp('last_inspection'),
  notes: text('notes'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Pendataan Rutilahu table (Housing Condition Survey)
export const pendataanRutilahu = pgTable('pendataan_rutilahu', {
  id: serial('id').primaryKey(),
  housing_unit_id: integer('housing_unit_id').references(() => housingUnitsTable.id),
  survey_date: timestamp('survey_date').notNull(),
  surveyor_id: integer('surveyor_id').references(() => usersTable.id),
  condition_data: jsonb('condition_data'), // JSON structure for detailed condition data
  recommendations: text('recommendations'),
  priority_level: severityEnum('priority_level').default('medium'),
  estimated_cost: numeric('estimated_cost', { precision: 15, scale: 2 }),
  status: varchar('status', { length: 50 }).default('pending'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// PSU Handover table (Public Service Unit Handover)
export const psuHandoverTable = pgTable('psu_handover', {
  id: serial('id').primaryKey(),
  project_name: varchar('project_name', { length: 255 }).notNull(),
  location: text('location').notNull(),
  contractor: varchar('contractor', { length: 255 }),
  handover_date: timestamp('handover_date'),
  total_value: numeric('total_value', { precision: 15, scale: 2 }),
  status: varchar('status', { length: 50 }).default('pending'),
  notes: text('notes'),
  received_by: integer('received_by').references(() => usersTable.id),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// PSU KIB Items table (Asset Items)
export const psuKibItemsTable = pgTable('psu_kib_items', {
  id: serial('id').primaryKey(),
  handover_id: integer('handover_id').references(() => psuHandoverTable.id, { onDelete: 'cascade' }),
  item_name: varchar('item_name', { length: 255 }).notNull(),
  item_code: varchar('item_code', { length: 50 }),
  category: varchar('category', { length: 100 }),
  quantity: integer('quantity').notNull(),
  unit: varchar('unit', { length: 50 }),
  unit_price: numeric('unit_price', { precision: 12, scale: 2 }),
  total_price: numeric('total_price', { precision: 15, scale: 2 }),
  condition: varchar('condition', { length: 50 }).default('good'),
  specifications: text('specifications'),
  created_at: timestamp('created_at').defaultNow().notNull()
});

// PSU KIB Files table (Asset Documentation)
export const psuKibFilesTable = pgTable('psu_kib_files', {
  id: serial('id').primaryKey(),
  handover_id: integer('handover_id').references(() => psuHandoverTable.id, { onDelete: 'cascade' }),
  kib_item_id: integer('kib_item_id').references(() => psuKibItemsTable.id, { onDelete: 'cascade' }),
  file_name: varchar('file_name', { length: 255 }).notNull(),
  file_type: varchar('file_type', { length: 50 }).notNull(),
  file_path: text('file_path').notNull(),
  file_size: integer('file_size'),
  description: text('description'),
  uploaded_by: integer('uploaded_by').references(() => usersTable.id),
  created_at: timestamp('created_at').defaultNow().notNull()
});

// Audit Logs table
export const auditLogsTable = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  user_id: integer('user_id').references(() => usersTable.id),
  action: varchar('action', { length: 50 }).notNull(), // e.g., 'create', 'update', 'delete'
  resource_type: varchar('resource_type', { length: 50 }).notNull(), // e.g., 'user', 'complaint', 'news'
  resource_id: integer('resource_id'),
  old_values: jsonb('old_values'), // Previous state of the resource
  new_values: jsonb('new_values'), // New state of the resource
  ip_address: varchar('ip_address', { length: 45 }),
  user_agent: text('user_agent'),
  created_at: timestamp('created_at').defaultNow().notNull()
});

// Settings table
export const settingsTable = pgTable('settings', {
  id: serial('id').primaryKey(),
  key: varchar('key', { length: 100 }).notNull().unique(),
  value: text('value'),
  type: varchar('type', { length: 20 }).default('string'), // string, number, boolean, json
  description: text('description'),
  is_encrypted: boolean('is_encrypted').default(false),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Relations
export const rolesRelations = relations(rolesTable, ({ many }) => ({
  users: many(usersTable),
}));

export const usersRelations = relations(usersTable, ({ one, many }) => ({
  role: one(rolesTable, {
    fields: [usersTable.role_id],
    references: [rolesTable.id],
  }),
  complaints: many(complaintsTable, { relationName: 'assigned_complaints' }),
  complaint_history: many(complaintHistoryTable),
  news: many(newsTable),
  announcements: many(announcementsTable),
  media_uploads: many(mediaTable),
  audit_logs: many(auditLogsTable),
  surveys: many(pendataanRutilahu),
  psu_handovers: many(psuHandoverTable),
}));

export const mediaRelations = relations(mediaTable, ({ one }) => ({
  uploader: one(usersTable, {
    fields: [mediaTable.uploaded_by],
    references: [usersTable.id],
  }),
}));

export const complaintsRelations = relations(complaintsTable, ({ one, many }) => ({
  assigned_user: one(usersTable, {
    fields: [complaintsTable.assigned_to],
    references: [usersTable.id],
  }),
  history: many(complaintHistoryTable),
}));

export const complaintHistoryRelations = relations(complaintHistoryTable, ({ one }) => ({
  complaint: one(complaintsTable, {
    fields: [complaintHistoryTable.complaint_id],
    references: [complaintsTable.id],
  }),
  changed_by_user: one(usersTable, {
    fields: [complaintHistoryTable.changed_by],
    references: [usersTable.id],
  }),
}));

export const newsRelations = relations(newsTable, ({ one }) => ({
  author: one(usersTable, {
    fields: [newsTable.author_id],
    references: [usersTable.id],
  }),
}));

export const announcementsRelations = relations(announcementsTable, ({ one }) => ({
  creator: one(usersTable, {
    fields: [announcementsTable.created_by],
    references: [usersTable.id],
  }),
}));

export const housingUnitsRelations = relations(housingUnitsTable, ({ many }) => ({
  surveys: many(pendataanRutilahu),
}));

export const pendataanRutilahusRelations = relations(pendataanRutilahu, ({ one }) => ({
  housing_unit: one(housingUnitsTable, {
    fields: [pendataanRutilahu.housing_unit_id],
    references: [housingUnitsTable.id],
  }),
  surveyor: one(usersTable, {
    fields: [pendataanRutilahu.surveyor_id],
    references: [usersTable.id],
  }),
}));

export const psuHandoverRelations = relations(psuHandoverTable, ({ one, many }) => ({
  receiver: one(usersTable, {
    fields: [psuHandoverTable.received_by],
    references: [usersTable.id],
  }),
  kib_items: many(psuKibItemsTable),
  kib_files: many(psuKibFilesTable),
}));

export const psuKibItemsRelations = relations(psuKibItemsTable, ({ one, many }) => ({
  handover: one(psuHandoverTable, {
    fields: [psuKibItemsTable.handover_id],
    references: [psuHandoverTable.id],
  }),
  files: many(psuKibFilesTable),
}));

export const psuKibFilesRelations = relations(psuKibFilesTable, ({ one }) => ({
  handover: one(psuHandoverTable, {
    fields: [psuKibFilesTable.handover_id],
    references: [psuHandoverTable.id],
  }),
  kib_item: one(psuKibItemsTable, {
    fields: [psuKibFilesTable.kib_item_id],
    references: [psuKibItemsTable.id],
  }),
  uploader: one(usersTable, {
    fields: [psuKibFilesTable.uploaded_by],
    references: [usersTable.id],
  }),
}));

export const auditLogsRelations = relations(auditLogsTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [auditLogsTable.user_id],
    references: [usersTable.id],
  }),
}));

// Export all tables for use in queries
export const tables = {
  roles: rolesTable,
  users: usersTable,
  media: mediaTable,
  complaints: complaintsTable,
  complaint_history: complaintHistoryTable,
  news: newsTable,
  announcements: announcementsTable,
  housing_units: housingUnitsTable,
  pendataan_rutilahu: pendataanRutilahu,
  psu_handover: psuHandoverTable,
  psu_kib_items: psuKibItemsTable,
  psu_kib_files: psuKibFilesTable,
  audit_logs: auditLogsTable,
  settings: settingsTable,
};

// Type exports
export type Role = typeof rolesTable.$inferSelect;
export type NewRole = typeof rolesTable.$inferInsert;

export type User = typeof usersTable.$inferSelect;
export type NewUser = typeof usersTable.$inferInsert;

export type Media = typeof mediaTable.$inferSelect;
export type NewMedia = typeof mediaTable.$inferInsert;

export type Complaint = typeof complaintsTable.$inferSelect;
export type NewComplaint = typeof complaintsTable.$inferInsert;

export type ComplaintHistory = typeof complaintHistoryTable.$inferSelect;
export type NewComplaintHistory = typeof complaintHistoryTable.$inferInsert;

export type News = typeof newsTable.$inferSelect;
export type NewNews = typeof newsTable.$inferInsert;

export type Announcement = typeof announcementsTable.$inferSelect;
export type NewAnnouncement = typeof announcementsTable.$inferInsert;

export type HousingUnit = typeof housingUnitsTable.$inferSelect;
export type NewHousingUnit = typeof housingUnitsTable.$inferInsert;

export type PendataanRutilahu = typeof pendataanRutilahu.$inferSelect;
export type NewPendataanRutilahu = typeof pendataanRutilahu.$inferInsert;

export type PsuHandover = typeof psuHandoverTable.$inferSelect;
export type NewPsuHandover = typeof psuHandoverTable.$inferInsert;

export type PsuKibItem = typeof psuKibItemsTable.$inferSelect;
export type NewPsuKibItem = typeof psuKibItemsTable.$inferInsert;

export type PsuKibFile = typeof psuKibFilesTable.$inferSelect;
export type NewPsuKibFile = typeof psuKibFilesTable.$inferInsert;

export type AuditLog = typeof auditLogsTable.$inferSelect;
export type NewAuditLog = typeof auditLogsTable.$inferInsert;

export type Setting = typeof settingsTable.$inferSelect;
export type NewSetting = typeof settingsTable.$inferInsert;
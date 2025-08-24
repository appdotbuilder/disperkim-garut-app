import { z } from 'zod';

// Enums
export const UserRoleSchema = z.enum(['admin', 'user', 'petugas']);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const ComplaintStatusSchema = z.enum(['new', 'verified', 'in_progress', 'completed', 'rejected', 'cancelled']);
export type ComplaintStatus = z.infer<typeof ComplaintStatusSchema>;

export const InfrastructureTypeSchema = z.enum(['road', 'bridge', 'drainage', 'water', 'electricity', 'other']);
export type InfrastructureType = z.infer<typeof InfrastructureTypeSchema>;

export const SeveritySchema = z.enum(['low', 'medium', 'high', 'critical']);
export type Severity = z.infer<typeof SeveritySchema>;

export const NewsStatusSchema = z.enum(['draft', 'published', 'scheduled', 'archived']);
export type NewsStatus = z.infer<typeof NewsStatusSchema>;

export const AnnouncementCategorySchema = z.enum(['general', 'urgent', 'maintenance', 'event', 'policy']);
export type AnnouncementCategory = z.infer<typeof AnnouncementCategorySchema>;

export const MediaTypeSchema = z.enum(['image', 'document', 'video', 'audio']);
export type MediaType = z.infer<typeof MediaTypeSchema>;

// Role schema
export const roleSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  permissions: z.record(z.boolean()).nullable(), // JSON object with permission keys
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Role = z.infer<typeof roleSchema>;

export const createRoleInputSchema = z.object({
  name: z.string().min(1),
  description: z.string().nullable(),
  permissions: z.record(z.boolean()).nullable()
});

export type CreateRoleInput = z.infer<typeof createRoleInputSchema>;

export const updateRoleInputSchema = z.object({
  id: z.number(),
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  permissions: z.record(z.boolean()).nullable().optional()
});

export type UpdateRoleInput = z.infer<typeof updateRoleInputSchema>;

// User schema
export const userSchema = z.object({
  id: z.number(),
  email: z.string(),
  password_hash: z.string(),
  name: z.string(),
  nik: z.string().nullable(),
  phone: z.string().nullable(),
  role_id: z.number(),
  is_active: z.boolean(),
  last_login: z.coerce.date().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  deleted_at: z.coerce.date().nullable()
});

export type User = z.infer<typeof userSchema>;

export const createUserInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
  nik: z.string().nullable(),
  phone: z.string().nullable(),
  role_id: z.number(),
  is_active: z.boolean().default(true)
});

export type CreateUserInput = z.infer<typeof createUserInputSchema>;

export const updateUserInputSchema = z.object({
  id: z.number(),
  email: z.string().email().optional(),
  name: z.string().min(1).optional(),
  nik: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  role_id: z.number().optional(),
  is_active: z.boolean().optional()
});

export type UpdateUserInput = z.infer<typeof updateUserInputSchema>;

// Media schema
export const mediaSchema = z.object({
  id: z.number(),
  filename: z.string(),
  original_name: z.string(),
  mime_type: z.string(),
  size: z.number().int(),
  path: z.string(),
  url: z.string().nullable(),
  type: MediaTypeSchema,
  entity_type: z.string().nullable(),
  entity_id: z.number().nullable(),
  uploaded_by: z.number(),
  created_at: z.coerce.date()
});

export type Media = z.infer<typeof mediaSchema>;

export const createMediaInputSchema = z.object({
  filename: z.string(),
  original_name: z.string(),
  mime_type: z.string(),
  size: z.number().int(),
  path: z.string(),
  url: z.string().nullable(),
  type: MediaTypeSchema,
  entity_type: z.string().nullable(),
  entity_id: z.number().nullable(),
  uploaded_by: z.number()
});

export type CreateMediaInput = z.infer<typeof createMediaInputSchema>;

// Complaint schema
export const complaintSchema = z.object({
  id: z.number(),
  ticket_number: z.string(),
  title: z.string(),
  description: z.string(),
  category: z.string(),
  status: ComplaintStatusSchema,
  priority: SeveritySchema,
  location: z.string().nullable(),
  coordinates: z.string().nullable(),
  submitter_name: z.string(),
  submitter_email: z.string().nullable(),
  submitter_phone: z.string().nullable(),
  assigned_to: z.number().nullable(),
  due_date: z.coerce.date().nullable(),
  resolution_notes: z.string().nullable(),
  resolved_at: z.coerce.date().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Complaint = z.infer<typeof complaintSchema>;

export const createComplaintInputSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  category: z.string(),
  priority: SeveritySchema.default('medium'),
  location: z.string().nullable(),
  coordinates: z.string().nullable(),
  submitter_name: z.string().min(1),
  submitter_email: z.string().email().nullable(),
  submitter_phone: z.string().nullable()
});

export type CreateComplaintInput = z.infer<typeof createComplaintInputSchema>;

export const updateComplaintInputSchema = z.object({
  id: z.number(),
  title: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  category: z.string().optional(),
  status: ComplaintStatusSchema.optional(),
  priority: SeveritySchema.optional(),
  location: z.string().nullable().optional(),
  coordinates: z.string().nullable().optional(),
  assigned_to: z.number().nullable().optional(),
  due_date: z.coerce.date().nullable().optional(),
  resolution_notes: z.string().nullable().optional()
});

export type UpdateComplaintInput = z.infer<typeof updateComplaintInputSchema>;

// Complaint History schema
export const complaintHistorySchema = z.object({
  id: z.number(),
  complaint_id: z.number(),
  status: ComplaintStatusSchema,
  notes: z.string().nullable(),
  changed_by: z.number(),
  created_at: z.coerce.date()
});

export type ComplaintHistory = z.infer<typeof complaintHistorySchema>;

export const createComplaintHistoryInputSchema = z.object({
  complaint_id: z.number(),
  status: ComplaintStatusSchema,
  notes: z.string().nullable(),
  changed_by: z.number()
});

export type CreateComplaintHistoryInput = z.infer<typeof createComplaintHistoryInputSchema>;

// News schema
export const newsSchema = z.object({
  id: z.number(),
  title: z.string(),
  subtitle: z.string().nullable(),
  content: z.string(),
  excerpt: z.string().nullable(),
  featured_image: z.string().nullable(),
  tags: z.array(z.string()).nullable(),
  status: NewsStatusSchema,
  published_at: z.coerce.date().nullable(),
  author_id: z.number(),
  views: z.number().int(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type News = z.infer<typeof newsSchema>;

export const createNewsInputSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string().nullable(),
  content: z.string().min(1),
  excerpt: z.string().nullable(),
  featured_image: z.string().nullable(),
  tags: z.array(z.string()).nullable(),
  status: NewsStatusSchema.default('draft'),
  published_at: z.coerce.date().nullable(),
  author_id: z.number()
});

export type CreateNewsInput = z.infer<typeof createNewsInputSchema>;

export const updateNewsInputSchema = z.object({
  id: z.number(),
  title: z.string().min(1).optional(),
  subtitle: z.string().nullable().optional(),
  content: z.string().min(1).optional(),
  excerpt: z.string().nullable().optional(),
  featured_image: z.string().nullable().optional(),
  tags: z.array(z.string()).nullable().optional(),
  status: NewsStatusSchema.optional(),
  published_at: z.coerce.date().nullable().optional()
});

export type UpdateNewsInput = z.infer<typeof updateNewsInputSchema>;

// Announcement schema
export const announcementSchema = z.object({
  id: z.number(),
  title: z.string(),
  content: z.string(),
  category: AnnouncementCategorySchema,
  link: z.string().nullable(),
  is_active: z.boolean(),
  published_at: z.coerce.date().nullable(),
  expires_at: z.coerce.date().nullable(),
  created_by: z.number(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Announcement = z.infer<typeof announcementSchema>;

export const createAnnouncementInputSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  category: AnnouncementCategorySchema,
  link: z.string().nullable(),
  is_active: z.boolean().default(true),
  published_at: z.coerce.date().nullable(),
  expires_at: z.coerce.date().nullable(),
  created_by: z.number()
});

export type CreateAnnouncementInput = z.infer<typeof createAnnouncementInputSchema>;

export const updateAnnouncementInputSchema = z.object({
  id: z.number(),
  title: z.string().min(1).optional(),
  content: z.string().min(1).optional(),
  category: AnnouncementCategorySchema.optional(),
  link: z.string().nullable().optional(),
  is_active: z.boolean().optional(),
  published_at: z.coerce.date().nullable().optional(),
  expires_at: z.coerce.date().nullable().optional()
});

export type UpdateAnnouncementInput = z.infer<typeof updateAnnouncementInputSchema>;

// Housing Unit schema
export const housingUnitSchema = z.object({
  id: z.number(),
  unit_code: z.string(),
  address: z.string(),
  type: z.string(),
  status: z.string(),
  owner_name: z.string().nullable(),
  owner_nik: z.string().nullable(),
  coordinates: z.string().nullable(),
  area_m2: z.number().nullable(),
  condition_score: z.number().int().nullable(),
  last_inspection: z.coerce.date().nullable(),
  notes: z.string().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type HousingUnit = z.infer<typeof housingUnitSchema>;

export const createHousingUnitInputSchema = z.object({
  unit_code: z.string().min(1),
  address: z.string().min(1),
  type: z.string(),
  status: z.string(),
  owner_name: z.string().nullable(),
  owner_nik: z.string().nullable(),
  coordinates: z.string().nullable(),
  area_m2: z.number().nullable(),
  condition_score: z.number().int().min(1).max(5).nullable(),
  notes: z.string().nullable()
});

export type CreateHousingUnitInput = z.infer<typeof createHousingUnitInputSchema>;

// Audit Log schema
export const auditLogSchema = z.object({
  id: z.number(),
  user_id: z.number().nullable(),
  action: z.string(),
  resource_type: z.string(),
  resource_id: z.number().nullable(),
  old_values: z.record(z.any()).nullable(),
  new_values: z.record(z.any()).nullable(),
  ip_address: z.string().nullable(),
  user_agent: z.string().nullable(),
  created_at: z.coerce.date()
});

export type AuditLog = z.infer<typeof auditLogSchema>;

export const createAuditLogInputSchema = z.object({
  user_id: z.number().nullable(),
  action: z.string(),
  resource_type: z.string(),
  resource_id: z.number().nullable(),
  old_values: z.record(z.any()).nullable(),
  new_values: z.record(z.any()).nullable(),
  ip_address: z.string().nullable(),
  user_agent: z.string().nullable()
});

export type CreateAuditLogInput = z.infer<typeof createAuditLogInputSchema>;

// Settings schema
export const settingSchema = z.object({
  id: z.number(),
  key: z.string(),
  value: z.string().nullable(),
  type: z.string(),
  description: z.string().nullable(),
  is_encrypted: z.boolean(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Setting = z.infer<typeof settingSchema>;

export const createSettingInputSchema = z.object({
  key: z.string().min(1),
  value: z.string().nullable(),
  type: z.string().default('string'),
  description: z.string().nullable(),
  is_encrypted: z.boolean().default(false)
});

export type CreateSettingInput = z.infer<typeof createSettingInputSchema>;

export const updateSettingInputSchema = z.object({
  id: z.number(),
  value: z.string().nullable(),
  description: z.string().nullable().optional()
});

export type UpdateSettingInput = z.infer<typeof updateSettingInputSchema>;

// Dashboard KPI schema
export const dashboardKPISchema = z.object({
  complaints_count: z.number().int(),
  reports_count: z.number().int(),
  housing_units_count: z.number().int(),
  published_news_count: z.number().int(),
  recent_complaints: z.array(complaintSchema),
  recent_news: z.array(newsSchema),
  complaints_trend: z.array(z.object({
    date: z.string(),
    count: z.number().int()
  }))
});

export type DashboardKPI = z.infer<typeof dashboardKPISchema>;

// Pagination schema
export const paginationInputSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(10),
  sort_by: z.string().optional(),
  sort_order: z.enum(['asc', 'desc']).default('desc'),
  search: z.string().optional()
});

export type PaginationInput = z.infer<typeof paginationInputSchema>;

export const paginatedResponseSchema = z.object({
  data: z.array(z.any()),
  total: z.number().int(),
  page: z.number().int(),
  limit: z.number().int(),
  total_pages: z.number().int()
});

export type PaginatedResponse = z.infer<typeof paginatedResponseSchema>;
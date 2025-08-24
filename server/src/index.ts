import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';
import { z } from 'zod';

// Import schemas
import {
  createRoleInputSchema,
  updateRoleInputSchema,
  createUserInputSchema,
  updateUserInputSchema,
  createComplaintInputSchema,
  updateComplaintInputSchema,
  createComplaintHistoryInputSchema,
  createNewsInputSchema,
  updateNewsInputSchema,
  createAnnouncementInputSchema,
  updateAnnouncementInputSchema,
  createMediaInputSchema,
  createHousingUnitInputSchema,
  createAuditLogInputSchema,
  createSettingInputSchema,
  updateSettingInputSchema,
  paginationInputSchema,
  ComplaintStatusSchema,
  NewsStatusSchema,
  AnnouncementCategorySchema,
  MediaTypeSchema
} from './schema';

// Import handlers
import { getDashboardKPI } from './handlers/dashboard';
import { 
  createRole, 
  getRoles, 
  getRole, 
  updateRole, 
  deleteRole 
} from './handlers/roles';
import { 
  createUser, 
  getUsers, 
  getUser, 
  updateUser, 
  deleteUser, 
  resetUserPassword, 
  toggleUserStatus 
} from './handlers/users';
import { 
  createComplaint, 
  getComplaints, 
  getComplaint, 
  updateComplaint, 
  changeComplaintStatus, 
  assignComplaint, 
  getComplaintHistory, 
  addComplaintNote, 
  getComplaintsStats 
} from './handlers/complaints';
import { 
  createNews, 
  getNews, 
  getPublishedNews, 
  getNewsById, 
  updateNews, 
  deleteNews, 
  publishNews, 
  archiveNews, 
  getNewsStats, 
  getNewsByTags 
} from './handlers/news';
import { 
  createAnnouncement, 
  getAnnouncements, 
  getActiveAnnouncements, 
  getAnnouncement, 
  updateAnnouncement, 
  deleteAnnouncement, 
  toggleAnnouncementStatus, 
  scheduleAnnouncement, 
  getUrgentAnnouncements, 
  getAnnouncementsStats 
} from './handlers/announcements';
import { 
  createMedia, 
  getMedia, 
  getMediaById, 
  getMediaByEntity, 
  deleteMedia, 
  updateMedia, 
  generateSignedUrl, 
  getMediaStats, 
  bulkDeleteMedia, 
  cleanupOrphanedMedia 
} from './handlers/media';
import { 
  createHousingUnit, 
  getHousingUnits, 
  getHousingUnit, 
  getHousingUnitByCode, 
  updateHousingUnit, 
  deleteHousingUnit, 
  updateHousingUnitCondition, 
  getHousingUnitsStats, 
  getHousingUnitsNeedingInspection, 
  bulkUpdateHousingUnitStatus 
} from './handlers/housing';
import { 
  createAuditLog, 
  getAuditLogs, 
  getResourceAuditLogs, 
  getUserAuditLogs, 
  getRecentAuditLogs, 
  getAuditLogStats, 
  getSuspiciousActivities, 
  exportAuditLogs, 
  cleanupOldAuditLogs 
} from './handlers/audit';
import { 
  createSetting, 
  getSettings, 
  getSettingByKey, 
  getSettingValue, 
  updateSetting, 
  bulkUpdateSettings, 
  deleteSetting, 
  getPublicSettings, 
  getAppConfig, 
  initializeDefaultSettings, 
  validateSettingValue, 
  exportSettings 
} from './handlers/settings';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  // Health check
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // Dashboard
  getDashboardKPI: publicProcedure.query(() => getDashboardKPI()),

  // Role management
  createRole: publicProcedure
    .input(createRoleInputSchema)
    .mutation(({ input }) => createRole(input)),
  getRoles: publicProcedure
    .input(paginationInputSchema.optional())
    .query(({ input }) => getRoles(input)),
  getRole: publicProcedure
    .input(z.number())
    .query(({ input }) => getRole(input)),
  updateRole: publicProcedure
    .input(updateRoleInputSchema)
    .mutation(({ input }) => updateRole(input)),
  deleteRole: publicProcedure
    .input(z.number())
    .mutation(({ input }) => deleteRole(input)),

  // User management
  createUser: publicProcedure
    .input(createUserInputSchema)
    .mutation(({ input }) => createUser(input)),
  getUsers: publicProcedure
    .input(paginationInputSchema.optional())
    .query(({ input }) => getUsers(input)),
  getUser: publicProcedure
    .input(z.number())
    .query(({ input }) => getUser(input)),
  updateUser: publicProcedure
    .input(updateUserInputSchema)
    .mutation(({ input }) => updateUser(input)),
  deleteUser: publicProcedure
    .input(z.number())
    .mutation(({ input }) => deleteUser(input)),
  resetUserPassword: publicProcedure
    .input(z.object({ id: z.number(), newPassword: z.string().min(8) }))
    .mutation(({ input }) => resetUserPassword(input.id, input.newPassword)),
  toggleUserStatus: publicProcedure
    .input(z.number())
    .mutation(({ input }) => toggleUserStatus(input)),

  // Complaint management
  createComplaint: publicProcedure
    .input(createComplaintInputSchema)
    .mutation(({ input }) => createComplaint(input)),
  getComplaints: publicProcedure
    .input(z.object({
      pagination: paginationInputSchema.optional(),
      filters: z.object({
        status: ComplaintStatusSchema.optional(),
        category: z.string().optional(),
        assigned_to: z.number().optional(),
        priority: z.string().optional(),
        date_from: z.coerce.date().optional(),
        date_to: z.coerce.date().optional(),
      }).optional()
    }))
    .query(({ input }) => getComplaints(input.pagination, input.filters)),
  getComplaint: publicProcedure
    .input(z.number())
    .query(({ input }) => getComplaint(input)),
  updateComplaint: publicProcedure
    .input(updateComplaintInputSchema.extend({ updatedBy: z.number() }))
    .mutation(({ input }) => updateComplaint(input, input.updatedBy)),
  changeComplaintStatus: publicProcedure
    .input(z.object({
      complaintId: z.number(),
      status: ComplaintStatusSchema,
      notes: z.string().nullable(),
      changedBy: z.number()
    }))
    .mutation(({ input }) => changeComplaintStatus(input.complaintId, input.status, input.notes, input.changedBy)),
  assignComplaint: publicProcedure
    .input(z.object({
      complaintId: z.number(),
      assignedTo: z.number(),
      assignedBy: z.number(),
      dueDate: z.coerce.date().optional()
    }))
    .mutation(({ input }) => assignComplaint(input.complaintId, input.assignedTo, input.assignedBy, input.dueDate)),
  getComplaintHistory: publicProcedure
    .input(z.number())
    .query(({ input }) => getComplaintHistory(input)),
  addComplaintNote: publicProcedure
    .input(createComplaintHistoryInputSchema)
    .mutation(({ input }) => addComplaintNote(input)),
  getComplaintsStats: publicProcedure
    .query(() => getComplaintsStats()),

  // News management
  createNews: publicProcedure
    .input(createNewsInputSchema)
    .mutation(({ input }) => createNews(input)),
  getNews: publicProcedure
    .input(z.object({
      pagination: paginationInputSchema.optional(),
      filters: z.object({
        status: NewsStatusSchema.optional(),
        author_id: z.number().optional(),
        tags: z.array(z.string()).optional(),
        date_from: z.coerce.date().optional(),
        date_to: z.coerce.date().optional(),
      }).optional()
    }))
    .query(({ input }) => getNews(input.pagination, input.filters)),
  getPublishedNews: publicProcedure
    .input(z.object({
      pagination: paginationInputSchema.optional(),
      featured: z.boolean().optional()
    }))
    .query(({ input }) => getPublishedNews(input.pagination, input.featured)),
  getNewsById: publicProcedure
    .input(z.object({ id: z.number(), incrementView: z.boolean().default(false) }))
    .query(({ input }) => getNewsById(input.id, input.incrementView)),
  updateNews: publicProcedure
    .input(updateNewsInputSchema)
    .mutation(({ input }) => updateNews(input)),
  deleteNews: publicProcedure
    .input(z.number())
    .mutation(({ input }) => deleteNews(input)),
  publishNews: publicProcedure
    .input(z.object({ id: z.number(), publishAt: z.coerce.date().optional() }))
    .mutation(({ input }) => publishNews(input.id, input.publishAt)),
  archiveNews: publicProcedure
    .input(z.number())
    .mutation(({ input }) => archiveNews(input)),
  getNewsStats: publicProcedure
    .query(() => getNewsStats()),
  getNewsByTags: publicProcedure
    .input(z.object({
      tags: z.array(z.string()),
      pagination: paginationInputSchema.optional()
    }))
    .query(({ input }) => getNewsByTags(input.tags, input.pagination)),

  // Announcement management
  createAnnouncement: publicProcedure
    .input(createAnnouncementInputSchema)
    .mutation(({ input }) => createAnnouncement(input)),
  getAnnouncements: publicProcedure
    .input(z.object({
      pagination: paginationInputSchema.optional(),
      filters: z.object({
        category: AnnouncementCategorySchema.optional(),
        is_active: z.boolean().optional(),
        created_by: z.number().optional(),
        date_from: z.coerce.date().optional(),
        date_to: z.coerce.date().optional(),
      }).optional()
    }))
    .query(({ input }) => getAnnouncements(input.pagination, input.filters)),
  getActiveAnnouncements: publicProcedure
    .input(AnnouncementCategorySchema.optional())
    .query(({ input }) => getActiveAnnouncements(input)),
  getAnnouncement: publicProcedure
    .input(z.number())
    .query(({ input }) => getAnnouncement(input)),
  updateAnnouncement: publicProcedure
    .input(updateAnnouncementInputSchema)
    .mutation(({ input }) => updateAnnouncement(input)),
  deleteAnnouncement: publicProcedure
    .input(z.number())
    .mutation(({ input }) => deleteAnnouncement(input)),
  toggleAnnouncementStatus: publicProcedure
    .input(z.number())
    .mutation(({ input }) => toggleAnnouncementStatus(input)),
  scheduleAnnouncement: publicProcedure
    .input(z.object({
      id: z.number(),
      publishAt: z.coerce.date(),
      expiresAt: z.coerce.date().optional()
    }))
    .mutation(({ input }) => scheduleAnnouncement(input.id, input.publishAt, input.expiresAt)),
  getUrgentAnnouncements: publicProcedure
    .query(() => getUrgentAnnouncements()),
  getAnnouncementsStats: publicProcedure
    .query(() => getAnnouncementsStats()),

  // Media management
  createMedia: publicProcedure
    .input(createMediaInputSchema)
    .mutation(({ input }) => createMedia(input)),
  getMedia: publicProcedure
    .input(z.object({
      pagination: paginationInputSchema.optional(),
      filters: z.object({
        type: MediaTypeSchema.optional(),
        entity_type: z.string().optional(),
        entity_id: z.number().optional(),
        uploaded_by: z.number().optional(),
        date_from: z.coerce.date().optional(),
        date_to: z.coerce.date().optional(),
        mime_type: z.string().optional(),
      }).optional()
    }))
    .query(({ input }) => getMedia(input.pagination, input.filters)),
  getMediaById: publicProcedure
    .input(z.number())
    .query(({ input }) => getMediaById(input)),
  getMediaByEntity: publicProcedure
    .input(z.object({ entityType: z.string(), entityId: z.number() }))
    .query(({ input }) => getMediaByEntity(input.entityType, input.entityId)),
  deleteMedia: publicProcedure
    .input(z.number())
    .mutation(({ input }) => deleteMedia(input)),
  updateMedia: publicProcedure
    .input(z.object({
      id: z.number(),
      updates: z.object({
        original_name: z.string().optional(),
        entity_type: z.string().nullable().optional(),
        entity_id: z.number().nullable().optional(),
      })
    }))
    .mutation(({ input }) => updateMedia(input.id, input.updates)),
  generateSignedUrl: publicProcedure
    .input(z.object({ id: z.number(), expiresIn: z.number().default(3600) }))
    .query(({ input }) => generateSignedUrl(input.id, input.expiresIn)),
  getMediaStats: publicProcedure
    .query(() => getMediaStats()),
  bulkDeleteMedia: publicProcedure
    .input(z.array(z.number()))
    .mutation(({ input }) => bulkDeleteMedia(input)),
  cleanupOrphanedMedia: publicProcedure
    .mutation(() => cleanupOrphanedMedia()),

  // Housing management
  createHousingUnit: publicProcedure
    .input(createHousingUnitInputSchema)
    .mutation(({ input }) => createHousingUnit(input)),
  getHousingUnits: publicProcedure
    .input(z.object({
      pagination: paginationInputSchema.optional(),
      filters: z.object({
        type: z.string().optional(),
        status: z.string().optional(),
        condition_score_min: z.number().optional(),
        condition_score_max: z.number().optional(),
        area_min: z.number().optional(),
        area_max: z.number().optional(),
        owner_nik: z.string().optional(),
        last_inspection_from: z.coerce.date().optional(),
        last_inspection_to: z.coerce.date().optional(),
      }).optional()
    }))
    .query(({ input }) => getHousingUnits(input.pagination, input.filters)),
  getHousingUnit: publicProcedure
    .input(z.number())
    .query(({ input }) => getHousingUnit(input)),
  getHousingUnitByCode: publicProcedure
    .input(z.string())
    .query(({ input }) => getHousingUnitByCode(input)),
  updateHousingUnit: publicProcedure
    .input(z.object({
      id: z.number(),
      updates: createHousingUnitInputSchema.partial()
    }))
    .mutation(({ input }) => updateHousingUnit(input.id, input.updates)),
  deleteHousingUnit: publicProcedure
    .input(z.number())
    .mutation(({ input }) => deleteHousingUnit(input)),
  updateHousingUnitCondition: publicProcedure
    .input(z.object({
      id: z.number(),
      conditionScore: z.number().int().min(1).max(5),
      notes: z.string().optional(),
      inspectorId: z.number().optional()
    }))
    .mutation(({ input }) => updateHousingUnitCondition(input.id, input.conditionScore, input.notes, input.inspectorId)),
  getHousingUnitsStats: publicProcedure
    .query(() => getHousingUnitsStats()),
  getHousingUnitsNeedingInspection: publicProcedure
    .input(z.number().default(12))
    .query(({ input }) => getHousingUnitsNeedingInspection(input)),
  bulkUpdateHousingUnitStatus: publicProcedure
    .input(z.object({
      ids: z.array(z.number()),
      status: z.string(),
      updatedBy: z.number()
    }))
    .mutation(({ input }) => bulkUpdateHousingUnitStatus(input.ids, input.status, input.updatedBy)),

  // Audit management
  createAuditLog: publicProcedure
    .input(createAuditLogInputSchema)
    .mutation(({ input }) => createAuditLog(input)),
  getAuditLogs: publicProcedure
    .input(z.object({
      pagination: paginationInputSchema.optional(),
      filters: z.object({
        user_id: z.number().optional(),
        action: z.string().optional(),
        resource_type: z.string().optional(),
        resource_id: z.number().optional(),
        date_from: z.coerce.date().optional(),
        date_to: z.coerce.date().optional(),
        ip_address: z.string().optional(),
      }).optional()
    }))
    .query(({ input }) => getAuditLogs(input.pagination, input.filters)),
  getResourceAuditLogs: publicProcedure
    .input(z.object({
      resourceType: z.string(),
      resourceId: z.number(),
      pagination: paginationInputSchema.optional()
    }))
    .query(({ input }) => getResourceAuditLogs(input.resourceType, input.resourceId, input.pagination)),
  getUserAuditLogs: publicProcedure
    .input(z.object({
      userId: z.number(),
      pagination: paginationInputSchema.optional(),
      dateFrom: z.coerce.date().optional(),
      dateTo: z.coerce.date().optional()
    }))
    .query(({ input }) => getUserAuditLogs(input.userId, input.pagination, input.dateFrom, input.dateTo)),
  getRecentAuditLogs: publicProcedure
    .input(z.number().default(10))
    .query(({ input }) => getRecentAuditLogs(input)),
  getAuditLogStats: publicProcedure
    .input(z.object({
      dateFrom: z.coerce.date().optional(),
      dateTo: z.coerce.date().optional()
    }))
    .query(({ input }) => getAuditLogStats(input.dateFrom, input.dateTo)),
  getSuspiciousActivities: publicProcedure
    .input(z.object({
      hoursBack: z.number().default(24),
      thresholds: z.object({
        max_actions_per_hour: z.number().optional(),
        max_failed_logins: z.number().optional(),
        unusual_ip_changes: z.boolean().optional()
      }).optional()
    }))
    .query(({ input }) => getSuspiciousActivities(input.hoursBack, input.thresholds)),
  exportAuditLogs: publicProcedure
    .input(z.object({
      filters: z.object({
        user_id: z.number().optional(),
        action: z.string().optional(),
        resource_type: z.string().optional(),
        date_from: z.coerce.date(),
        date_to: z.coerce.date(),
      }),
      format: z.enum(['csv', 'json']).default('csv')
    }))
    .query(({ input }) => exportAuditLogs(input.filters, input.format)),
  cleanupOldAuditLogs: publicProcedure
    .input(z.object({
      retentionDays: z.number().default(365),
      dryRun: z.boolean().default(true)
    }))
    .mutation(({ input }) => cleanupOldAuditLogs(input.retentionDays, input.dryRun)),

  // Settings management
  createSetting: publicProcedure
    .input(createSettingInputSchema)
    .mutation(({ input }) => createSetting(input)),
  getSettings: publicProcedure
    .input(z.object({
      pagination: paginationInputSchema.optional(),
      filters: z.object({
        type: z.string().optional(),
        is_encrypted: z.boolean().optional(),
        key_pattern: z.string().optional(),
      }).optional()
    }))
    .query(({ input }) => getSettings(input.pagination, input.filters)),
  getSettingByKey: publicProcedure
    .input(z.string())
    .query(({ input }) => getSettingByKey(input)),
  getSettingValue: publicProcedure
    .input(z.object({
      key: z.string(),
      defaultValue: z.any().optional()
    }))
    .query(({ input }) => getSettingValue(input.key, input.defaultValue)),
  updateSetting: publicProcedure
    .input(updateSettingInputSchema)
    .mutation(({ input }) => updateSetting(input)),
  bulkUpdateSettings: publicProcedure
    .input(z.array(z.object({
      key: z.string(),
      value: z.string().nullable()
    })))
    .mutation(({ input }) => bulkUpdateSettings(input)),
  deleteSetting: publicProcedure
    .input(z.number())
    .mutation(({ input }) => deleteSetting(input)),
  getPublicSettings: publicProcedure
    .query(() => getPublicSettings()),
  getAppConfig: publicProcedure
    .query(() => getAppConfig()),
  initializeDefaultSettings: publicProcedure
    .mutation(() => initializeDefaultSettings()),
  validateSettingValue: publicProcedure
    .input(z.object({
      key: z.string(),
      value: z.string(),
      type: z.string()
    }))
    .query(({ input }) => validateSettingValue(input.key, input.value, input.type)),
  exportSettings: publicProcedure
    .query(() => exportSettings()),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`🚀 Disperkim Garut tRPC server listening at port: ${port}`);
  console.log(`📊 Dashboard: http://localhost:${port}/dashboard`);
  console.log(`📋 Features: User Management, Roles, Complaints, News, Announcements, Media, Housing, Audit, Settings`);
}

start();
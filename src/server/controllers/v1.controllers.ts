import type { NextFunction, Request, Response } from 'express';
import type { z } from 'zod';
import { ForbiddenError, ValidationError } from '../../lib/errors.ts';
import type { V1AuthRequest } from '../middleware/v1Auth.ts';
import {
  loginLocalUser,
  logoutLocalSession,
  registerLocalUser,
  sanitizePublicUser,
} from '../services/auth.service.ts';
import {
  getAuthorDetailV1,
  listAuthorsV1,
  upsertMyAuthorProfile,
} from '../services/authors.service.ts';
import {
  createBookV1,
  getBookDetailV1,
  listBooksV1,
  listImprintsAndCategories,
  softDeleteBookV1,
  updateBookV1,
} from '../services/books.service.ts';
import {
  createArticleV1,
  getArticleBySlugV1,
  listArticlesV1,
  listAuditLogsV1,
  listUserNotificationsV1,
  markNotificationReadV1,
  softDeleteArticleV1,
  updateArticleV1,
} from '../services/cms.service.ts';
import {
  createOrderV1,
  getActiveCartV1,
  listInvoicesAndPaymentsV1,
  listOrdersV1,
  submitPaymentForInvoiceV1,
  updateOrderShipmentV1,
  upsertCartItemV1,
  verifyPaymentByIdV1,
} from '../services/ordersPayments.service.ts';
import {
  createQuotationV1,
  createServiceRequestV1,
  listQuotationsV1,
  listServiceRequestsV1,
  listServicesAndPackagesV1,
  respondQuotationV1,
} from '../services/servicesQuotation.service.ts';
import {
  addEditorialReviewV1,
  addManuscriptVersionV1,
  createSubmissionV1,
  decideManuscriptGradeV1,
  listSubmissionsV1,
  recordGradeBConsentV1,
} from '../services/submissions.service.ts';
import {
  assignUserRole,
  createRole,
  getUserById,
  listAllPermissions,
  listRolesWithPermissions,
  listUsers,
  softDeleteUser,
  updateUserById,
} from '../services/usersRoles.service.ts';
import {
  addVersionSchema,
  assignRoleSchema,
  cartItemSchema,
  createArticleSchema,
  createBookV1Schema,
  createDecisionSchema,
  createOrderV1Schema,
  createQuotationV1Schema,
  createReviewSchema,
  createRoleSchema,
  createServiceRequestV1Schema,
  createSubmissionSchema,
  gradeBConsentV1Schema,
  loginSchema,
  registerSchema,
  respondQuotationV1Schema,
  submitPaymentV1Schema,
  updateArticleSchema,
  updateBookV1Schema,
  updateShipmentSchema,
  updateUserSchema,
  upsertAuthorProfileSchema,
  verifyPaymentV1Schema,
} from '../validators/v1.ts';

function parseBody<T>(schema: z.ZodType<T>, body: unknown): T {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? 'Payload permintaan tidak valid.',
    );
  }
  return parsed.data;
}

function parsePositiveInt(raw: string | undefined, label: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ValidationError(`${label} tidak valid.`);
  }
  return id;
}

function parseUuidParam(raw: string | undefined, label: string): string {
  const value = String(raw ?? '').trim();
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    )
  ) {
    throw new ValidationError(`${label} harus berupa UUID yang valid.`);
  }
  return value;
}

// 1. AUTH CONTROLLERS
const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env['NODE_ENV'] === 'production',
  path: '/',
  maxAge: 24 * 60 * 60 * 1000,
};

export const authController = {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = parseBody(registerSchema, req.body);
      const data = await registerLocalUser(payload, req);
      res.cookie('limena_session', data.token, SESSION_COOKIE_OPTIONS);
      res.status(201).json(data);
    } catch (err) {
      next(err);
    }
  },
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = parseBody(loginSchema, req.body);
      const data = await loginLocalUser(payload, req);
      res.cookie('limena_session', data.token, SESSION_COOKIE_OPTIONS);
      res.json(data);
    } catch (err) {
      next(err);
    }
  },
  async me(req: V1AuthRequest, res: Response) {
    res.json({
      user: sanitizePublicUser(req.dbUser as any),
      permissions: req.permissions ?? [],
    });
  },
  async logout(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      await logoutLocalSession(req.rawToken, req.dbUser!.id, req);
      res.clearCookie('limena_session', { path: '/' });
      res.json({ ok: true, message: 'Sesi berhasil diakhiri.' });
    } catch (err) {
      next(err);
    }
  },
};

// 2. USER & ROLE CONTROLLERS
export const usersController = {
  async list(_req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = await listUsers();
      res.json({ users: data });
    } catch (err) {
      next(err);
    }
  },
  async detail(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const id = parsePositiveInt(req.params.id, 'ID pengguna');
      if (req.dbUser!.role !== 'ADMIN' && req.dbUser!.id !== id) {
        throw new ForbiddenError('Anda hanya dapat mengakses profil sendiri.');
      }
      const user = await getUserById(id);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  },
  async update(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const id = parsePositiveInt(req.params.id, 'ID pengguna');
      if (req.dbUser!.role !== 'ADMIN' && req.dbUser!.id !== id) {
        throw new ForbiddenError('Anda tidak berhak mengubah pengguna ini.');
      }
      const patch = parseBody(updateUserSchema, req.body);
      if (req.dbUser!.role !== 'ADMIN') {
        delete patch.isActive;
      }
      const user = await updateUserById(id, patch, req.dbUser!.id, req);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  },
  async remove(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const id = parsePositiveInt(req.params.id, 'ID pengguna');
      const result = await softDeleteUser(id, req.dbUser!.id, req);
      res.json({ deleted: result });
    } catch (err) {
      next(err);
    }
  },
};

export const rolesController = {
  async list(_req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = await listRolesWithPermissions();
      res.json({ roles: data });
    } catch (err) {
      next(err);
    }
  },
  async listPermissions(_req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = await listAllPermissions();
      res.json({ permissions: data });
    } catch (err) {
      next(err);
    }
  },
  async create(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const payload = parseBody(createRoleSchema, req.body);
      const role = await createRole(payload, req.dbUser!.id, req);
      res.status(201).json({ role });
    } catch (err) {
      next(err);
    }
  },
  async assignUser(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = parsePositiveInt(req.params.userId, 'ID pengguna');
      const payload = parseBody(assignRoleSchema, req.body);
      const user = await assignUserRole(userId, payload.role, req.dbUser!.id, req);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  },
};

// 3. BOOKS & IMPRINTS CONTROLLERS
export const booksController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await listBooksV1({
        imprint: typeof req.query.imprint === 'string' ? req.query.imprint : undefined,
        category: typeof req.query.category === 'string' ? req.query.category : undefined,
        q: typeof req.query.q === 'string' ? req.query.q : undefined,
      });
      res.json({ books: data });
    } catch (err) {
      next(err);
    }
  },
  async detail(req: Request, res: Response, next: NextFunction) {
    try {
      const book = await getBookDetailV1(String(req.params.slugOrId || '').trim());
      res.json({ book });
    } catch (err) {
      next(err);
    }
  },
  async create(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const payload = parseBody(createBookV1Schema, req.body);
      const book = await createBookV1(payload, req.dbUser!.id, req);
      res.status(201).json({ book });
    } catch (err) {
      next(err);
    }
  },
  async update(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const id = parsePositiveInt(req.params.id, 'ID buku');
      const payload = parseBody(updateBookV1Schema, req.body);
      const book = await updateBookV1(id, payload, req.dbUser!.id, req);
      res.json({ book });
    } catch (err) {
      next(err);
    }
  },
  async remove(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const id = parsePositiveInt(req.params.id, 'ID buku');
      const deleted = await softDeleteBookV1(id, req.dbUser!.id, req);
      res.json({ deleted });
    } catch (err) {
      next(err);
    }
  },
  async taxonomy(_req: Request, res: Response, next: NextFunction) {
    try {
      const data = await listImprintsAndCategories();
      res.json(data);
    } catch (err) {
      next(err);
    }
  },
};

// 4. AUTHORS CONTROLLERS
export const authorsController = {
  async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const authors = await listAuthorsV1();
      res.json({ authors });
    } catch (err) {
      next(err);
    }
  },
  async detail(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parsePositiveInt(req.params.id, 'ID penulis');
      const author = await getAuthorDetailV1(id);
      res.json({ author });
    } catch (err) {
      next(err);
    }
  },
  async upsertProfile(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const payload = parseBody(upsertAuthorProfileSchema, req.body);
      const profile = await upsertMyAuthorProfile(req.dbUser!.id, payload, req);
      res.json({ profile });
    } catch (err) {
      next(err);
    }
  },
};

// 5. SUBMISSIONS & CURATION CONTROLLERS
export const submissionsController = {
  async list(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const submissions = await listSubmissionsV1({
        id: req.dbUser!.id,
        role: req.dbUser!.role,
      });
      res.json({ submissions });
    } catch (err) {
      next(err);
    }
  },
  async create(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const payload = parseBody(createSubmissionSchema, req.body);
      const created = await createSubmissionV1(
        payload,
        { id: req.dbUser!.id, role: req.dbUser!.role },
        req,
      );
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },
  async addVersion(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const manuscriptId = parsePositiveInt(req.params.id, 'ID naskah');
      const payload = parseBody(addVersionSchema, req.body);
      const result = await addManuscriptVersionV1(
        manuscriptId,
        payload,
        { id: req.dbUser!.id, role: req.dbUser!.role },
        req,
      );
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },
  async addReview(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const manuscriptId = parsePositiveInt(req.params.id, 'ID naskah');
      const payload = parseBody(createReviewSchema, req.body);
      const review = await addEditorialReviewV1(
        manuscriptId,
        payload,
        req.dbUser!.id,
        req,
      );
      res.status(201).json({ review });
    } catch (err) {
      next(err);
    }
  },
  async decide(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const manuscriptId = parsePositiveInt(req.params.id, 'ID naskah');
      const payload = parseBody(createDecisionSchema, req.body);
      const result = await decideManuscriptGradeV1(
        manuscriptId,
        payload,
        req.dbUser!.id,
        req,
      );
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },
  async gradeBConsent(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const manuscriptId = parsePositiveInt(req.params.id, 'ID naskah');
      const payload = parseBody(gradeBConsentV1Schema, req.body);
      const result = await recordGradeBConsentV1(
        manuscriptId,
        payload,
        { id: req.dbUser!.id, role: req.dbUser!.role },
        req,
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
};

// 6. SERVICES & QUOTATIONS CONTROLLERS
export const servicesController = {
  async listCatalog(_req: Request, res: Response, next: NextFunction) {
    try {
      const services = await listServicesAndPackagesV1();
      res.json({ services });
    } catch (err) {
      next(err);
    }
  },
  async listRequests(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const serviceRequests = await listServiceRequestsV1({
        id: req.dbUser!.id,
        role: req.dbUser!.role,
      });
      res.json({ serviceRequests });
    } catch (err) {
      next(err);
    }
  },
  async createRequest(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const payload = parseBody(createServiceRequestV1Schema, req.body);
      const serviceRequest = await createServiceRequestV1(
        payload,
        { id: req.dbUser!.id, role: req.dbUser!.role },
        req,
      );
      res.status(201).json({ serviceRequest });
    } catch (err) {
      next(err);
    }
  },
};

export const quotationsController = {
  async list(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const quotations = await listQuotationsV1({
        id: req.dbUser!.id,
        role: req.dbUser!.role,
      });
      res.json({ quotations });
    } catch (err) {
      next(err);
    }
  },
  async create(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const payload = parseBody(createQuotationV1Schema, req.body);
      const result = await createQuotationV1(payload, req.dbUser!.id, req);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },
  async respond(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const id = parsePositiveInt(req.params.id, 'ID quotation');
      const payload = parseBody(respondQuotationV1Schema, req.body);
      const result = await respondQuotationV1(
        id,
        payload,
        { id: req.dbUser!.id, role: req.dbUser!.role },
        req,
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
};

// 7. ORDERS & PAYMENTS CONTROLLERS
export const ordersController = {
  async getCart(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const cartData = await getActiveCartV1(req.dbUser!.id);
      res.json(cartData);
    } catch (err) {
      next(err);
    }
  },
  async upsertCartItem(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const payload = parseBody(cartItemSchema, req.body);
      const cartData = await upsertCartItemV1(req.dbUser!.id, payload);
      res.json(cartData);
    } catch (err) {
      next(err);
    }
  },
  async list(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const orders = await listOrdersV1({
        id: req.dbUser!.id,
        role: req.dbUser!.role,
      });
      res.json({ orders });
    } catch (err) {
      next(err);
    }
  },
  async create(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const payload = parseBody(createOrderV1Schema, req.body);
      const result = await createOrderV1(payload, req.dbUser!.id, req);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },
  async updateShipment(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const orderId = parsePositiveInt(req.params.id, 'ID pesanan');
      const payload = parseBody(updateShipmentSchema, req.body);
      const shipment = await updateOrderShipmentV1(
        orderId,
        payload,
        req.dbUser!.id,
        req,
      );
      res.json({ shipment });
    } catch (err) {
      next(err);
    }
  },
};

export const paymentsController = {
  async listInvoices(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const invoices = await listInvoicesAndPaymentsV1({
        id: req.dbUser!.id,
        role: req.dbUser!.role,
      });
      res.json({ invoices });
    } catch (err) {
      next(err);
    }
  },
  async submitForInvoice(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const invoiceId = parsePositiveInt(req.params.invoiceId, 'ID invoice');
      const payload = parseBody(submitPaymentV1Schema, req.body);
      const result = await submitPaymentForInvoiceV1(
        invoiceId,
        payload,
        { id: req.dbUser!.id, role: req.dbUser!.role },
        req,
      );
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },
  async verify(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const paymentId = parseUuidParam(req.params.paymentId, 'ID pembayaran');
      const payload = parseBody(verifyPaymentV1Schema, req.body);
      const result = await verifyPaymentByIdV1(
        paymentId,
        payload,
        req.dbUser!.id,
        req,
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
};

// 8. CMS, NOTIFICATIONS & AUDIT CONTROLLERS
export const cmsController = {
  async listArticles(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const includeDrafts = req.query.all === 'true';
      const articles = await listArticlesV1(includeDrafts);
      res.json({ articles });
    } catch (err) {
      next(err);
    }
  },
  async getArticle(req: Request, res: Response, next: NextFunction) {
    try {
      const article = await getArticleBySlugV1(String(req.params.slug || ''), false);
      res.json({ article });
    } catch (err) {
      next(err);
    }
  },
  async createArticle(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const payload = parseBody(createArticleSchema, req.body);
      const article = await createArticleV1(payload, req.dbUser!.id, req);
      res.status(201).json({ article });
    } catch (err) {
      next(err);
    }
  },
  async updateArticle(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const id = parseUuidParam(req.params.id, 'ID artikel');
      const payload = parseBody(updateArticleSchema, req.body);
      const article = await updateArticleV1(id, payload, req.dbUser!.id, req);
      res.json({ article });
    } catch (err) {
      next(err);
    }
  },
  async removeArticle(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const id = parseUuidParam(req.params.id, 'ID artikel');
      const deleted = await softDeleteArticleV1(id, req.dbUser!.id, req);
      res.json({ deleted });
    } catch (err) {
      next(err);
    }
  },
  async listNotifications(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const notifications = await listUserNotificationsV1(req.dbUser!.id);
      res.json({ notifications });
    } catch (err) {
      next(err);
    }
  },
  async markNotificationRead(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const id = parseUuidParam(req.params.id, 'ID notifikasi');
      const notification = await markNotificationReadV1(id, req.dbUser!.id);
      res.json({ notification });
    } catch (err) {
      next(err);
    }
  },
  async listAuditLogs(req: V1AuthRequest, res: Response, next: NextFunction) {
    try {
      const limit = Number(req.query.limit) || 50;
      const auditLogs = await listAuditLogsV1(limit);
      res.json({ auditLogs });
    } catch (err) {
      next(err);
    }
  },
};

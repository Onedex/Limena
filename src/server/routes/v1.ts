import { Router } from 'express';
import {
  authController,
  authorsController,
  booksController,
  cmsController,
  ordersController,
  paymentsController,
  quotationsController,
  rolesController,
  servicesController,
  submissionsController,
  usersController,
} from '../controllers/v1.controllers.ts';
import { createRateLimiter } from '../middleware/security.ts';
import {
  requirePermission,
  requireV1Auth,
  requireV1Role,
} from '../middleware/v1Auth.ts';

export const v1Router = Router();

const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  keyPrefix: 'v1-auth',
});

// 1. Health & Meta
v1Router.get('/health', (_req, res) => {
  res.json({ ok: true, version: 'v1', service: 'limena-api' });
});

// 2. Authentication
v1Router.post('/auth/register', authRateLimiter, authController.register);
v1Router.post('/auth/login', authRateLimiter, authController.login);
v1Router.get('/auth/me', requireV1Auth, authController.me);
v1Router.post('/auth/logout', requireV1Auth, authController.logout);

// 3. User Management (Admin + Self profile access)
v1Router.get('/users', requireV1Auth, requireV1Role(['ADMIN']), usersController.list);
v1Router.get('/users/:id', requireV1Auth, usersController.detail);
v1Router.patch('/users/:id', requireV1Auth, usersController.update);
v1Router.delete('/users/:id', requireV1Auth, requireV1Role(['ADMIN']), usersController.remove);

// 4. Role & Permission Management (RBAC)
v1Router.get('/roles', requireV1Auth, requireV1Role(['ADMIN']), rolesController.list);
v1Router.get('/roles/permissions', requireV1Auth, requireV1Role(['ADMIN']), rolesController.listPermissions);
v1Router.post('/roles', requireV1Auth, requireV1Role(['ADMIN']), rolesController.create);
v1Router.patch(
  '/roles/users/:userId',
  requireV1Auth,
  requireV1Role(['ADMIN']),
  requirePermission('users:manage'),
  rolesController.assignUser,
);

// 5. Book, Imprint & Category Management
v1Router.get('/books/taxonomy', booksController.taxonomy);
v1Router.get('/books', booksController.list);
v1Router.get('/books/:slugOrId', booksController.detail);
v1Router.post('/books', requireV1Auth, requireV1Role(['ADMIN', 'EDITOR']), booksController.create);
v1Router.patch('/books/:id', requireV1Auth, requireV1Role(['ADMIN', 'EDITOR']), booksController.update);
v1Router.delete('/books/:id', requireV1Auth, requireV1Role(['ADMIN']), booksController.remove);

// 6. Author Management
v1Router.get('/authors', authorsController.list);
v1Router.get('/authors/:id', authorsController.detail);
v1Router.put('/authors/profile', requireV1Auth, authorsController.upsertProfile);

// 7. Submissions & Editorial Curation (Limena Pustaka)
v1Router.get('/submissions', requireV1Auth, submissionsController.list);
v1Router.post('/submissions', requireV1Auth, submissionsController.create);
v1Router.post('/submissions/:id/versions', requireV1Auth, submissionsController.addVersion);
v1Router.post(
  '/submissions/:id/reviews',
  requireV1Auth,
  requireV1Role(['ADMIN', 'EDITOR']),
  submissionsController.addReview,
);
v1Router.post(
  '/submissions/:id/decisions',
  requireV1Auth,
  requireV1Role(['ADMIN', 'EDITOR']),
  submissionsController.decide,
);
v1Router.post('/submissions/:id/grade-b-consent', requireV1Auth, submissionsController.gradeBConsent);

// 8. Limena Karya Services & Requests
v1Router.get('/services', servicesController.listCatalog);
v1Router.get('/services/requests', requireV1Auth, servicesController.listRequests);
v1Router.post('/services/requests', requireV1Auth, servicesController.createRequest);

// 9. Quotations Management
v1Router.get('/quotations', requireV1Auth, quotationsController.list);
v1Router.post('/quotations', requireV1Auth, requireV1Role(['ADMIN']), quotationsController.create);
v1Router.post('/quotations/:id/respond', requireV1Auth, quotationsController.respond);

// 10. Cart, Orders & Shipments
v1Router.get('/orders/cart', requireV1Auth, ordersController.getCart);
v1Router.post('/orders/cart', requireV1Auth, ordersController.upsertCartItem);
v1Router.get('/orders', requireV1Auth, ordersController.list);
v1Router.post('/orders', requireV1Auth, ordersController.create);
v1Router.patch(
  '/orders/:id/shipment',
  requireV1Auth,
  requireV1Role(['ADMIN', 'EDITOR']),
  ordersController.updateShipment,
);

// 11. Payments & Invoices
v1Router.get('/payments/invoices', requireV1Auth, paymentsController.listInvoices);
v1Router.post('/payments/invoices/:invoiceId', requireV1Auth, paymentsController.submitForInvoice);
v1Router.patch(
  '/payments/:paymentId/verify',
  requireV1Auth,
  requireV1Role(['ADMIN']),
  paymentsController.verify,
);

// 12. CMS Articles, Notifications & Audit Logs
v1Router.get('/cms/articles', cmsController.listArticles);
v1Router.get('/cms/articles/:slug', cmsController.getArticle);
v1Router.post(
  '/cms/articles',
  requireV1Auth,
  requireV1Role(['ADMIN', 'EDITOR']),
  cmsController.createArticle,
);
v1Router.patch(
  '/cms/articles/:id',
  requireV1Auth,
  requireV1Role(['ADMIN', 'EDITOR']),
  cmsController.updateArticle,
);
v1Router.delete(
  '/cms/articles/:id',
  requireV1Auth,
  requireV1Role(['ADMIN']),
  cmsController.removeArticle,
);
v1Router.get('/notifications', requireV1Auth, cmsController.listNotifications);
v1Router.patch('/notifications/:id/read', requireV1Auth, cmsController.markNotificationRead);
v1Router.get('/audit-logs', requireV1Auth, requireV1Role(['ADMIN']), cmsController.listAuditLogs);

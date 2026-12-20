import { Router } from 'express';
import { requireAuth, requirePermission, type AuthRequest } from '../../middleware/auth.ts';
import { AppError } from '../../lib/errors.ts';
import * as reportsSvc from '../services/analyticsReports.service.ts';
import * as adminSvc from '../services/adminModules.service.ts';

export const reportsRouter = Router();

reportsRouter.use(requireAuth);
reportsRouter.use(requirePermission('services:manage'));

reportsRouter.get('/', async (_req, res, next) => {
  try {
    const data = await reportsSvc.getComprehensiveReports();
    res.json(data);
  } catch (err) {
    next(err);
  }
});

reportsRouter.get('/marketplace', async (_req, res, next) => {
  try {
    const data = await adminSvc.listSalesAndMarketplaceData();
    res.json(data);
  } catch (err) {
    next(err);
  }
});

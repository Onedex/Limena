import { desc, eq, isNull, sql } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import {
  books,
  imprints,
  invoices,
  marketplaceOrders,
  orderItems,
  orders,
  productionJobs,
  royaltyLedger,
  salesChannels,
  users,
} from '../../db/schema.ts';
import { ensureSeeded } from '../../db/seed.ts';

export async function getComprehensiveReports() {
  await ensureSeeded();

  const [
    allBooks,
    allOrders,
    allItems,
    allProductionJobs,
    allRoyaltyEntries,
    allMarketplaceOrders,
    allChannels,
    imprintRows,
  ] = await Promise.all([
    db.select().from(books).where(isNull(books.deletedAt)),
    db.select().from(orders).where(isNull(orders.deletedAt)),
    db.select({
      item: orderItems,
      bookTitle: books.title,
      imprint: books.imprint,
      category: books.category,
    })
      .from(orderItems)
      .innerJoin(books, eq(orderItems.bookId, books.id)),
    db.select().from(productionJobs).where(isNull(productionJobs.deletedAt)),
    db.select().from(royaltyLedger),
    db.select({
      order: marketplaceOrders,
      channelName: salesChannels.name,
      bookTitle: books.title,
      imprint: books.imprint,
    })
      .from(marketplaceOrders)
      .innerJoin(salesChannels, eq(marketplaceOrders.channelId, salesChannels.id))
      .innerJoin(books, eq(marketplaceOrders.bookId, books.id)),
    db.select().from(salesChannels),
    db.select().from(imprints),
  ]);

  // 1. Production Report
  const productionSummary = {
    totalJobs: allProductionJobs.length,
    stages: {
      EDITING: allProductionJobs.filter((j) => j.stage === 'EDITING').length,
      PROOF_REVIEW: allProductionJobs.filter((j) => j.stage === 'PROOF_REVIEW').length,
      PRINTING: allProductionJobs.filter((j) => j.stage === 'PRINTING').length,
      PUBLISHED: allProductionJobs.filter((j) => j.stage === 'PUBLISHED').length,
    },
    jobs: allProductionJobs,
  };

  // 2. Sales Report
  const paidOrders = allOrders.filter(
    (o) => o.status === 'PAID' || o.status === 'COMPLETED' || o.status === 'SHIPPED',
  );
  const totalSalesRevenueIdr = paidOrders.reduce((sum, o) => sum + o.totalIdr, 0);
  const salesSummary = {
    totalOrders: allOrders.length,
    paidOrders: paidOrders.length,
    totalSalesRevenueIdr,
    recentOrders: allOrders.slice(0, 15),
  };

  // 3. Royalty Report
  const totalAccruedRoyaltyIdr = allRoyaltyEntries.reduce((sum, r) => sum + r.royaltyAmountIdr, 0);
  const royaltySummary = {
    totalEntries: allRoyaltyEntries.length,
    totalAccruedRoyaltyIdr,
    entries: allRoyaltyEntries.slice(0, 50),
  };

  // 4. Revenue & Distribution Report
  const directRevenue = paidOrders.reduce((sum, o) => sum + o.totalIdr, 0);
  const marketplaceRevenue = allMarketplaceOrders.reduce((sum, m) => sum + m.order.grossAmountIdr, 0);
  const revenueDistributionSummary = {
    directStoreRevenueIdr: directRevenue,
    marketplaceRevenueIdr: marketplaceRevenue,
    totalCombinedRevenueIdr: directRevenue + marketplaceRevenue,
  };

  // 5. Book Performance (Top Selling Books)
  const bookSalesMap: Record<number, { title: string; units: number; revenueIdr: number }> = {};
  for (const it of allItems) {
    if (!bookSalesMap[it.item.bookId]) {
      bookSalesMap[it.item.bookId] = { title: it.bookTitle, units: 0, revenueIdr: 0 };
    }
    bookSalesMap[it.item.bookId].units += it.item.quantity;
    bookSalesMap[it.item.bookId].revenueIdr += it.item.subtotalIdr;
  }
  const bookPerformance = Object.entries(bookSalesMap)
    .map(([bookId, data]) => ({ bookId: Number(bookId), ...data }))
    .sort((a, b) => b.units - a.units);

  // 6. Imprint Performance
  const imprintMap: Record<string, { units: number; revenueIdr: number }> = {
    PUSTAKA: { units: 0, revenueIdr: 0 },
    KARYA: { units: 0, revenueIdr: 0 },
  };
  for (const it of allItems) {
    const imp = it.imprint || 'PUSTAKA';
    if (!imprintMap[imp]) imprintMap[imp] = { units: 0, revenueIdr: 0 };
    imprintMap[imp].units += it.item.quantity;
    imprintMap[imp].revenueIdr += it.item.subtotalIdr;
  }
  const imprintPerformance = Object.entries(imprintMap).map(([imprint, data]) => ({
    imprint,
    ...data,
  }));

  // 7. Marketplace Performance
  const channelMap: Record<string, { ordersCount: number; grossIdr: number }> = {};
  for (const m of allMarketplaceOrders) {
    const name = m.channelName;
    if (!channelMap[name]) channelMap[name] = { ordersCount: 0, grossIdr: 0 };
    channelMap[name].ordersCount += 1;
    channelMap[name].grossIdr += m.order.grossAmountIdr;
  }
  const marketplacePerformance = Object.entries(channelMap).map(([channel, data]) => ({
    channel,
    ...data,
  }));

  return {
    productionSummary,
    salesSummary,
    royaltySummary,
    revenueDistributionSummary,
    bookPerformance,
    imprintPerformance,
    marketplacePerformance,
  };
}

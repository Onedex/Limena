import React, { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart3,
  BookOpen,
  Briefcase,
  ClipboardCheck,
  Coins,
  CreditCard,
  FileSignature,
  FileText,
  FolderKanban,
  History,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Newspaper,
  Package,
  Printer,
  Settings,
  Shield,
  Store,
  Tags,
  TrendingUp,
  UserCog,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authFetch } from '../lib/firebase';
import { formatIdr } from '../lib/domain';
import {
  ADMIN_MENU_SPECS,
  canAccessAdminMenu,
  type AdminMenuId,
} from '../lib/adminDomain';
import type { SidebarNavItem } from '../components/ds';
import { AuthGate, ErrorState, LoadingState } from '../components/StateViews';
import { AdminLayout, PublicLayout } from '../layouts/Layouts';
import { AdminOverviewCharts } from '../components/admin/AdminCharts';
import {
  AdminAuthorsModule,
  AdminBooksModule,
  AdminCategoriesModule,
  AdminImprintsModule,
} from '../components/admin/AdminCatalogModules';
import {
  AdminProductionModule,
  AdminSubmissionsModule,
} from '../components/admin/AdminEditorialModules';
import {
  AdminClientProjectsContractsModule,
  AdminMarketplaceModule,
  AdminOrdersModule,
  AdminPaymentsModule,
  AdminRoyaltiesModule,
  AdminSalesModule,
} from '../components/admin/AdminKaryaCommerceModules';
import { AdminKaryaServicesPanel } from '../components/admin/AdminKaryaServicesPanel';
import { AdminKaryaWorkflowPanel } from '../components/admin/AdminKaryaWorkflowPanel';
import {
  AdminArticlesModule,
  AdminAuditLogsModule,
  AdminMediaLibraryModule,
  AdminReportsModule,
  AdminRolesModule,
  AdminSettingsModule,
  AdminUsersModule,
} from '../components/admin/AdminCmsSystemModules';

const MENU_ICONS: Record<AdminMenuId, React.ReactNode> = {
  overview: <LayoutDashboard className="h-4 w-4 shrink-0" />,
  books: <BookOpen className="h-4 w-4 shrink-0" />,
  imprints: <Layers className="h-4 w-4 shrink-0" />,
  categories: <Tags className="h-4 w-4 shrink-0" />,
  authors: <Users className="h-4 w-4 shrink-0" />,
  submissions: <FileText className="h-4 w-4 shrink-0" />,
  curation: <ClipboardCheck className="h-4 w-4 shrink-0" />,
  editorial: <BookOpen className="h-4 w-4 shrink-0" />,
  production: <Printer className="h-4 w-4 shrink-0" />,
  services: <Briefcase className="h-4 w-4 shrink-0" />,
  quotations: <FileSignature className="h-4 w-4 shrink-0" />,
  'client-projects': <FolderKanban className="h-4 w-4 shrink-0" />,
  contracts: <FileSignature className="h-4 w-4 shrink-0" />,
  orders: <Package className="h-4 w-4 shrink-0" />,
  payments: <CreditCard className="h-4 w-4 shrink-0" />,
  sales: <TrendingUp className="h-4 w-4 shrink-0" />,
  marketplace: <Store className="h-4 w-4 shrink-0" />,
  royalties: <Coins className="h-4 w-4 shrink-0" />,
  articles: <Newspaper className="h-4 w-4 shrink-0" />,
  media: <ImageIcon className="h-4 w-4 shrink-0" />,
  users: <UserCog className="h-4 w-4 shrink-0" />,
  roles: <Shield className="h-4 w-4 shrink-0" />,
  reports: <BarChart3 className="h-4 w-4 shrink-0" />,
  settings: <Settings className="h-4 w-4 shrink-0" />,
  'audit-logs': <History className="h-4 w-4 shrink-0" />,
};

export function AdminDashboardPage() {
  const { isAuthenticated, dbUser, permissions, loading: authLoading } = useAuth();

  // Strict RBAC filtering: NO bypass for ADMIN role
  const accessibleMenus = useMemo(
    () => ADMIN_MENU_SPECS.filter((m) => canAccessAdminMenu(permissions, m.id)),
    [permissions],
  );

  const [activeMenuId, setActiveMenuId] = useState<AdminMenuId>('overview');

  useEffect(() => {
    if (accessibleMenus.length === 0) return;
    if (!accessibleMenus.some((m) => m.id === activeMenuId)) {
      setActiveMenuId(accessibleMenus[0].id);
    }
  }, [accessibleMenus, activeMenuId]);

  const navItems: SidebarNavItem[] = useMemo(
    () =>
      accessibleMenus.map((m) => ({
        id: m.id,
        label: m.label,
        group: m.group,
        icon: MENU_ICONS[m.id],
      })),
    [accessibleMenus],
  );

  const canReadOverview = permissions.includes('dashboard:read');
  const overviewQuery = useQuery({
    queryKey: ['admin-overview'],
    enabled: Boolean(isAuthenticated && canReadOverview && activeMenuId === 'overview'),
    queryFn: async () => {
      const res = await authFetch('/api/admin/overview');
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal memuat ringkasan dashboard.');
      return data;
    },
  });

  if (authLoading) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-7xl px-4 py-12">
          <LoadingState label="Memuat dashboard administrator..." />
        </div>
      </PublicLayout>
    );
  }

  if (!isAuthenticated) {
    return (
      <PublicLayout>
        <div className="px-4">
          <AuthGate
            title="Dashboard Administrator LIMENA"
            description="Masuk menggunakan akun PT Lintas Menara Nalar yang memiliki permission operasional untuk mengelola katalog buku, kurasi naskah, layanan Limena Karya, transaksi, CMS, dan hak akses pengguna."
          />
        </div>
      </PublicLayout>
    );
  }

  if (accessibleMenus.length === 0) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-xl px-4 py-16">
          <ErrorState
            message={`Akun Anda (${dbUser?.email}, role ${dbUser?.role}) saat ini belum memiliki izin (permission) untuk mengakses modul Dashboard Administrator. Hubungi pengelola role & permission jika Anda memerlukan akses.`}
          />
        </div>
      </PublicLayout>
    );
  }

  const activeSpec =
    accessibleMenus.find((m) => m.id === activeMenuId) ?? accessibleMenus[0];
  const m = overviewQuery.data?.metrics;

  const operationalKpis = [
    { label: 'Total buku', value: m?.totalBooks ?? 0, hint: 'Katalog aktif' },
    { label: 'Total penulis', value: m?.totalAuthors ?? 0, hint: 'Profil terdaftar' },
    { label: 'Naskah masuk', value: m?.incomingManuscripts ?? 0, hint: 'Total pengajuan' },
    { label: 'Naskah menunggu review', value: m?.pendingReviewManuscripts ?? 0, hint: 'Perlu evaluasi', accent: 'text-[#E8A317]' },
    { label: 'Naskah diterima', value: m?.acceptedManuscripts ?? 0, hint: 'Grade A / Terbit', accent: 'text-[#1D4ED8]' },
    { label: 'Proyek penerbitan aktif', value: m?.activeProductionProjects ?? 0, hint: 'Dalam produksi' },
    { label: 'Permintaan layanan', value: m?.serviceRequestsTotal ?? 0, hint: 'Limena Karya' },
    { label: 'Quotation menunggu persetujuan', value: m?.pendingQuotations ?? 0, hint: 'Status terkirim', accent: 'text-[#0D8A6A]' },
  ];

  const commercialKpis = [
    { label: 'Pesanan buku', value: m?.bookOrdersTotal ?? 0, hint: 'Toko buku online' },
    { label: 'Pendapatan', value: formatIdr(m?.totalRevenueIdr ?? 0), hint: 'Invoice lunas & kanal', accent: 'text-[#132A3E]' },
    { label: 'Pembayaran tertunda', value: `${m?.pendingPaymentsCount ?? 0} · ${formatIdr(m?.pendingPaymentsAmountIdr ?? 0)}`, hint: 'Menunggu pelunasan/verifikasi', accent: 'text-[#E85D4A]' },
  ];

  const renderActiveModule = () => {
    switch (activeSpec.id) {
      case 'overview':
        return (
          <div className="space-y-6">
            {overviewQuery.isLoading ? (
              <LoadingState label="Menghitung statistik operasional & grafik..." rows={4} />
            ) : overviewQuery.isError ? (
              <ErrorState message={(overviewQuery.error as Error).message} />
            ) : (
              <>
                <section aria-label="Ringkasan Metrik Utama" className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {operationalKpis.map((card) => (
                      <div
                        key={card.label}
                        className="rounded-lg border border-slate-200 bg-white p-5"
                      >
                        <p className="text-xs font-medium text-slate-500">
                          {card.label}
                        </p>
                        <p
                          className={`mt-1.5 text-2xl font-semibold tabular-nums tracking-tight ${
                            card.accent ?? 'text-[#132A3E]'
                          }`}
                        >
                          {card.value}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {card.hint}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {commercialKpis.map((card) => (
                      <div
                        key={card.label}
                        className="rounded-lg border border-slate-200 bg-white p-5"
                      >
                        <p className="text-xs font-medium text-slate-500">
                          {card.label}
                        </p>
                        <p
                          className={`mt-1.5 text-2xl font-semibold tabular-nums tracking-tight ${
                            card.accent ?? 'text-[#132A3E]'
                          }`}
                        >
                          {card.value}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {card.hint}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {overviewQuery.data?.charts && (
                  <AdminOverviewCharts data={overviewQuery.data.charts} />
                )}
              </>
            )}
          </div>
        );
      case 'books':
        return <AdminBooksModule />;
      case 'imprints':
        return <AdminImprintsModule />;
      case 'categories':
        return <AdminCategoriesModule />;
      case 'authors':
        return <AdminAuthorsModule />;
      case 'submissions':
        return <AdminSubmissionsModule mode="submissions" />;
      case 'curation':
        return <AdminSubmissionsModule mode="curation" />;
      case 'editorial':
        return <AdminSubmissionsModule mode="editorial" />;
      case 'production':
        return <AdminProductionModule />;
      case 'services':
        return <AdminKaryaServicesPanel />;
      case 'quotations':
        return <AdminKaryaWorkflowPanel />;
      case 'client-projects':
        return <AdminClientProjectsContractsModule mode="client-projects" />;
      case 'contracts':
        return <AdminClientProjectsContractsModule mode="contracts" />;
      case 'orders':
        return <AdminOrdersModule />;
      case 'payments':
        return <AdminPaymentsModule />;
      case 'sales':
        return <AdminSalesModule />;
      case 'marketplace':
        return <AdminMarketplaceModule />;
      case 'royalties':
        return <AdminRoyaltiesModule />;
      case 'articles':
        return <AdminArticlesModule />;
      case 'media':
        return <AdminMediaLibraryModule />;
      case 'users':
        return <AdminUsersModule />;
      case 'roles':
        return <AdminRolesModule />;
      case 'reports':
        return <AdminReportsModule />;
      case 'settings':
        return <AdminSettingsModule />;
      case 'audit-logs':
        return <AdminAuditLogsModule />;
      default:
        return null;
    }
  };

  return (
    <AdminLayout
      activeNavId={activeSpec.id}
      onNavSelect={(id) => setActiveMenuId(id as AdminMenuId)}
      navItems={navItems}
      title={activeSpec.label}
      subtitle={`${activeSpec.group} · PT Lintas Menara Nalar`}
      userLabel={`${dbUser?.name} (${dbUser?.role})`}
      breadcrumbs={[
        { label: 'LIMENA', to: '/' },
        { label: 'Admin', to: '/admin' },
        { label: activeSpec.label },
      ]}
    >
      {renderActiveModule()}
    </AdminLayout>
  );
}

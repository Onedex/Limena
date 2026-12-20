import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import { formatIdr } from '../../lib/domain';
import { filterAndPaginateRecords } from '../../lib/adminDomain';
import { Button } from '../ui/button';
import { Input, Label, SelectInput, Textarea } from '../ui/primitives';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { DataTable, Pagination, SearchBar, StatusBadge } from '../ds';
import { DigitalContractViewer } from '../karya/WorkflowAndContract';

export function AdminServicesModule() {
  const queryClient = useQueryClient();
  const [openSvc, setOpenSvc] = useState(false);
  const [editingSvc, setEditingSvc] = useState<any | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Editorial');
  const [summary, setSummary] = useState('');
  const [deliverables, setDeliverables] = useState('');
  const [basePriceIdr, setBasePriceIdr] = useState('5000000');
  const [estimatedDays, setEstimatedDays] = useState('14');
  const [isActive, setIsActive] = useState(true);

  const [pkgTargetSvc, setPkgTargetSvc] = useState<any | null>(null);
  const [pkgCode, setPkgCode] = useState('');
  const [pkgName, setPkgName] = useState('');
  const [pkgTier, setPkgTier] = useState<'STANDARD' | 'PROFESSIONAL' | 'INSTITUTIONAL'>('STANDARD');
  const [pkgPrice, setPkgPrice] = useState('6500000');
  const [pkgDays, setPkgDays] = useState('14');
  const [pkgFeatures, setPkgFeatures] = useState('');

  const query = useQuery({
    queryKey: ['admin-services'],
    queryFn: async () => {
      const res = await authFetch('/api/admin/services');
      if (!res.ok) throw new Error('Gagal memuat layanan.');
      return res.json();
    },
  });

  const saveSvcMutation = useMutation({
    mutationFn: async (e: React.FormEvent) => {
      e.preventDefault();
      const res = await authFetch(
        editingSvc ? `/api/admin/services/${editingSvc.id}` : '/api/admin/services',
        {
          method: editingSvc ? 'PATCH' : 'POST',
          body: JSON.stringify({
            code,
            name,
            category,
            summary,
            deliverables,
            basePriceIdr: Number(basePriceIdr),
            estimatedDays: Number(estimatedDays),
            isActive,
          }),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan layanan.');
      return data;
    },
    onSuccess: () => {
      toast.success('Layanan Limena Karya tersimpan.');
      setOpenSvc(false);
      queryClient.invalidateQueries({ queryKey: ['admin-services'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const addPkgMutation = useMutation({
    mutationFn: async (e: React.FormEvent) => {
      e.preventDefault();
      const res = await authFetch('/api/admin/service-packages', {
        method: 'POST',
        body: JSON.stringify({
          serviceId: pkgTargetSvc.id,
          code: pkgCode,
          name: pkgName,
          tier: pkgTier,
          priceIdr: Number(pkgPrice),
          turnaroundDays: Number(pkgDays),
          featuresSummary: pkgFeatures,
          isActive: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal menambahkan paket.');
      return data;
    },
    onSuccess: () => {
      toast.success('Paket layanan ditambahkan.');
      setPkgTargetSvc(null);
      setPkgCode('');
      setPkgName('');
      setPkgFeatures('');
      queryClient.invalidateQueries({ queryKey: ['admin-services'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deletePkgMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await authFetch(`/api/admin/service-packages/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Gagal menghapus paket.');
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-services'] }),
  });

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Button
          variant="karya"
          onClick={() => {
            setEditingSvc(null);
            setCode('');
            setName('');
            setCategory('Editorial');
            setSummary('');
            setDeliverables('');
            setBasePriceIdr('5000000');
            setEstimatedDays('14');
            setIsActive(true);
            setOpenSvc(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Tambah Layanan
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {(query.data?.services ?? []).map((svc: any) => (
          <div key={svc.id} className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-slate-500">
                  {svc.code} · {svc.category}
                </p>
                <h3 className="font-display text-xl font-medium text-[#132A3E]">
                  {svc.name}
                </h3>
              </div>
              <StatusBadge
                status={svc.isActive ? 'ACTIVE' : 'DRAFT'}
                label={svc.isActive ? 'Aktif' : 'Nonaktif'}
                tone={svc.isActive ? 'karya' : 'neutral'}
              />
            </div>
            <p className="text-xs text-slate-600 line-clamp-2">{svc.summary}</p>
            <p className="text-xs font-mono text-[#132A3E] tabular-nums">
              Mulai {formatIdr(svc.basePriceIdr)} · Estimasi {svc.estimatedDays} hari kerja
            </p>
            {(svc.packages ?? []).length > 0 && (
              <div className="border-t border-slate-100 pt-2 space-y-1.5">
                {svc.packages.map((p: any) => (
                  <div key={p.id} className="flex items-center justify-between text-xs bg-slate-50 rounded px-2.5 py-1.5">
                    <span>
                      <strong className="text-[#132A3E]">{p.name}</strong> ({p.tier}) — {formatIdr(p.priceIdr)}
                    </span>
                    <button
                      type="button"
                      onClick={() => deletePkgMutation.mutate(p.id)}
                      className="text-slate-400 hover:text-[#E85D4A] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="flex gap-2 pt-1">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setEditingSvc(svc);
                  setCode(svc.code);
                  setName(svc.name);
                  setCategory(svc.category);
                  setSummary(svc.summary);
                  setDeliverables(svc.deliverables);
                  setBasePriceIdr(String(svc.basePriceIdr));
                  setEstimatedDays(String(svc.estimatedDays));
                  setIsActive(Boolean(svc.isActive));
                  setOpenSvc(true);
                }}
              >
                Edit Layanan
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setPkgTargetSvc(svc)}>
                + Tambah Paket
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={openSvc} onOpenChange={setOpenSvc}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSvc ? 'Edit Layanan' : 'Tambah Layanan'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => saveSvcMutation.mutate(e)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Kode</Label>
                <Input required value={code} onChange={(e) => setCode(e.target.value)} />
              </div>
              <div>
                <Label>Kategori</Label>
                <Input required value={category} onChange={(e) => setCategory(e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Nama Layanan</Label>
              <Input required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Tarif Dasar (IDR)</Label>
                <Input type="number" required value={basePriceIdr} onChange={(e) => setBasePriceIdr(e.target.value)} />
              </div>
              <div>
                <Label>Estimasi Hari</Label>
                <Input type="number" required value={estimatedDays} onChange={(e) => setEstimatedDays(e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Ringkasan</Label>
              <Textarea required rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} />
            </div>
            <div>
              <Label>Output / Deliverables</Label>
              <Textarea required rows={2} value={deliverables} onChange={(e) => setDeliverables(e.target.value)} />
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
              Layanan aktif ditawarkan
            </label>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpenSvc(false)}>Batal</Button>
              <Button type="submit" variant="karya" disabled={saveSvcMutation.isPending}>Simpan</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(pkgTargetSvc)} onOpenChange={(o) => !o && setPkgTargetSvc(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Paket: {pkgTargetSvc?.name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => addPkgMutation.mutate(e)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Kode Paket</Label>
                <Input required value={pkgCode} onChange={(e) => setPkgCode(e.target.value)} placeholder="EDT-PRO" />
              </div>
              <div>
                <Label>Tier</Label>
                <SelectInput value={pkgTier} onChange={(e) => setPkgTier(e.target.value as any)}>
                  <option value="STANDARD">STANDARD</option>
                  <option value="PROFESSIONAL">PROFESSIONAL</option>
                  <option value="INSTITUTIONAL">INSTITUTIONAL</option>
                </SelectInput>
              </div>
            </div>
            <div>
              <Label>Nama Paket</Label>
              <Input required value={pkgName} onChange={(e) => setPkgName(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Harga Paket (IDR)</Label>
                <Input type="number" required value={pkgPrice} onChange={(e) => setPkgPrice(e.target.value)} />
              </div>
              <div>
                <Label>Durasi (Hari)</Label>
                <Input type="number" required value={pkgDays} onChange={(e) => setPkgDays(e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Ringkasan Fitur Paket</Label>
              <Textarea required rows={2} value={pkgFeatures} onChange={(e) => setPkgFeatures(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setPkgTargetSvc(null)}>Batal</Button>
              <Button type="submit" variant="karya" disabled={addPkgMutation.isPending}>Tambah Paket</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AdminQuotationsModule() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [quoTarget, setQuoTarget] = useState<any | null>(null);
  const [amountIdr, setAmountIdr] = useState('12000000');
  const [estimatedDays, setEstimatedDays] = useState('21');
  const [scopeSummary, setScopeSummary] = useState('');

  const query = useQuery({
    queryKey: ['admin-quotations'],
    queryFn: async () => {
      const res = await authFetch('/api/admin/quotations');
      if (!res.ok) throw new Error('Gagal memuat permintaan & quotation.');
      return res.json();
    },
  });

  const sendQuoMutation = useMutation({
    mutationFn: async () => {
      const res = await authFetch('/api/admin/quotations', {
        method: 'POST',
        body: JSON.stringify({
          serviceRequestId: quoTarget.id,
          amountIdr: Number(amountIdr),
          estimatedDays: Number(estimatedDays),
          scopeSummary,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal mengirim quotation.');
      return data;
    },
    onSuccess: () => {
      toast.success('Quotation resmi diterbitkan.');
      setQuoTarget(null);
      queryClient.invalidateQueries({ queryKey: ['admin-quotations'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const issueContractMutation = useMutation({
    mutationFn: async (srId: number) => {
      const res = await authFetch(`/api/admin/service-requests/${srId}/issue-contract-invoice`, {
        method: 'POST',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal menerbitkan kontrak.');
      return data;
    },
    onSuccess: () => {
      toast.success('Kontrak, proyek klien, dan invoice berhasil diterbitkan.');
      queryClient.invalidateQueries({ queryKey: ['admin-quotations'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const requests = (query.data?.serviceRequests ?? []).filter((r: any) =>
    `${r.code} ${r.projectTitle} ${r.customerName} ${r.serviceName}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <SearchBar value={search} onChange={setSearch} placeholder="Cari proyek, pelanggan, atau kode permintaan..." className="max-w-sm" />
      <DataTable
        loading={query.isLoading}
        data={requests}
        rowKey={(sr: any) => sr.id}
        columns={[
          { key: 'code', header: 'Kode', render: (sr: any) => <span className="font-mono text-xs">{sr.code}</span> },
          {
            key: 'project',
            header: 'Proyek & Klien',
            render: (sr: any) => (
              <div>
                <p className="font-semibold text-[#132A3E]">{sr.projectTitle}</p>
                <p className="text-xs text-slate-500">{sr.serviceName} · {sr.customerName}</p>
              </div>
            ),
          },
          {
            key: 'quo',
            header: 'Quotation Terakhir',
            align: 'right',
            render: (sr: any) => {
              const latest = sr.quotations?.[0];
              return latest ? (
                <div className="font-mono text-xs">
                  <p className="font-semibold">{formatIdr(latest.amountIdr)}</p>
                  <p className="text-slate-500">{latest.status}</p>
                </div>
              ) : (
                <span className="text-xs text-slate-400">Belum ada</span>
              );
            },
          },
          { key: 'status', header: 'Status', render: (sr: any) => <StatusBadge status={sr.status} /> },
          {
            key: 'actions',
            header: 'Aksi',
            align: 'right',
            render: (sr: any) => (
              <div className="flex justify-end gap-2">
                {(sr.status === 'REQUESTED' || sr.status === 'UNDER_REVIEW') && (
                  <Button
                    size="sm"
                    variant="karya"
                    onClick={() => {
                      setQuoTarget(sr);
                      setAmountIdr(String(sr.basePriceIdr || 5000000));
                      setScopeSummary(`Lingkup layanan ${sr.serviceName} untuk ${sr.projectTitle}.`);
                    }}
                  >
                    Buat Quotation
                  </Button>
                )}
                {sr.status === 'QUOTATION_APPROVED' && (
                  <Button
                    size="sm"
                    variant="pustaka"
                    onClick={() => issueContractMutation.mutate(sr.id)}
                  >
                    Terbitkan Kontrak & Invoice
                  </Button>
                )}
              </div>
            ),
          },
        ]}
      />

      <Dialog open={Boolean(quoTarget)} onOpenChange={(o) => !o && setQuoTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Buat Quotation: {quoTarget?.projectTitle}</DialogTitle>
            <DialogDescription>Penawaran akan dikirim ke Portal Pelanggan.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Nominal (IDR)</Label>
                <Input type="number" value={amountIdr} onChange={(e) => setAmountIdr(e.target.value)} />
              </div>
              <div>
                <Label>Estimasi Hari</Label>
                <Input type="number" value={estimatedDays} onChange={(e) => setEstimatedDays(e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Lingkup Pekerjaan</Label>
              <Textarea rows={4} value={scopeSummary} onChange={(e) => setScopeSummary(e.target.value)} />
            </div>
            <Button variant="karya" className="w-full" onClick={() => sendQuoMutation.mutate()} disabled={sendQuoMutation.isPending}>
              Kirim Quotation
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AdminClientProjectsContractsModule({
  mode,
}: {
  mode: 'client-projects' | 'contracts';
}) {
  const queryClient = useQueryClient();
  const [viewContract, setViewContract] = useState<any | null>(null);
  const query = useQuery({
    queryKey: ['admin-projects-contracts'],
    queryFn: async () => {
      const res = await authFetch('/api/admin/client-projects');
      if (!res.ok) throw new Error('Gagal memuat data proyek & kontrak.');
      return res.json();
    },
  });

  const updateProjectMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await authFetch(`/api/admin/client-projects/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Gagal memperbarui status proyek.');
    },
    onSuccess: () => {
      toast.success('Status proyek pelanggan diperbarui.');
      queryClient.invalidateQueries({ queryKey: ['admin-projects-contracts'] });
    },
  });

  const updateContractMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await authFetch(`/api/admin/contracts/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Gagal memperbarui status kontrak.');
    },
    onSuccess: () => {
      toast.success('Status kontrak diperbarui.');
      queryClient.invalidateQueries({ queryKey: ['admin-projects-contracts'] });
    },
  });

  if (mode === 'client-projects') {
    return (
      <DataTable
        loading={query.isLoading}
        data={query.data?.projects ?? []}
        rowKey={(p: any) => p.id}
        emptyTitle="Belum ada proyek pelanggan aktif"
        columns={[
          { key: 'code', header: 'Kode', render: (p: any) => <span className="font-mono text-xs">{p.code}</span> },
          {
            key: 'title',
            header: 'Proyek & Klien',
            render: (p: any) => (
              <div>
                <p className="font-semibold text-[#132A3E]">{p.title}</p>
                <p className="text-xs text-slate-500">{p.customerName} · Ref {p.requestCode}</p>
              </div>
            ),
          },
          { key: 'status', header: 'Status', render: (p: any) => <StatusBadge status={p.status} /> },
          {
            key: 'actions',
            header: 'Ubah Status',
            align: 'right',
            render: (p: any) => (
              <SelectInput
                value={p.status}
                onChange={(e) => updateProjectMutation.mutate({ id: p.id, status: e.target.value })}
                className="h-8 text-xs w-36 ml-auto"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="ON_HOLD">ON_HOLD</option>
                <option value="COMPLETED">COMPLETED</option>
              </SelectInput>
            ),
          },
        ]}
      />
    );
  }

  return (
    <>
      <DataTable
        loading={query.isLoading}
        data={query.data?.contracts ?? []}
        rowKey={(c: any) => c.id}
        emptyTitle="Belum ada kontrak diterbitkan"
        columns={[
          { key: 'code', header: 'Nomor Kontrak', render: (c: any) => <span className="font-mono text-xs whitespace-nowrap">{c.code}</span> },
          {
            key: 'title',
            header: 'Judul & Pihak',
            render: (c: any) => (
              <div>
                <p className="font-semibold text-[#132A3E]">{c.title}</p>
                <p className="text-xs text-slate-500">
                  {c.partyName} · {c.type}
                  {c.isGhostwriting ? ' · Ghostwriting' : ''}
                </p>
              </div>
            ),
          },
          {
            key: 'value',
            header: 'Nilai / Royalti',
            align: 'right',
            render: (c: any) => (
              <span className="font-mono text-xs whitespace-nowrap">
                {c.totalValueIdr ? formatIdr(c.totalValueIdr) : `${c.royaltyPct || 15}% royalti`}
              </span>
            ),
          },
          { key: 'status', header: 'Status', render: (c: any) => <StatusBadge status={c.status} /> },
          {
            key: 'actions',
            header: 'Aksi',
            align: 'right',
            render: (c: any) => (
              <div className="flex items-center justify-end gap-2 whitespace-nowrap">
                <Button size="sm" variant="outline" onClick={() => setViewContract(c)}>
                  Lihat
                </Button>
                <SelectInput
                  value={c.status}
                  onChange={(e) => updateContractMutation.mutate({ id: c.id, status: e.target.value })}
                  className="h-8 text-xs w-32"
                >
                  <option value="DRAFT">DRAFT</option>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="TERMINATED">TERMINATED</option>
                </SelectInput>
              </div>
            ),
          },
        ]}
      />

      <Dialog open={Boolean(viewContract)} onOpenChange={(o) => !o && setViewContract(null)}>
        <DialogContent className="max-w-4xl max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{viewContract?.title}</DialogTitle>
            <DialogDescription>
              Nomor: <span className="font-mono">{viewContract?.code}</span> · Pihak: {viewContract?.partyName} · Status: {viewContract?.approvalStatus} / {viewContract?.status}
            </DialogDescription>
          </DialogHeader>
          {viewContract && <DigitalContractViewer contract={viewContract} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

export function AdminOrdersModule() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [shipTarget, setShipTarget] = useState<any | null>(null);
  const [courier, setCourier] = useState('JNE Reguler');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [shipStatus, setShipStatus] = useState<'PREPARING' | 'SHIPPED' | 'DELIVERED'>('SHIPPED');

  const query = useQuery({
    queryKey: ['admin-orders'],
    queryFn: async () => {
      const res = await authFetch('/api/admin/orders');
      if (!res.ok) throw new Error('Gagal memuat pesanan.');
      return res.json();
    },
  });

  const saveShipMutation = useMutation({
    mutationFn: async () => {
      const res = await authFetch(`/api/admin/orders/${shipTarget.id}/shipment`, {
        method: 'PUT',
        body: JSON.stringify({ courier, trackingNumber: trackingNumber || null, status: shipStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan pengiriman.');
      return data;
    },
    onSuccess: () => {
      toast.success('Informasi pengiriman pesanan diperbarui.');
      setShipTarget(null);
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const paged = useMemo(
    () =>
      filterAndPaginateRecords(query.data?.orders ?? [], {
        search,
        searchFields: [(o: any) => o.code, (o: any) => o.recipientName, (o: any) => o.customerEmail],
        page,
        pageSize: 8,
      }),
    [query.data?.orders, search, page],
  );

  return (
    <div className="space-y-5">
      <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Cari kode pesanan atau penerima..." className="max-w-sm" />
      <DataTable
        loading={query.isLoading}
        data={paged.items}
        rowKey={(o: any) => o.id}
        emptyTitle="Belum ada pesanan toko buku"
        columns={[
          { key: 'code', header: 'Pesanan', render: (o: any) => <span className="font-mono text-xs">{o.code}</span> },
          {
            key: 'recipient',
            header: 'Penerima & Alamat',
            render: (o: any) => (
              <div>
                <p className="font-semibold text-[#132A3E]">{o.recipientName}</p>
                <p className="text-xs text-slate-500 line-clamp-1">{o.shippingAddress}</p>
              </div>
            ),
          },
          { key: 'total', header: 'Total', align: 'right', render: (o: any) => <span className="font-semibold tabular-nums">{formatIdr(o.totalIdr)}</span> },
          { key: 'status', header: 'Status', render: (o: any) => <StatusBadge status={o.status} /> },
          {
            key: 'actions',
            header: 'Pengiriman',
            align: 'right',
            render: (o: any) => (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setShipTarget(o);
                  setCourier(o.shipment?.courier || 'JNE Reguler');
                  setTrackingNumber(o.shipment?.trackingNumber || '');
                  setShipStatus((o.shipment?.status as any) || 'SHIPPED');
                }}
              >
                {o.shipment?.trackingNumber ? `Resi: ${o.shipment.trackingNumber}` : 'Atur Pengiriman'}
              </Button>
            ),
          },
        ]}
      />
      <Pagination currentPage={paged.page} totalPages={paged.totalPages} totalItems={paged.total} onPageChange={setPage} />

      <Dialog open={Boolean(shipTarget)} onOpenChange={(o) => !o && setShipTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pengiriman Pesanan: {shipTarget?.code}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Kurir</Label>
              <Input value={courier} onChange={(e) => setCourier(e.target.value)} />
            </div>
            <div>
              <Label>Nomor Resi</Label>
              <Input value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} placeholder="JNE123456789" />
            </div>
            <div>
              <Label>Status Pengiriman</Label>
              <SelectInput value={shipStatus} onChange={(e) => setShipStatus(e.target.value as any)}>
                <option value="PREPARING">Disiapkan</option>
                <option value="SHIPPED">Dikirim</option>
                <option value="DELIVERED">Diterima</option>
              </SelectInput>
            </div>
            <Button variant="pustaka" className="w-full" onClick={() => saveShipMutation.mutate()} disabled={saveShipMutation.isPending}>
              Simpan Pengiriman
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AdminPaymentsModule() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const query = useQuery({
    queryKey: ['admin-payments'],
    queryFn: async () => {
      const res = await authFetch('/api/admin/payments');
      if (!res.ok) throw new Error('Gagal memuat daftar invoice.');
      return res.json();
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async ({ id, decision }: { id: number; decision: 'APPROVE' | 'REJECT' }) => {
      const res = await authFetch(`/api/admin/invoices/${id}/verify`, {
        method: 'PATCH',
        body: JSON.stringify({ decision }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal memverifikasi.');
      return data;
    },
    onSuccess: () => {
      toast.success('Status pembayaran diperbarui.');
      queryClient.invalidateQueries({ queryKey: ['admin-payments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const rows = (query.data?.invoices ?? []).filter((inv: any) => {
    if (statusFilter !== 'ALL' && inv.status !== statusFilter) return false;
    return `${inv.code} ${inv.customerName} ${inv.paymentReference || ''}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-2.5">
        <SearchBar value={search} onChange={setSearch} placeholder="Cari kode invoice atau pelanggan..." className="sm:max-w-sm" />
        <SelectInput value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-10 sm:w-52 text-xs">
          <option value="ALL">Semua Status</option>
          <option value="UNPAID">Belum Dibayar</option>
          <option value="AWAITING_VERIFICATION">Menunggu Verifikasi</option>
          <option value="PAID">Lunas</option>
          <option value="REJECTED">Ditolak</option>
        </SelectInput>
      </div>

      <DataTable
        loading={query.isLoading}
        data={rows}
        rowKey={(i: any) => i.id}
        columns={[
          { key: 'code', header: 'Invoice', render: (i: any) => <span className="font-mono text-xs">{i.code}</span> },
          {
            key: 'customer',
            header: 'Pelanggan & Sumber',
            render: (i: any) => (
              <div>
                <p className="font-semibold text-[#132A3E]">{i.customerName}</p>
                <p className="text-xs text-slate-500">{i.sourceType} · Ref: {i.paymentReference || '-'}</p>
              </div>
            ),
          },
          { key: 'amount', header: 'Nominal', align: 'right', render: (i: any) => <span className="font-semibold tabular-nums">{formatIdr(i.amountIdr)}</span> },
          { key: 'status', header: 'Status', render: (i: any) => <StatusBadge status={i.status} /> },
          {
            key: 'actions',
            header: 'Verifikasi',
            align: 'right',
            render: (i: any) =>
              i.status !== 'PAID' ? (
                <div className="flex justify-end gap-1.5">
                  <Button size="sm" variant="karya" onClick={() => verifyMutation.mutate({ id: i.id, decision: 'APPROVE' })}>
                    Verifikasi Lunas
                  </Button>
                  {i.status === 'AWAITING_VERIFICATION' && (
                    <Button size="sm" variant="destructive" onClick={() => verifyMutation.mutate({ id: i.id, decision: 'REJECT' })}>
                      Tolak
                    </Button>
                  )}
                </div>
              ) : (
                <span className="text-xs font-mono text-[#0D8A6A]">Terverifikasi</span>
              ),
          },
        ]}
      />
    </div>
  );
}

export function AdminSalesModule() {
  const query = useQuery({
    queryKey: ['admin-sales'],
    queryFn: async () => {
      const res = await authFetch('/api/admin/sales');
      if (!res.ok) throw new Error('Gagal memuat laporan penjualan.');
      return res.json();
    },
  });

  const sum = query.data?.summary;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Penjualan Web Langsung', value: formatIdr(sum?.directRevenueIdr ?? 0) },
          { label: 'Penjualan Marketplace', value: formatIdr(sum?.marketplaceRevenueIdr ?? 0) },
          { label: 'Total Omzet Buku', value: formatIdr(sum?.combinedBookSalesIdr ?? 0) },
          { label: 'Total Unit Terjual', value: `${sum?.totalUnitsSold ?? 0} eks` },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-xs text-slate-500">{kpi.label}</p>
            <p className="mt-1 text-xl font-semibold text-[#132A3E] tabular-nums">{kpi.value}</p>
          </div>
        ))}
      </div>

      <DataTable
        loading={query.isLoading}
        data={query.data?.books ?? []}
        rowKey={(b: any) => b.id}
        columns={[
          { key: 'title', header: 'Judul Buku', render: (b: any) => <span className="font-semibold text-[#132A3E]">{b.title}</span> },
          { key: 'imprint', header: 'Imprint', render: (b: any) => <span className="font-mono text-xs">{b.imprint}</span> },
          { key: 'price', header: 'Harga', align: 'right', render: (b: any) => formatIdr(b.priceIdr) },
          { key: 'sold', header: 'Terjual', align: 'right', sortValue: (b: any) => b.salesCount, render: (b: any) => `${b.salesCount} eks` },
          { key: 'est', header: 'Estimasi Omzet', align: 'right', render: (b: any) => <strong>{formatIdr(b.priceIdr * b.salesCount)}</strong> },
        ]}
      />
    </div>
  );
}

export function AdminMarketplaceModule() {
  const queryClient = useQueryClient();
  const [openCh, setOpenCh] = useState(false);
  const [chCode, setChCode] = useState('');
  const [chName, setChName] = useState('');
  const [chType, setChType] = useState<'DIRECT' | 'MARKETPLACE' | 'DISTRIBUTOR'>('MARKETPLACE');
  const [chComm, setChComm] = useState('12');

  const [openOrd, setOpenOrd] = useState(false);
  const [ordChannelId, setOrdChannelId] = useState('');
  const [ordRef, setOrdRef] = useState('');
  const [ordBookId, setOrdBookId] = useState('');
  const [ordQty, setOrdQty] = useState('1');
  const [ordGross, setOrdGross] = useState('145000');

  const query = useQuery({
    queryKey: ['admin-marketplace'],
    queryFn: async () => {
      const res = await authFetch('/api/admin/marketplace');
      if (!res.ok) throw new Error('Gagal memuat data marketplace.');
      return res.json();
    },
  });

  const createChMutation = useMutation({
    mutationFn: async (e: React.FormEvent) => {
      e.preventDefault();
      const res = await authFetch('/api/admin/marketplace/channels', {
        method: 'POST',
        body: JSON.stringify({
          code: chCode,
          name: chName,
          channelType: chType,
          commissionPct: Number(chComm),
          isActive: true,
        }),
      });
      if (!res.ok) throw new Error('Gagal menambahkan kanal.');
    },
    onSuccess: () => {
      toast.success('Kanal penjualan ditambahkan.');
      setOpenCh(false);
      setChCode('');
      setChName('');
      queryClient.invalidateQueries({ queryKey: ['admin-marketplace'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const createOrdMutation = useMutation({
    mutationFn: async (e: React.FormEvent) => {
      e.preventDefault();
      const res = await authFetch('/api/admin/marketplace/orders', {
        method: 'POST',
        body: JSON.stringify({
          channelId: ordChannelId,
          externalOrderRef: ordRef,
          bookId: Number(ordBookId),
          quantity: Number(ordQty),
          grossAmountIdr: Number(ordGross),
          orderDate: new Date().toISOString().slice(0, 10),
          status: 'SETTLED',
        }),
      });
      if (!res.ok) throw new Error('Gagal mencatat transaksi marketplace.');
    },
    onSuccess: () => {
      toast.success('Order marketplace tercatat & royalti otomatis diperbarui.');
      setOpenOrd(false);
      setOrdRef('');
      queryClient.invalidateQueries({ queryKey: ['admin-marketplace'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-medium text-[#132A3E]">Kanal Penjualan & Distribusi</h3>
          <Button size="sm" variant="pustaka" onClick={() => setOpenCh(true)}>
            <Plus className="h-3.5 w-3.5" />
            Tambah Kanal
          </Button>
        </div>
        <DataTable
          loading={query.isLoading}
          data={query.data?.channels ?? []}
          rowKey={(c: any) => c.id}
          columns={[
            { key: 'name', header: 'Kanal', render: (c: any) => <span className="font-semibold text-[#132A3E]">{c.name} <span className="font-mono text-xs text-slate-400">({c.code})</span></span> },
            { key: 'type', header: 'Tipe', render: (c: any) => <span className="font-mono text-xs">{c.channelType}</span> },
            { key: 'comm', header: 'Komisi', align: 'right', render: (c: any) => <span className="font-mono text-xs">{c.commissionPct}%</span> },
            { key: 'status', header: 'Status', render: (c: any) => <StatusBadge status={c.isActive ? 'ACTIVE' : 'DRAFT'} label={c.isActive ? 'Aktif' : 'Nonaktif'} tone={c.isActive ? 'karya' : 'neutral'} /> },
          ]}
        />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-medium text-[#132A3E]">Transaksi Marketplace Eksternal</h3>
          <Button
            size="sm"
            variant="karya"
            onClick={() => {
              setOrdChannelId(query.data?.channels?.[0]?.id ?? '');
              setOrdBookId(String(query.data?.books?.[0]?.id ?? ''));
              setOpenOrd(true);
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            Catat Order Eksternal
          </Button>
        </div>
        <DataTable
          loading={query.isLoading}
          data={query.data?.marketplaceOrders ?? []}
          rowKey={(o: any) => o.id}
          columns={[
            { key: 'ref', header: 'Referensi', render: (o: any) => <span className="font-mono text-xs">{o.externalOrderRef}</span> },
            { key: 'ch', header: 'Kanal', render: (o: any) => o.channelName },
            { key: 'book', header: 'Buku', render: (o: any) => o.bookTitle },
            { key: 'qty', header: 'Unit', align: 'right', render: (o: any) => `${o.quantity} eks` },
            { key: 'gross', header: 'Nilai Bruto', align: 'right', render: (o: any) => formatIdr(o.grossAmountIdr) },
            { key: 'date', header: 'Tanggal', render: (o: any) => <span className="font-mono text-xs">{o.orderDate}</span> },
          ]}
        />
      </section>

      <Dialog open={openCh} onOpenChange={setOpenCh}>
        <DialogContent>
          <DialogHeader><DialogTitle>Tambah Kanal Distribusi</DialogTitle></DialogHeader>
          <form onSubmit={(e) => createChMutation.mutate(e)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Kode Kanal</Label><Input required value={chCode} onChange={(e) => setChCode(e.target.value)} placeholder="SHOPEE" /></div>
              <div><Label>Komisi (%)</Label><Input type="number" min={0} max={60} value={chComm} onChange={(e) => setChComm(e.target.value)} /></div>
            </div>
            <div><Label>Nama Kanal</Label><Input required value={chName} onChange={(e) => setChName(e.target.value)} /></div>
            <div>
              <Label>Tipe Kanal</Label>
              <SelectInput value={chType} onChange={(e) => setChType(e.target.value as any)}>
                <option value="MARKETPLACE">MARKETPLACE</option>
                <option value="DISTRIBUTOR">DISTRIBUTOR</option>
                <option value="DIRECT">DIRECT</option>
              </SelectInput>
            </div>
            <Button type="submit" variant="pustaka" className="w-full">Simpan Kanal</Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={openOrd} onOpenChange={setOpenOrd}>
        <DialogContent>
          <DialogHeader><DialogTitle>Catat Penjualan Eksternal</DialogTitle></DialogHeader>
          <form onSubmit={(e) => createOrdMutation.mutate(e)} className="space-y-4">
            <div>
              <Label>Kanal Penjualan</Label>
              <SelectInput required value={ordChannelId} onChange={(e) => setOrdChannelId(e.target.value)}>
                {(query.data?.channels ?? []).map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </SelectInput>
            </div>
            <div>
              <Label>Judul Buku</Label>
              <SelectInput required value={ordBookId} onChange={(e) => setOrdBookId(e.target.value)}>
                {(query.data?.books ?? []).map((b: any) => (
                  <option key={b.id} value={b.id}>{b.title}</option>
                ))}
              </SelectInput>
            </div>
            <div><Label>Nomor Referensi Order</Label><Input required value={ordRef} onChange={(e) => setOrdRef(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Jumlah Unit</Label><Input type="number" min={1} required value={ordQty} onChange={(e) => setOrdQty(e.target.value)} /></div>
              <div><Label>Total Bruto (IDR)</Label><Input type="number" min={0} required value={ordGross} onChange={(e) => setOrdGross(e.target.value)} /></div>
            </div>
            <Button type="submit" variant="karya" className="w-full">Catat Order</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AdminRoyaltiesModule() {
  const queryClient = useQueryClient();
  const [authorUserId, setAuthorUserId] = useState('');
  const [periodLabel, setPeriodLabel] = useState('Q2 2026');

  const query = useQuery({
    queryKey: ['admin-royalties'],
    queryFn: async () => {
      const res = await authFetch('/api/admin/royalties');
      if (!res.ok) throw new Error('Gagal memuat buku besar royalti.');
      return res.json();
    },
  });

  const payoutMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await authFetch(`/api/admin/royalties/${id}/payout`, { method: 'PATCH' });
      if (!res.ok) throw new Error('Gagal menandai lunas.');
    },
    onSuccess: () => {
      toast.success('Royalti ditandai lunas.');
      queryClient.invalidateQueries({ queryKey: ['admin-royalties'] });
    },
  });

  const createStatementMutation = useMutation({
    mutationFn: async (e: React.FormEvent) => {
      e.preventDefault();
      const res = await authFetch('/api/admin/royalties/statements', {
        method: 'POST',
        body: JSON.stringify({ authorUserId: Number(authorUserId), periodLabel }),
      });
      if (!res.ok) throw new Error('Gagal menerbitkan pernyataan royalti.');
    },
    onSuccess: () => {
      toast.success('Pernyataan royalti diterbitkan.');
      queryClient.invalidateQueries({ queryKey: ['admin-royalties'] });
    },
  });

  const payStatementMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await authFetch(`/api/admin/royalties/statements/${id}/pay`, { method: 'PATCH' });
      if (!res.ok) throw new Error('Gagal melunasi pernyataan royalti.');
    },
    onSuccess: () => {
      toast.success('Pernyataan royalti ditandai lunas.');
      queryClient.invalidateQueries({ queryKey: ['admin-royalties'] });
    },
  });

  return (
    <div className="space-y-8">
      <DataTable
        loading={query.isLoading}
        data={query.data?.entries ?? []}
        rowKey={(r: any) => r.id}
        columns={[
          { key: 'book', header: 'Buku & Penulis', render: (r: any) => <div><p className="font-semibold text-[#132A3E]">{r.bookTitle}</p><p className="text-xs text-slate-500">{r.authorName} · {r.periodMonth}</p></div> },
          { key: 'units', header: 'Unit', align: 'right', render: (r: any) => `${r.unitsSold} eks` },
          { key: 'gross', header: 'Pendapatan', align: 'right', render: (r: any) => formatIdr(r.grossRevenueIdr) },
          { key: 'royalty', header: 'Royalti', align: 'right', render: (r: any) => <strong>{formatIdr(r.royaltyAmountIdr)}</strong> },
          {
            key: 'status',
            header: 'Pencairan',
            align: 'right',
            render: (r: any) =>
              r.payoutStatus === 'ACCRUED' ? (
                <Button size="sm" variant="outline" onClick={() => payoutMutation.mutate(r.id)}>
                  Tandai Cair
                </Button>
              ) : (
                <span className="text-xs font-mono text-[#0D8A6A]">Lunas</span>
              ),
          },
        ]}
      />

      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 rounded-lg border border-slate-200 bg-white p-5">
          <div>
            <h3 className="font-display text-xl font-medium text-[#132A3E]">Terbitkan Pernyataan Royalti</h3>
            <p className="text-xs text-slate-500">Rekap seluruh royalti terutang menjadi dokumen pernyataan resmi.</p>
          </div>
          <form onSubmit={(e) => createStatementMutation.mutate(e)} className="flex flex-wrap gap-2">
            <SelectInput
              required
              value={authorUserId}
              onChange={(e) => setAuthorUserId(e.target.value)}
              className="h-9 text-xs w-52"
            >
              <option value="">Pilih penulis...</option>
              {(query.data?.authors ?? []).map((u: any) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </SelectInput>
            <Input
              required
              value={periodLabel}
              onChange={(e) => setPeriodLabel(e.target.value)}
              className="h-9 text-xs w-32"
              placeholder="Q2 2026"
            />
            <Button type="submit" size="sm" variant="pustaka">Terbitkan</Button>
          </form>
        </div>

        {(query.data?.statements ?? []).length > 0 && (
          <DataTable
            data={query.data.statements}
            rowKey={(s: any) => s.id}
            columns={[
              { key: 'code', header: 'Kode', render: (s: any) => <span className="font-mono text-xs">{s.code}</span> },
              { key: 'author', header: 'Penulis', render: (s: any) => s.authorName },
              { key: 'period', header: 'Periode', render: (s: any) => s.periodLabel },
              { key: 'total', header: 'Total Royalti', align: 'right', render: (s: any) => formatIdr(s.totalRoyaltyIdr) },
              {
                key: 'status',
                header: 'Status',
                align: 'right',
                render: (s: any) =>
                  s.status !== 'PAID' ? (
                    <Button size="sm" variant="karya" onClick={() => payStatementMutation.mutate(s.id)}>Tandai Lunas</Button>
                  ) : (
                    <span className="text-xs font-mono text-[#0D8A6A]">PAID</span>
                  ),
              },
            ]}
          />
        )}
      </section>
    </div>
  );
}

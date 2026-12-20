import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Archive, CheckCircle2, ClipboardCheck, FolderOpen, Plus, Trash2 } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { PRODUCTION_STAGES } from '../../lib/domain';
import { filterAndPaginateRecords } from '../../lib/adminDomain';
import {
  DEFAULT_GRADE_THRESHOLDS,
  EDITORIAL_STATUSES,
  getEditorialStatusMeta,
  mapLegacyStatusToWorkflow,
  type GradeThresholds,
} from '../../lib/editorialDomain';
import { Button } from '../ui/button';
import { Input, Label, SelectInput, Textarea } from '../ui/primitives';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { DataTable, Pagination, SearchBar, StatusBadge } from '../ds';
import { EditorialThresholdsCard } from './EditorialThresholdsCard';
import { EditorialWorkspaceModal } from './EditorialWorkspaceModal';

export function AdminSubmissionsModule({
  mode,
}: {
  mode: 'submissions' | 'curation' | 'editorial';
}) {
  const { hasPermission } = useAuth();
  const canEvaluate = hasPermission('submissions:evaluate');
  const canManageSettings = hasPermission('settings:manage');
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(
    mode === 'curation' ? 'ACTIVE_QUEUE' : 'ALL',
  );
  const [page, setPage] = useState(1);

  const [workspaceId, setWorkspaceId] = useState<number | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<
    'overview' | 'scoring' | 'notes' | 'decision' | 'audit'
  >('overview');

  const query = useQuery({
    queryKey: ['admin-editorial'],
    queryFn: async () => {
      const res = await authFetch('/api/admin/editorial/manuscripts');
      if (!res.ok) throw new Error('Gagal memuat antrean editorial.');
      return res.json();
    },
  });

  const archiveMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await authFetch(`/api/admin/submissions/${id}/archive`, { method: 'PATCH' });
      if (!res.ok) throw new Error('Gagal mengarsipkan naskah.');
    },
    onSuccess: () => {
      toast.success('Naskah diarsipkan.');
      queryClient.invalidateQueries({ queryKey: ['admin-editorial'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const thresholds: GradeThresholds =
    query.data?.thresholds ?? DEFAULT_GRADE_THRESHOLDS;
  const manuscripts: any[] = query.data?.manuscripts ?? [];

  const activeManuscript = useMemo(
    () => manuscripts.find((m) => m.id === workspaceId) ?? null,
    [manuscripts, workspaceId],
  );

  const paged = useMemo(
    () =>
      filterAndPaginateRecords(manuscripts, {
        search,
        searchFields: [
          (s: any) => s.title,
          (s: any) => s.code,
          (s: any) => s.authorName,
          (s: any) => s.genre,
        ],
        predicate: (s: any) => {
          if (statusFilter === 'ALL') return true;
          const canonical = mapLegacyStatusToWorkflow(s.status);
          if (statusFilter === 'ACTIVE_QUEUE') {
            return (
              canonical === 'SUBMITTED' ||
              canonical === 'INITIAL_SCREENING' ||
              canonical === 'UNDER_REVIEW' ||
              canonical === 'RESUBMITTED'
            );
          }
          return canonical === statusFilter;
        },
        page,
        pageSize: 8,
      }),
    [manuscripts, search, statusFilter, page],
  );

  return (
    <div className="space-y-5">
      <EditorialThresholdsCard
        thresholds={thresholds}
        canManage={canManageSettings}
      />

      <div className="flex flex-col sm:flex-row gap-2.5">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Cari kode naskah, judul, genre, atau penulis..."
          className="sm:max-w-sm"
        />
        <SelectInput
          aria-label="Filter status naskah"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 sm:w-64 text-xs"
        >
          <option value="ALL">Semua Status (10 Tahap)</option>
          <option value="ACTIVE_QUEUE">Antrean Aktif (Review &amp; Screening)</option>
          {EDITORIAL_STATUSES.map((st) => (
            <option key={st} value={st}>
              {getEditorialStatusMeta(st).label}
            </option>
          ))}
        </SelectInput>
      </div>

      <DataTable
        loading={query.isLoading}
        data={paged.items}
        rowKey={(s: any) => s.id}
        emptyTitle="Belum ada naskah sesuai filter"
        columns={[
          {
            key: 'code',
            header: 'Kode',
            render: (s: any) => (
              <div className="font-mono text-xs whitespace-nowrap">
                <p className="font-semibold text-[#132A3E]">{s.code}</p>
                <p className="text-[11px] text-slate-400">
                  {s.currentImprint === 'KARYA' ? 'Karya' : 'Pustaka'} · S#{s.reviewCycle || 1}
                </p>
              </div>
            ),
          },
          {
            key: 'title',
            header: 'Judul & Penulis',
            sortValue: (s: any) => s.title,
            render: (s: any) => (
              <div className="min-w-[210px]">
                <p className="font-semibold text-[#132A3E]">{s.title}</p>
                <p className="text-xs text-slate-500">
                  {s.authorName} · {s.genre} · {Number(s.wordCount || 0).toLocaleString('id-ID')} kata
                </p>
                <p className="text-[11px] font-mono text-[#1D4ED8] mt-0.5 tabular-nums">
                  {s.reviews?.length || 0} ulasan · {s.versions?.length || 1} versi · {s.auditLogs?.length || 0} audit
                </p>
              </div>
            ),
          },
          {
            key: 'grade',
            header: 'Grade / Skor',
            render: (s: any) => (
              <div className="font-mono text-xs tabular-nums">
                <p className="font-semibold text-[#132A3E]">
                  {s.grade ? `Grade ${s.grade}` : '—'}
                </p>
                <p className="text-slate-500">
                  {s.editorialScore !== null ? `Skor ${s.editorialScore}` : 'Belum dinilai'}
                </p>
              </div>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            render: (s: any) => {
              const meta = getEditorialStatusMeta(s.status);
              return (
                <StatusBadge
                  status={s.status}
                  label={meta.label}
                  tone={meta.tone}
                />
              );
            },
          },
          {
            key: 'actions',
            header: 'Aksi',
            align: 'right',
            render: (s: any) => (
              <div className="flex flex-nowrap justify-end items-center gap-1.5 whitespace-nowrap">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setWorkspaceTab('overview');
                    setWorkspaceId(s.id);
                  }}
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  Buka
                </Button>
                {canEvaluate && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setWorkspaceTab('scoring');
                        setWorkspaceId(s.id);
                      }}
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      Nilai
                    </Button>
                    <Button
                      size="sm"
                      variant="pustaka"
                      onClick={() => {
                        setWorkspaceTab('decision');
                        setWorkspaceId(s.id);
                      }}
                    >
                      Keputusan
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => archiveMutation.mutate(s.id)}
                      title="Arsipkan naskah"
                    >
                      <Archive className="h-3.5 w-3.5" />
                    </Button>
                  </>
                )}
              </div>
            ),
          },
        ]}
      />

      <Pagination
        currentPage={paged.page}
        totalPages={paged.totalPages}
        totalItems={paged.total}
        onPageChange={setPage}
      />

      {mode === 'editorial' && (
        <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-display text-xl font-medium text-[#132A3E]">
            Riwayat Ulasan 5 Aspek Dewan Redaksi
          </h3>
          <div className="divide-y divide-slate-200">
            {manuscripts
              .flatMap((ms: any) =>
                (ms.reviews ?? []).map((rev: any) => ({
                  ...rev,
                  msTitle: ms.title,
                  msCode: ms.code,
                })),
              )
              .slice(0, 10)
              .map((rev: any) => (
                <div
                  key={rev.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#132A3E]">
                      {rev.msTitle}{' '}
                      <span className="font-mono text-xs font-normal text-slate-400">
                        ({rev.msCode} · Siklus #{rev.reviewCycle || 1})
                      </span>
                    </p>
                    <p className="text-xs text-slate-600 mt-1">{rev.reviewNotes}</p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Editor: {rev.reviewerName}
                    </p>
                  </div>
                  <div className="font-mono text-xs text-[#132A3E] tabular-nums shrink-0 text-right">
                    Skor {rev.weightedScoreDecimal || rev.overallScore}/100
                    <p className="text-[11px] text-slate-500">
                      {rev.weightsSnapshot
                        ? `Sub ${rev.substanceScore} · Str ${rev.structureScore} · Oris ${rev.originalityScore} · Psr ${rev.marketScore} · Kes ${rev.readinessScore}`
                        : `Str ${rev.structureScore} · Oris ${rev.originalityScore} · Psr ${rev.marketScore} (pra-bobot)`}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}

      <EditorialWorkspaceModal
        manuscript={activeManuscript}
        thresholds={thresholds}
        initialTab={workspaceTab}
        onClose={() => setWorkspaceId(null)}
      />
    </div>
  );
}

const STAGE_LABELS: Record<string, string> = {
  EDITING: 'Penyuntingan',
  LAYOUT_TYPESETTING: 'Tata Letak & Typesetting',
  COVER_DESIGN: 'Desain Sampul',
  ISBN_ADMIN: 'Administrasi ISBN',
  PRINTING: 'Percetakan',
  DISTRIBUTION_READY: 'Siap Distribusi',
};

export function AdminProductionModule() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [openCreate, setOpenCreate] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newImprint, setNewImprint] = useState<'PUSTAKA' | 'KARYA'>('PUSTAKA');
  const [newOwnerId, setNewOwnerId] = useState('');
  const [newIsbn, setNewIsbn] = useState('');
  const [newPrintRun, setNewPrintRun] = useState('500');
  const [newNotes, setNewNotes] = useState('');

  const [taskDraftByJob, setTaskDraftByJob] = useState<Record<number, string>>({});

  const query = useQuery({
    queryKey: ['admin-production'],
    queryFn: async () => {
      const res = await authFetch('/api/admin/production');
      if (!res.ok) throw new Error('Gagal memuat lini produksi.');
      return res.json();
    },
  });

  const createJobMutation = useMutation({
    mutationFn: async (e: React.FormEvent) => {
      e.preventDefault();
      const res = await authFetch('/api/admin/production', {
        method: 'POST',
        body: JSON.stringify({
          title: newTitle,
          imprint: newImprint,
          ownerUserId: Number(newOwnerId),
          stage: 'EDITING',
          isbnAssigned: newIsbn || null,
          printRun: newPrintRun ? Number(newPrintRun) : null,
          notes: newNotes || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal membuat proyek produksi.');
      return data;
    },
    onSuccess: () => {
      toast.success('Proyek produksi buku ditambahkan.');
      setOpenCreate(false);
      setNewTitle('');
      setNewIsbn('');
      setNewNotes('');
      queryClient.invalidateQueries({ queryKey: ['admin-production'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const updateJobMutation = useMutation({
    mutationFn: async ({ id, stage, isbnAssigned }: { id: number; stage?: string; isbnAssigned?: string }) => {
      const res = await authFetch(`/api/admin/production/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ stage, isbnAssigned }),
      });
      if (!res.ok) throw new Error('Gagal memperbarui proyek produksi.');
    },
    onSuccess: () => {
      toast.success('Status produksi diperbarui.');
      queryClient.invalidateQueries({ queryKey: ['admin-production'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const addTaskMutation = useMutation({
    mutationFn: async ({ jobId, stage, title }: { jobId: number; stage: string; title: string }) => {
      const res = await authFetch(`/api/admin/production/${jobId}/tasks`, {
        method: 'POST',
        body: JSON.stringify({ stage, title }),
      });
      if (!res.ok) throw new Error('Gagal menambah tugas.');
    },
    onSuccess: (_d, vars) => {
      setTaskDraftByJob((prev) => ({ ...prev, [vars.jobId]: '' }));
      queryClient.invalidateQueries({ queryKey: ['admin-production'] });
    },
  });

  const toggleTaskMutation = useMutation({
    mutationFn: async ({ taskId, status }: { taskId: string; status: 'TODO' | 'DONE' }) => {
      const res = await authFetch(`/api/admin/production/tasks/${taskId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Gagal memperbarui tugas.');
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-production'] }),
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      const res = await authFetch(`/api/admin/production/tasks/${taskId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Gagal menghapus tugas.');
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-production'] }),
  });

  const jobs = (query.data?.jobs ?? []).filter((j: any) => {
    if (stageFilter !== 'ALL' && j.stage !== stageFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${j.title} ${j.code} ${j.ownerName} ${j.isbnAssigned || ''}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Cari proyek, kode, ISBN..." className="sm:max-w-sm" />
          <SelectInput value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className="h-10 sm:w-52 text-xs">
            <option value="ALL">Semua Tahap</option>
            {PRODUCTION_STAGES.map((st) => (
              <option key={st} value={st}>{STAGE_LABELS[st] ?? st}</option>
            ))}
          </SelectInput>
        </div>
        <Button
          variant="pustaka"
          onClick={() => {
            setNewOwnerId(String(query.data?.staffOptions?.[0]?.id ?? ''));
            setOpenCreate(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Proyek Baru
        </Button>
      </div>

      <div className="space-y-4">
        {jobs.map((job: any) => (
          <div key={job.id} className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-mono text-xs text-slate-500">
                  {job.code} · {job.imprint} · Pemilik: {job.ownerName}
                </p>
                <h3 className="font-display text-xl font-medium text-[#132A3E]">
                  {job.title}
                </h3>
                <p className="text-xs text-slate-600 tabular-nums">
                  Progres: <strong>{job.progressPct}%</strong> · ISBN: {job.isbnAssigned || 'Belum ditetapkan'} · Oplah: {job.printRun || '-'} eks
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  aria-label={`ISBN ${job.title}`}
                  placeholder="Isi ISBN..."
                  defaultValue={job.isbnAssigned || ''}
                  onBlur={(e) => {
                    if (e.target.value !== (job.isbnAssigned || '')) {
                      updateJobMutation.mutate({ id: job.id, isbnAssigned: e.target.value });
                    }
                  }}
                  className="h-9 w-40 text-xs font-mono"
                />
                <SelectInput
                  aria-label={`Tahap ${job.title}`}
                  value={job.stage}
                  onChange={(e) => updateJobMutation.mutate({ id: job.id, stage: e.target.value })}
                  className="h-9 w-52 text-xs"
                >
                  {PRODUCTION_STAGES.map((st) => (
                    <option key={st} value={st}>{STAGE_LABELS[st] ?? st}</option>
                  ))}
                </SelectInput>
              </div>
            </div>

            <div className="h-2 w-full rounded bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-[#1D4ED8] transition-all"
                style={{ width: `${job.progressPct}%` }}
              />
            </div>

            <div className="space-y-2 pt-1">
              <p className="text-xs font-semibold text-slate-600">
                Checklist Tugas Produksi ({(job.tasks ?? []).filter((t: any) => t.status === 'DONE').length}/{(job.tasks ?? []).length})
              </p>
              <div className="space-y-1.5">
                {(job.tasks ?? []).map((task: any) => (
                  <div key={task.id} className="flex items-center justify-between gap-3 rounded border border-slate-100 bg-slate-50 px-3 py-2 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        toggleTaskMutation.mutate({
                          taskId: task.id,
                          status: task.status === 'DONE' ? 'TODO' : 'DONE',
                        })
                      }
                      className="flex items-center gap-2 text-left cursor-pointer"
                    >
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 ${
                          task.status === 'DONE' ? 'text-[#0D8A6A]' : 'text-slate-300'
                        }`}
                      />
                      <span className={task.status === 'DONE' ? 'line-through text-slate-400' : 'text-[#132A3E]'}>
                        {task.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Hapus tugas ${task.title}`}
                      onClick={() => deleteTaskMutation.mutate(task.id)}
                      className="text-slate-400 hover:text-[#E85D4A] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const txt = (taskDraftByJob[job.id] ?? '').trim();
                  if (!txt) return;
                  addTaskMutation.mutate({ jobId: job.id, stage: job.stage, title: txt });
                }}
                className="flex gap-2 pt-1"
              >
                <Input
                  placeholder="Tambahkan tugas baru (mis. Proofread Bab 1–4)..."
                  value={taskDraftByJob[job.id] ?? ''}
                  onChange={(e) =>
                    setTaskDraftByJob((prev) => ({ ...prev, [job.id]: e.target.value }))
                  }
                  className="h-9 text-xs"
                />
                <Button type="submit" size="sm" variant="outline">
                  Tambah
                </Button>
              </form>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={openCreate} onOpenChange={setOpenCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Buat Proyek Produksi Buku</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => createJobMutation.mutate(e)} className="space-y-4">
            <div>
              <Label>Judul Buku / Proyek</Label>
              <Input required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Imprint</Label>
                <SelectInput value={newImprint} onChange={(e) => setNewImprint(e.target.value as any)}>
                  <option value="PUSTAKA">Limena Pustaka</option>
                  <option value="KARYA">Limena Karya</option>
                </SelectInput>
              </div>
              <div>
                <Label>Penanggung Jawab</Label>
                <SelectInput required value={newOwnerId} onChange={(e) => setNewOwnerId(e.target.value)}>
                  {(query.data?.staffOptions ?? []).map((u: any) => (
                    <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                  ))}
                </SelectInput>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>ISBN (Opsional)</Label>
                <Input value={newIsbn} onChange={(e) => setNewIsbn(e.target.value)} />
              </div>
              <div>
                <Label>Rencana Cetak (Eks)</Label>
                <Input type="number" value={newPrintRun} onChange={(e) => setNewPrintRun(e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Catatan Produksi</Label>
              <Textarea rows={2} value={newNotes} onChange={(e) => setNewNotes(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpenCreate(false)}>Batal</Button>
              <Button type="submit" variant="pustaka" disabled={createJobMutation.isPending}>Buat Proyek</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

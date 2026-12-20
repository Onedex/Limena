import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  CalendarDays,
  Check,
  Download,
  FileSignature,
  MessageSquareWarning,
} from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import { formatIdr } from '../../lib/domain';
import {
  getBookFormatLabel,
  getProductionStageLabel,
} from '../../lib/authorPortalDomain';
import { Button } from '../ui/button';
import { Textarea } from '../ui/primitives';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { FormField, StatusBadge } from '../ds';
import { EmptyState, ErrorState, LoadingState } from '../StateViews';
import { downloadAuthorFile } from './authorUpload';

function formatDate(v: string | Date | null | undefined) {
  if (!v) return '-';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getApprovalMeta(status: string) {
  switch (status) {
    case 'SIGNED':
      return { label: 'Ditandatangani', tone: 'karya' as const };
    case 'APPROVED':
      return { label: 'Disetujui Penulis', tone: 'karya' as const };
    case 'REVISION_REQUESTED':
      return { label: 'Diminta Revisi', tone: 'gold' as const };
    default:
      return { label: 'Menunggu Persetujuan', tone: 'sky' as const };
  }
}

export function AuthorContractsProductionSection() {
  const queryClient = useQueryClient();
  const [contractModal, setContractModal] = useState<{
    contract: any;
    decision: 'APPROVE' | 'REQUEST_REVISION';
  } | null>(null);
  const [contractNotes, setContractNotes] = useState('');

  const [proofModal, setProofModal] = useState<{
    proof: any;
    decision: 'APPROVED' | 'CHANGES_REQUESTED';
  } | null>(null);
  const [proofFeedback, setProofFeedback] = useState('');

  const query = useQuery({
    queryKey: ['author-portal-contracts-production'],
    queryFn: async () => {
      const res = await authFetch('/api/author-portal/contracts-production');
      if (!res.ok) throw new Error('Gagal memuat kontrak dan progres produksi.');
      return res.json();
    },
  });

  const contractMutation = useMutation({
    mutationFn: async () => {
      if (!contractModal) return;
      const res = await authFetch(
        `/api/author-portal/contracts/${contractModal.contract.id}/respond`,
        {
          method: 'POST',
          body: JSON.stringify({
            decision: contractModal.decision,
            notes: contractNotes,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan respons kontrak.');
      return data;
    },
    onSuccess: () => {
      toast.success('Respons terhadap kontrak berhasil dicatat.');
      setContractModal(null);
      setContractNotes('');
      queryClient.invalidateQueries({
        queryKey: ['author-portal-contracts-production'],
      });
      queryClient.invalidateQueries({ queryKey: ['author-portal-dashboard'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const proofMutation = useMutation({
    mutationFn: async () => {
      if (!proofModal) return;
      const res = await authFetch(
        `/api/author-portal/proofs/${proofModal.proof.id}/respond`,
        {
          method: 'POST',
          body: JSON.stringify({
            decision: proofModal.decision,
            feedback: proofFeedback,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal memproses respons proof.');
      return data;
    },
    onSuccess: () => {
      toast.success('Status persetujuan file proof berhasil diperbarui.');
      setProofModal(null);
      setProofFeedback('');
      queryClient.invalidateQueries({
        queryKey: ['author-portal-contracts-production'],
      });
      queryClient.invalidateQueries({ queryKey: ['author-portal-dashboard'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (query.isLoading) {
    return <LoadingState label="Memuat kontrak dan produksi..." rows={4} />;
  }
  if (query.isError || !query.data) {
    return (
      <ErrorState
        message="Gagal memuat data kontrak dan produksi."
        onRetry={() => query.refetch()}
      />
    );
  }

  const { contracts, productionJobs, publishedBooks } = query.data;

  return (
    <div className="space-y-8">
      {/* Publishing Offers & Contracts */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <FileSignature className="h-5 w-5 text-[#1D4ED8]" />
          <h2 className="font-display text-2xl font-medium text-[#132A3E]">
            Penawaran Penerbitan & Kontrak
          </h2>
        </div>

        {contracts.length === 0 ? (
          <EmptyState
            title="Belum ada kontrak penerbitan"
            description="Penawaran penerbitan dan kontrak akan tampil di sini setelah naskah Anda diterima."
          />
        ) : (
          <div className="space-y-4">
            {contracts.map((ctr: any) => {
              const appMeta = getApprovalMeta(ctr.approvalStatus);
              return (
                <div
                  key={ctr.id}
                  className="rounded-lg border border-slate-200 bg-white p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs text-slate-500">
                        {ctr.code} · {ctr.type}
                      </p>
                      <h3 className="font-display text-xl font-medium text-[#132A3E] mt-0.5">
                        {ctr.title}
                      </h3>
                    </div>
                    <StatusBadge
                      status={ctr.approvalStatus}
                      label={appMeta.label}
                      tone={appMeta.tone}
                    />
                  </div>

                  {ctr.publishingOfferSummary && (
                    <div className="rounded-md border border-[#1D4ED8]/20 bg-[#1D4ED8]/[0.04] p-4 text-sm text-slate-700">
                      <p className="text-xs font-semibold text-[#1D4ED8] mb-1">
                        Ringkasan Penawaran Penerbitan:
                      </p>
                      <p>{ctr.publishingOfferSummary}</p>
                    </div>
                  )}

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {ctr.termsSummary}
                  </p>

                  <div className="flex flex-wrap gap-6 text-xs text-slate-600 border-t border-slate-100 pt-3">
                    {ctr.royaltyPct !== null && ctr.royaltyPct !== undefined && (
                      <span>
                        Royalti kontrak:{' '}
                        <strong className="text-[#132A3E] tabular-nums">
                          {ctr.royaltyPct}%
                        </strong>
                      </span>
                    )}
                    {ctr.signedAt && (
                      <span>Ditandatangani: {formatDate(ctr.signedAt)}</span>
                    )}
                    {ctr.authorApprovedAt && (
                      <span>Disetujui penulis: {formatDate(ctr.authorApprovedAt)}</span>
                    )}
                  </div>

                  {ctr.authorNotes && (
                    <p className="text-xs text-slate-500">
                      Catatan penulis: {ctr.authorNotes}
                    </p>
                  )}

                  {ctr.approvalStatus === 'PENDING' && (
                    <div className="flex flex-wrap gap-2.5 pt-2">
                      <Button
                        size="sm"
                        variant="karya"
                        onClick={() => {
                          setContractModal({ contract: ctr, decision: 'APPROVE' });
                          setContractNotes('');
                        }}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Setujui Kontrak
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setContractModal({
                            contract: ctr,
                            decision: 'REQUEST_REVISION',
                          });
                          setContractNotes('');
                        }}
                      >
                        <MessageSquareWarning className="h-3.5 w-3.5" />
                        Minta Revisi Klausul
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Production Progress, Schedule & Proof Approvals */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-[#1D4ED8]" />
          <h2 className="font-display text-2xl font-medium text-[#132A3E]">
            Progres Produksi, Jadwal & Persetujuan Proof
          </h2>
        </div>

        {productionJobs.length === 0 ? (
          <EmptyState
            title="Belum ada buku dalam tahap produksi"
            description="Setelah kontrak aktif, progres penyuntingan, tata letak, jadwal, dan file proof akan tampil di sini."
          />
        ) : (
          <div className="space-y-5">
            {productionJobs.map((job: any) => (
              <div
                key={job.id}
                className="rounded-lg border border-slate-200 bg-white p-6 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs text-slate-500">
                      {job.code} · {job.imprint}
                    </p>
                    <h3 className="font-display text-2xl font-medium text-[#132A3E]">
                      {job.title}
                    </h3>
                  </div>
                  <div className="text-right space-y-1">
                    <StatusBadge
                      status={job.publicationStatus || 'IN_PRODUCTION'}
                      label={
                        job.publicationStatus === 'PUBLISHED' ||
                        job.stage === 'DISTRIBUTION_READY'
                          ? 'Terbit / Siap Distribusi'
                          : job.publicationStatus === 'PRINTING'
                            ? 'Tahap Percetakan'
                            : 'Dalam Produksi'
                      }
                      tone={
                        job.stage === 'DISTRIBUTION_READY' ? 'karya' : 'pustaka'
                      }
                    />
                    <p className="text-xs text-slate-500 tabular-nums">
                      Tahap: {getProductionStageLabel(job.stage)} ({job.progressPct}%)
                    </p>
                  </div>
                </div>

                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-[#1D4ED8] transition-all"
                    style={{ width: `${job.progressPct}%` }}
                  />
                </div>

                <div className="flex flex-wrap gap-6 text-xs text-slate-600">
                  <span>
                    ISBN:{' '}
                    <strong className="font-mono text-[#132A3E]">
                      {job.isbnAssigned || 'Dalam pengajuan'}
                    </strong>
                  </span>
                  <span className="tabular-nums">
                    Oplah awal:{' '}
                    <strong className="text-[#132A3E]">
                      {job.printRun ? `${job.printRun} eks` : '-'}
                    </strong>
                  </span>
                  <span>
                    Target terbit:{' '}
                    <strong className="text-[#132A3E]">
                      {job.targetPublishDate
                        ? formatDate(job.targetPublishDate)
                        : '-'}
                    </strong>
                  </span>
                </div>

                {/* Milestones Schedule */}
                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <p className="text-xs font-semibold text-[#132A3E]">
                    Jadwal Tahapan Produksi
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {(job.milestones || []).map((m: any) => (
                      <div
                        key={m.stage}
                        className={`rounded-md border p-3 text-xs ${
                          m.status === 'DONE'
                            ? 'border-[#0D8A6A]/30 bg-[#0D8A6A]/[0.04]'
                            : m.status === 'IN_PROGRESS'
                              ? 'border-[#1D4ED8]/40 bg-[#1D4ED8]/[0.05]'
                              : 'border-slate-200 bg-slate-50/70'
                        }`}
                      >
                        <p className="font-semibold text-[#132A3E]">{m.label}</p>
                        <p className="text-slate-500 mt-0.5 tabular-nums">
                          Target: {formatDate(m.targetDate)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Proof Files Awaiting Approval */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <p className="text-xs font-semibold text-[#132A3E]">
                    File Proof yang Perlu Ditinjau ({job.proofs?.length || 0})
                  </p>
                  {!job.proofs || job.proofs.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Belum ada file proof yang diunggah tim produksi.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {job.proofs.map((proof: any) => (
                        <div
                          key={proof.id}
                          className="rounded-md border border-slate-200 bg-slate-50 p-4 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold text-[#132A3E]">
                                {proof.title}{' '}
                                <span className="font-mono text-xs font-normal text-slate-500">
                                  ({proof.versionLabel})
                                </span>
                              </p>
                              {proof.notes && (
                                <p className="text-xs text-slate-600 mt-0.5">
                                  {proof.notes}
                                </p>
                              )}
                            </div>
                            <StatusBadge
                              status={proof.status}
                              label={
                                proof.status === 'APPROVED'
                                  ? 'Proof Disetujui'
                                  : proof.status === 'CHANGES_REQUESTED'
                                    ? 'Perlu Perbaikan'
                                    : 'Menunggu Persetujuan'
                              }
                              tone={
                                proof.status === 'APPROVED'
                                  ? 'karya'
                                  : proof.status === 'CHANGES_REQUESTED'
                                    ? 'gold'
                                    : 'sky'
                              }
                            />
                          </div>

                          {proof.authorFeedback && (
                            <p className="text-xs text-[#1D4ED8]">
                              Catatan Anda: {proof.authorFeedback}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-2.5">
                            {proof.file && (
                              <button
                                type="button"
                                onClick={() =>
                                  downloadAuthorFile(
                                    proof.file.url,
                                    proof.file.originalName,
                                  ).catch((e) => toast.error(e.message))
                                }
                                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#132A3E] hover:bg-slate-100 cursor-pointer"
                              >
                                <Download className="h-3.5 w-3.5" />
                                Unduh {proof.file.originalName}
                              </button>
                            )}
                            {proof.status === 'PENDING_APPROVAL' && (
                              <>
                                <Button
                                  size="sm"
                                  variant="karya"
                                  onClick={() => {
                                    setProofModal({ proof, decision: 'APPROVED' });
                                    setProofFeedback('');
                                  }}
                                >
                                  <Check className="h-3.5 w-3.5" />
                                  Setujui Proof
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setProofModal({
                                      proof,
                                      decision: 'CHANGES_REQUESTED',
                                    });
                                    setProofFeedback('');
                                  }}
                                >
                                  Minta Perbaikan
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Published Books */}
      {publishedBooks.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-medium text-[#132A3E]">
            Buku Telah Terbit ({publishedBooks.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {publishedBooks.map((book: any) => (
              <div
                key={book.id}
                className="rounded-lg border border-slate-200 bg-white p-4 flex items-center gap-4"
              >
                <div className="h-16 w-12 rounded bg-[#1D4ED8]/10 text-[#1D4ED8] flex items-center justify-center font-display font-semibold overflow-hidden shrink-0">
                  {book.coverUrl ? (
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    book.imprint === 'KARYA' ? 'LK' : 'LP'
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#132A3E] truncate">
                    {book.title}
                  </p>
                  <p className="font-mono text-xs text-slate-500">
                    {book.isbn || 'ISBN -'} · {book.publishYear}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Contract Respond Dialog */}
      <Dialog
        open={Boolean(contractModal)}
        onOpenChange={(open) => !open && setContractModal(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {contractModal?.decision === 'APPROVE'
                ? 'Setujui Kontrak Penerbitan'
                : 'Ajukan Revisi Klausul Kontrak'}
            </DialogTitle>
            <DialogDescription>
              {contractModal?.contract?.title}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <FormField label="Catatan (opsional)" htmlFor="ctr-notes">
              <Textarea
                id="ctr-notes"
                rows={4}
                placeholder="Tambahkan catatan atau poin klarifikasi jika diperlukan..."
                value={contractNotes}
                onChange={(e) => setContractNotes(e.target.value)}
              />
            </FormField>
            <Button
              variant={
                contractModal?.decision === 'APPROVE' ? 'karya' : 'default'
              }
              className="w-full"
              disabled={contractMutation.isPending}
              onClick={() => contractMutation.mutate()}
            >
              {contractMutation.isPending ? 'Menyimpan...' : 'Konfirmasi'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Proof Respond Dialog */}
      <Dialog
        open={Boolean(proofModal)}
        onOpenChange={(open) => !open && setProofModal(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {proofModal?.decision === 'APPROVED'
                ? 'Setujui File Proof'
                : 'Catatan Perbaikan File Proof'}
            </DialogTitle>
            <DialogDescription>{proofModal?.proof?.title}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <FormField
              label={
                proofModal?.decision === 'APPROVED'
                  ? 'Catatan persetujuan (opsional)'
                  : 'Daftar perbaikan (halaman & koreksi)'
              }
              htmlFor="proof-feedback"
            >
              <Textarea
                id="proof-feedback"
                rows={4}
                placeholder="Contoh: Halaman 42 paragraf kedua terdapat salah ketik nama tokoh..."
                value={proofFeedback}
                onChange={(e) => setProofFeedback(e.target.value)}
              />
            </FormField>
            <Button
              variant={proofModal?.decision === 'APPROVED' ? 'karya' : 'default'}
              className="w-full"
              disabled={proofMutation.isPending}
              onClick={() => proofMutation.mutate()}
            >
              {proofMutation.isPending ? 'Mengirim...' : 'Kirim Tanggapan Proof'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AuthorRoyaltiesSection() {
  const query = useQuery({
    queryKey: ['author-portal-royalties'],
    queryFn: async () => {
      const res = await authFetch('/api/author-portal/royalties');
      if (!res.ok) throw new Error('Gagal memuat laporan royalti.');
      return res.json();
    },
  });

  if (query.isLoading) {
    return <LoadingState label="Memuat laporan royalti..." rows={4} />;
  }
  if (query.isError || !query.data) {
    return (
      <ErrorState
        message="Gagal memuat laporan royalti."
        onRetry={() => query.refetch()}
      />
    );
  }

  const { entries, statements, totals } = query.data;

  return (
    <div className="space-y-8">
      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Jumlah penjualan',
            value: `${totals.totalUnits} eks`,
            accent: 'text-[#132A3E]',
          },
          {
            label: 'Royalti kotor',
            value: formatIdr(totals.totalGrossRoyaltyIdr),
            accent: 'text-[#132A3E]',
          },
          {
            label: 'Potongan sesuai kontrak',
            value: formatIdr(totals.totalDeductionIdr),
            accent: 'text-[#E85D4A]',
          },
          {
            label: 'Royalti bersih diterima',
            value: formatIdr(totals.totalNetRoyaltyIdr),
            accent: 'text-[#0D8A6A]',
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-slate-200 bg-white p-5"
          >
            <p className="text-xs text-slate-500">{stat.label}</p>
            <p
              className={`mt-2 text-2xl font-semibold tabular-nums ${stat.accent}`}
            >
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Payout Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-lg border border-[#0D8A6A]/30 bg-[#0D8A6A]/[0.04] p-4 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-700">
            Sudah dibayarkan
          </span>
          <span className="text-lg font-semibold text-[#0D8A6A] tabular-nums">
            {formatIdr(totals.paidRoyaltyIdr)}
          </span>
        </div>
        <div className="rounded-lg border border-[#E8A317]/40 bg-[#E8A317]/10 p-4 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-700">
            Terhimpun / Menunggu pencairan
          </span>
          <span className="text-lg font-semibold text-[#925f00] tabular-nums">
            {formatIdr(totals.accruedRoyaltyIdr)}
          </span>
        </div>
      </div>

      {/* Detailed Ledger */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-medium text-[#132A3E]">
          Rincian Royalti Berdasarkan Kontrak
        </h2>
        {entries.length === 0 ? (
          <EmptyState
            title="Belum ada transaksi royalti"
            description="Laporan penjualan dan royalti untuk buku berhak kontrak milik Anda akan muncul otomatis di sini."
          />
        ) : (
          <div className="rounded-lg border border-slate-200 bg-white overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[760px]">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
                <tr>
                  <th className="py-3 px-4">Periode</th>
                  <th className="py-3 px-4">Judul & Format</th>
                  <th className="py-3 px-4 text-right">Penjualan</th>
                  <th className="py-3 px-4">Dasar Perhitungan</th>
                  <th className="py-3 px-4 text-right">Potongan</th>
                  <th className="py-3 px-4 text-right">Jumlah Royalti</th>
                  <th className="py-3 px-4">Status Pembayaran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {entries.map((entry: any) => (
                  <tr key={entry.id}>
                    <td className="py-3 px-4 font-mono text-xs whitespace-nowrap">
                      {entry.periodMonth}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#132A3E]">
                        {entry.bookTitle}
                      </p>
                      <p className="text-xs text-slate-500">
                        {getBookFormatLabel(entry.bookFormat)}
                        {entry.contractCode ? ` · ${entry.contractCode}` : ''}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums">
                      {entry.unitsSold} eks
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      <p>{entry.calculationBasis}</p>
                      <p className="text-slate-400 tabular-nums">
                        {entry.royaltyPct}% × {formatIdr(entry.grossRevenueIdr)}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-right text-xs tabular-nums text-[#E85D4A]">
                      {entry.contractDeductionIdr > 0
                        ? `-${formatIdr(entry.contractDeductionIdr)}`
                        : 'Rp 0'}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#132A3E] tabular-nums">
                      {formatIdr(entry.netRoyaltyIdr)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge
                        status={entry.payoutStatus}
                        label={
                          entry.payoutStatus === 'PAID'
                            ? 'Dibayarkan'
                            : 'Menunggu'
                        }
                        tone={entry.payoutStatus === 'PAID' ? 'karya' : 'gold'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Formal Royalty Statements */}
      {statements.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-display text-xl font-medium text-[#132A3E]">
            Laporan Resmi Royalti (Statement)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {statements.map((stmt: any) => (
              <div
                key={stmt.id}
                className="rounded-lg border border-slate-200 bg-white p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#132A3E]">
                    {stmt.code}
                  </span>
                  <StatusBadge
                    status={stmt.status}
                    label={
                      stmt.status === 'PAID'
                        ? 'Lunas'
                        : stmt.status === 'ISSUED'
                          ? 'Diterbitkan'
                          : 'Draf'
                    }
                    tone={stmt.status === 'PAID' ? 'karya' : 'sky'}
                  />
                </div>
                <p className="text-sm font-medium text-[#132A3E]">
                  Periode {stmt.periodLabel}
                </p>
                <div className="flex flex-wrap gap-4 text-xs text-slate-600 tabular-nums">
                  <span>{stmt.totalUnits} eks terjual</span>
                  <span>Potongan: {formatIdr(stmt.totalDeductionIdr || 0)}</span>
                  <span className="font-semibold text-[#132A3E]">
                    Bersih: {formatIdr(stmt.netRoyaltyIdr)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

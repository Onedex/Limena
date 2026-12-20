import React, { useId, useRef } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  FileUp,
  Info,
  X,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Label } from '../ui/primitives';
import {
  formatFileSize,
  resolveStatusDescriptor,
  type StatusTone,
} from './dsUtils';

export function FormField({
  label,
  htmlFor,
  required = false,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label htmlFor={htmlFor} className="mb-0">
        {label}
        {required && (
          <span className="text-[#E85D4A] ml-1" aria-hidden="true">
            *
          </span>
        )}
      </Label>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-[#E85D4A]">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function FileUploader({
  label = 'Unggah Dokumen Naskah',
  accept = '.pdf,.doc,.docx,.txt',
  maxSizeMb = 10,
  fileName,
  fileSizeBytes,
  uploading = false,
  onFileSelect,
  onClear,
  helperText = 'Format PDF, DOCX, atau TXT hingga 10 MB.',
  className,
}: {
  label?: string;
  accept?: string;
  maxSizeMb?: number;
  fileName?: string | null;
  fileSizeBytes?: number | null;
  uploading?: boolean;
  onFileSelect: (file: File) => void;
  onClear?: () => void;
  helperText?: string;
  className?: string;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={cn('space-y-2', className)}>
      <Label htmlFor={inputId}>{label}</Label>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          if (file.size <= maxSizeMb * 1024 * 1024) {
            onFileSelect(file);
          }
          e.target.value = '';
        }}
      />

      {fileName ? (
        <div className="flex items-center justify-between gap-3 rounded-md border border-[#0D8A6A]/40 bg-[#0D8A6A]/5 px-4 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <FileText className="h-5 w-5 text-[#0D8A6A] shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#132A3E] truncate">
                {fileName}
              </p>
              {fileSizeBytes !== undefined && fileSizeBytes !== null && (
                <p className="text-xs text-slate-500 font-mono tabular-nums">
                  {formatFileSize(fileSizeBytes)}
                </p>
              )}
            </div>
          </div>
          {onClear && (
            <button
              type="button"
              onClick={onClear}
              aria-label={`Hapus berkas ${fileName}`}
              className="rounded p-1.5 text-slate-500 hover:bg-white hover:text-[#E85D4A] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="w-full rounded-md border border-dashed border-slate-300 bg-slate-50/70 px-5 py-6 text-center hover:border-[#1D4ED8] hover:bg-[#1D4ED8]/5 transition-colors cursor-pointer disabled:opacity-50"
        >
          <FileUp className="mx-auto h-6 w-6 text-slate-500 mb-2" />
          <p className="text-sm font-medium text-[#132A3E]">
            {uploading ? 'Mengunggah dokumen...' : 'Pilih berkas dari perangkat Anda'}
          </p>
          <p className="text-xs text-slate-500 mt-1">{helperText}</p>
        </button>
      )}
    </div>
  );
}

const TONE_CLASSES: Record<StatusTone, string> = {
  neutral: 'border-slate-300 bg-slate-100 text-slate-700',
  pustaka: 'border-[#1D4ED8]/30 bg-[#1D4ED8]/10 text-[#1D4ED8]',
  karya: 'border-[#0D8A6A]/30 bg-[#0D8A6A]/10 text-[#0D8A6A]',
  gold: 'border-[#E8A317]/40 bg-[#E8A317]/15 text-[#925f00]',
  coral: 'border-[#E85D4A]/40 bg-[#E85D4A]/10 text-[#b93827]',
  sky: 'border-[#2E90FA]/35 bg-[#2E90FA]/10 text-[#1565c0]',
};

export function StatusBadge({
  status,
  label,
  tone,
  className,
}: {
  status: string;
  label?: string;
  tone?: StatusTone;
  className?: string;
}) {
  const resolved = resolveStatusDescriptor(status, label, tone);

  const Icon =
    resolved.tone === 'karya'
      ? CheckCircle2
      : resolved.tone === 'coral'
        ? AlertCircle
        : resolved.tone === 'gold'
          ? Clock
          : Info;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded border px-2.5 py-1 text-xs font-medium',
        TONE_CLASSES[resolved.tone],
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{resolved.label}</span>
    </span>
  );
}

import React, { useState } from 'react';
import { BookMarked } from 'lucide-react';
import { cn } from '../lib/utils';

export function BookCover({
  coverUrl,
  title,
  authorName,
  imprint,
  className,
}: {
  coverUrl?: string | null;
  title: string;
  authorName: string;
  imprint: string;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (coverUrl && !imgFailed) {
    return (
      <div
        className={cn(
          'relative overflow-hidden bg-slate-100 aspect-[3/4]',
          className,
        )}
      >
        <img
          src={coverUrl}
          alt={`Sampul buku ${title}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  const isKarya = imprint === 'KARYA';
  return (
    <div
      className={cn(
        'relative flex flex-col justify-between p-6 aspect-[3/4] text-white',
        isKarya ? 'bg-[#0D8A6A]' : 'bg-[#132A3E]',
        className,
      )}
    >
      <div className="flex items-center justify-between text-[11px] tracking-widest uppercase text-white/75">
        <span>{isKarya ? 'Limena Karya' : 'Limena Pustaka'}</span>
        <BookMarked className="h-4 w-4" />
      </div>
      <div>
        <p className="font-display text-xl leading-snug font-medium text-white">
          {title}
        </p>
        <p className="mt-2 text-xs text-white/80">{authorName}</p>
      </div>
    </div>
  );
}

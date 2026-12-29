import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import type { Book } from '../types';

interface BookCoverProps {
  book: Pick<Book, 'title' | 'author' | 'coverImage' | 'clothTone' | 'coverMotif' | 'category'>;
  className?: string;
}

const TONE_CLASSES: Record<Book['clothTone'], { bg: string; text: string; muted: string; border: string; accent: string }> = {
  forest: {
    bg: 'bg-[#1B3B2B]',
    text: 'text-[#FBF8F1]',
    muted: 'text-[#C8D4CA]',
    border: 'border-[#9A7B4F]/55',
    accent: '#C9AD7E',
  },
  walnut: {
    bg: 'bg-[#5C3D2E]',
    text: 'text-[#FBF8F1]',
    muted: 'text-[#DFCFC2]',
    border: 'border-[#E6D5BE]/45',
    accent: '#E6D5BE',
  },
  cream: {
    bg: 'bg-[#F3EDE0]',
    text: 'text-[#2A1F18]',
    muted: 'text-[#6C574A]',
    border: 'border-[#5C3D2E]/30',
    accent: '#1B3B2B',
  },
  moss: {
    bg: 'bg-[#354E3E]',
    text: 'text-[#FBF8F1]',
    muted: 'text-[#CBD7CE]',
    border: 'border-[#D9C6A5]/45',
    accent: '#D9C6A5',
  },
  espresso: {
    bg: 'bg-[#2E2119]',
    text: 'text-[#FBF8F1]',
    muted: 'text-[#C9B7AA]',
    border: 'border-[#9A7B4F]/55',
    accent: '#C9AD7E',
  },
  oat: {
    bg: 'bg-[#E5DCCB]',
    text: 'text-[#2A1F18]',
    muted: 'text-[#5C493D]',
    border: 'border-[#1B3B2B]/30',
    accent: '#1B3B2B',
  },
};

function CoverMotif({ motif, color }: { motif: Book['coverMotif']; color: string }) {
  switch (motif) {
    case 'botanical':
      return (
        <svg viewBox="0 0 64 64" className="h-10 w-10" fill="none" aria-hidden="true">
          <path d="M32 54V12" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M32 42C24 41 19 35 19 28C26 28 31 33 32 42Z" stroke={color} strokeWidth="1.3" />
          <path d="M32 34C40 33 45 27 45 20C38 20 33 25 32 34Z" stroke={color} strokeWidth="1.3" />
          <path d="M32 22C26 21 22 17 22 12C27 12 31 16 32 22Z" stroke={color} strokeWidth="1.3" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 64 64" className="h-10 w-10" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="20" stroke={color} strokeWidth="1.2" />
          <path d="M32 10L36 28L54 32L36 36L32 54L28 36L10 32L28 28L32 10Z" stroke={color} strokeWidth="1.2" />
          <circle cx="32" cy="32" r="3" fill={color} />
        </svg>
      );
    case 'arch':
      return (
        <svg viewBox="0 0 64 64" className="h-10 w-10" fill="none" aria-hidden="true">
          <path d="M16 52V28C16 19.1634 23.1634 12 32 12C40.8366 12 48 19.1634 48 28V52" stroke={color} strokeWidth="1.3" />
          <path d="M24 52V30C24 25.5817 27.5817 22 32 22C36.4183 22 40 25.5817 40 30V52" stroke={color} strokeWidth="1.1" />
          <line x1="12" y1="52" x2="52" y2="52" stroke={color} strokeWidth="1.3" />
        </svg>
      );
    case 'waves':
      return (
        <svg viewBox="0 0 64 64" className="h-10 w-10" fill="none" aria-hidden="true">
          <path d="M10 26C16 20 24 20 32 26C40 32 48 32 54 26" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
          <path d="M10 36C16 30 24 30 32 36C40 42 48 42 54 36" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
          <path d="M10 46C16 40 24 40 32 46C40 52 48 52 54 46" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'sun':
      return (
        <svg viewBox="0 0 64 64" className="h-10 w-10" fill="none" aria-hidden="true">
          <circle cx="32" cy="36" r="10" stroke={color} strokeWidth="1.3" />
          <line x1="10" y1="46" x2="54" y2="46" stroke={color} strokeWidth="1.3" />
          <line x1="32" y1="14" x2="32" y2="21" stroke={color} strokeWidth="1.2" />
          <line x1="18" y1="22" x2="23" y2="27" stroke={color} strokeWidth="1.2" />
          <line x1="46" y1="22" x2="41" y2="27" stroke={color} strokeWidth="1.2" />
        </svg>
      );
    case 'grid':
    default:
      return (
        <svg viewBox="0 0 64 64" className="h-10 w-10" fill="none" aria-hidden="true">
          <rect x="16" y="16" width="32" height="32" stroke={color} strokeWidth="1.3" />
          <line x1="32" y1="16" x2="32" y2="48" stroke={color} strokeWidth="1" />
          <line x1="16" y1="32" x2="48" y2="32" stroke={color} strokeWidth="1" />
          <circle cx="32" cy="32" r="5" stroke={color} strokeWidth="1.2" />
        </svg>
      );
  }
}

export function BookCover({ book, className = '' }: BookCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const tone = TONE_CLASSES[book.clothTone];

  if (book.coverImage && !imgFailed) {
    return (
      <div className={`relative aspect-[3/4] w-full overflow-hidden bg-[#F3EDE0] ${className}`}>
        <img
          src={book.coverImage}
          alt={`${book.title} by ${book.author}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden ${tone.bg} cloth-grain flex items-center justify-center p-4 ${className}`}
    >
      {/* Subtle spine crease */}
      <div className="pointer-events-none absolute inset-y-0 left-3 w-px bg-black/15" />
      <div
        className={`relative flex h-full w-full flex-col justify-between border ${tone.border} p-4 text-center`}
      >
        <p className={`text-[10px] tracking-[0.14em] uppercase ${tone.muted}`}>
          {book.category}
        </p>
        <div className="flex flex-col items-center gap-3 px-1">
          <CoverMotif motif={book.coverMotif} color={tone.accent} />
          <h4
            className={`font-serif text-[17px] leading-snug font-semibold tracking-tight ${tone.text}`}
          >
            {book.title}
          </h4>
        </div>
        <div className="space-y-1">
          <div className={`mx-auto h-px w-8 ${tone.border} border-t`} />
          <p className={`text-[11px] font-medium ${tone.muted}`}>{book.author}</p>
        </div>
      </div>
    </div>
  );
}

export function BookCoverThumb({
  title,
  coverImage,
}: {
  title: string;
  coverImage?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (coverImage && !failed) {
    return (
      <img
        src={coverImage}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-20 w-15 shrink-0 rounded-sm object-cover bg-[#F3EDE0]"
      />
    );
  }

  return (
    <div className="flex h-20 w-15 shrink-0 items-center justify-center rounded-sm bg-[#1B3B2B] text-[#FBF8F1]">
      <BookOpen className="h-5 w-5 opacity-80" />
    </div>
  );
}

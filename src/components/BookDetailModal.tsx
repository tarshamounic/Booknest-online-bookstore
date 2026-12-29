import { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import type { Book } from '../types';
import { formatCurrency } from '../utils/pricing';
import { BookCover } from './BookCover';

interface BookDetailModalProps {
  book: Book | null;
  onClose: () => void;
  onAddToCart: (book: Book, quantity: number) => void;
}

export function BookDetailModal({ book, onClose, onAddToCart }: BookDetailModalProps) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [book?.id]);

  useEffect(() => {
    if (!book) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [book, onClose]);

  if (!book) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1F18]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-detail-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto bg-[#FBF8F1] p-6 shadow-xl sm:p-10"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close book details"
          className="absolute top-5 right-5 flex h-10 w-10 cursor-pointer items-center justify-center text-[#5C493D] transition-colors hover:bg-[#F3EDE0] hover:text-[#1B3B2B]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-10">
          {/* Cover Column */}
          <div className="md:col-span-5">
            <BookCover book={book} />
          </div>

          {/* Contiguous Purchase Module */}
          <div className="flex flex-col md:col-span-7">
            <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#5C3D2E]">
              {book.origin} · {book.category} · {book.binding}
            </p>
            <h2
              id="book-detail-title"
              className="mt-2 pr-8 font-serif text-3xl leading-tight font-semibold text-[#1B3B2B]"
            >
              {book.title}
            </h2>
            <p className="mt-1 text-base text-[#5C493D]">by {book.author}</p>

            <div className="mt-5 flex items-baseline gap-4 border-y border-[#E5DBC9] py-4">
              <span className="text-2xl font-semibold tabular-nums text-[#2A1F18]">
                {formatCurrency(book.price)}
              </span>
              <span className="text-xs text-[#6C574A] tabular-nums">
                {book.stock > 0 ? `${book.stock} copies available` : 'Out of stock'}
              </span>
            </div>

            <p className="mt-5 text-[15px] leading-relaxed text-[#46362C]">{book.synopsis}</p>

            {/* Purchase Controls */}
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <div className="flex h-11 items-center border border-[#D8CCB6] bg-[#FBF8F1]">
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-full w-10 cursor-pointer items-center justify-center text-[#5C493D] hover:bg-[#F3EDE0]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums text-[#2A1F18]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.min(book.stock, Math.min(25, prev + 1)))}
                  aria-label="Increase quantity"
                  className="flex h-full w-10 cursor-pointer items-center justify-center text-[#5C493D] hover:bg-[#F3EDE0]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={book.stock <= 0}
                onClick={() => {
                  onAddToCart(book, quantity);
                  onClose();
                }}
                className="min-h-[44px] flex-1 cursor-pointer bg-[#1B3B2B] px-6 py-3 text-sm font-medium text-[#FBF8F1] transition-colors hover:bg-[#142D21] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Add to Cart · {formatCurrency(book.price * quantity)}
              </button>
            </div>

            {/* Book Metadata Table */}
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-[#E5DBC9] pt-5 text-xs">
              <div>
                <dt className="text-[#6C574A]">ISBN</dt>
                <dd className="mt-0.5 font-mono text-[#2A1F18] tabular-nums">{book.isbn}</dd>
              </div>
              <div>
                <dt className="text-[#6C574A]">Publisher</dt>
                <dd className="mt-0.5 text-[#2A1F18]">{book.publisher}</dd>
              </div>
              <div>
                <dt className="text-[#6C574A]">Length</dt>
                <dd className="mt-0.5 text-[#2A1F18] tabular-nums">{book.pages} pages</dd>
              </div>
              <div>
                <dt className="text-[#6C574A]">Published</dt>
                <dd className="mt-0.5 text-[#2A1F18] tabular-nums">{book.publishedYear}</dd>
              </div>
              <div>
                <dt className="text-[#6C574A]">Region / Origin</dt>
                <dd className="mt-0.5 text-[#2A1F18]">{book.origin}</dd>
              </div>
              <div>
                <dt className="text-[#6C574A]">Shipping</dt>
                <dd className="mt-0.5 text-[#2A1F18]">Free over ₹999</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}

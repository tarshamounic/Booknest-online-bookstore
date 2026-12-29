import { ArrowRight } from 'lucide-react';
import { BOOK_ORIGINS, BOOKS, CATEGORIES, HERO_IMAGE, STORY_IMAGE } from '../data/catalog';
import type { Book, BookOrigin } from '../types';
import { formatCurrency } from '../utils/pricing';
import { BookCover } from './BookCover';

interface HomeViewProps {
  onBrowseCatalog: (category?: string, origin?: BookOrigin | 'All') => void;
  onSelectBook: (book: Book) => void;
  onAddToCart: (book: Book) => void;
}

export function HomeView({
  onBrowseCatalog,
  onSelectBook,
  onAddToCart,
}: HomeViewProps) {
  const featuredBooks = BOOKS.filter((book) => book.featured);

  return (
    <div>
      {/* 1. Storefront Hero */}
      <section className="mx-auto max-w-6xl px-6 pt-10 pb-16 lg:pt-14 lg:pb-24">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#5C3D2E]">
              Worldwide Online Bookshop
            </p>
            <h1 className="mt-4 font-serif text-[clamp(2.35rem,4.1vw,3.55rem)] leading-[1.08] font-semibold tracking-tight text-[#1B3B2B]">
              Quiet books from every corner.
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#5C493D]">
              Explore Indian, American, British, Japanese, Korean, and international academic
              editions alongside fiction, non-fiction, and technology—all priced in INR.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onBrowseCatalog('All', 'All')}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 bg-[#1B3B2B] px-6 py-3 text-sm font-medium text-[#FBF8F1] transition-colors hover:bg-[#142D21]"
              >
                Browse Catalog
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <a
                href="#regions"
                className="cursor-pointer border-b border-[#5C3D2E]/40 py-2 text-sm font-medium text-[#5C3D2E] transition-colors hover:border-[#1B3B2B] hover:text-[#1B3B2B]"
              >
                Explore by Region
              </a>
            </div>
            <p className="mt-8 text-xs text-[#6C574A]">
              Free delivery on orders over ₹999 · {BOOKS.length} worldwide titles in stock
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-72 w-full overflow-hidden bg-[#E8DFD0] sm:h-96 lg:h-full lg:min-h-[420px]">
              <img
                src={HERO_IMAGE}
                alt="Sunlit interior of BookNest bookstore with warm walnut shelves and a dark green reading chair"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Collection Grid */}
      <section className="border-t border-[#E5DBC9] bg-[#F3EDE0]/55 py-16 lg:py-22">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#5C3D2E]">
                Seasonal Table
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#1B3B2B]">
                Featured Editions
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onBrowseCatalog('All', 'All')}
              className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#1B3B2B] transition-opacity hover:opacity-75"
            >
              View all {BOOKS.length} books
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {featuredBooks.map((book) => (
              <article key={book.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => onSelectBook(book)}
                  className="cursor-pointer overflow-hidden bg-[#E8DFD0] text-left"
                >
                  <BookCover book={book} />
                </button>
                <div className="mt-4 flex flex-1 flex-col">
                  <p className="text-[11px] font-medium tracking-[0.08em] uppercase text-[#6C574A]">
                    {book.origin} · {book.category}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectBook(book)}
                    className="mt-1 cursor-pointer text-left font-serif text-lg leading-snug font-semibold text-[#2A1F18] transition-colors hover:text-[#1B3B2B]"
                  >
                    {book.title}
                  </button>
                  <p className="mt-0.5 text-sm text-[#6C574A]">{book.author}</p>
                  <div className="mt-auto flex items-center justify-between border-t border-[#E5DBC9] pt-3 mt-4">
                    <span className="text-[15px] font-semibold tabular-nums text-[#2A1F18]">
                      {formatCurrency(book.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAddToCart(book)}
                      className="cursor-pointer text-xs font-semibold text-[#1B3B2B] underline underline-offset-4 transition-opacity hover:opacity-70"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Worldwide Regions & Subject Shelves */}
      <section id="regions" className="mx-auto max-w-6xl scroll-mt-16 px-6 py-16 lg:py-24">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="h-72 w-full overflow-hidden bg-[#E8DFD0] sm:h-96 lg:h-full">
              <img
                src={STORY_IMAGE}
                alt="Hand-tied stack of hardcover books beside a stoneware teacup on a dark walnut table"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#5C3D2E]">
              Worldwide Collection
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#1B3B2B]">
              Browse by region or subject.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#5C493D]">
              Discover curated fiction, non-fiction, technology, and university texts from six
              literary traditions, delivered in kraft paper wrapping across India.
            </p>

            {/* Regions */}
            <div className="mt-7 grid grid-cols-1 border-t border-[#E5DBC9] sm:grid-cols-2">
              {BOOK_ORIGINS.map((region) => {
                const count = BOOKS.filter((b) => b.origin === region.key).length;
                return (
                  <button
                    key={region.key}
                    type="button"
                    onClick={() => onBrowseCatalog('All', region.key)}
                    className="group flex cursor-pointer items-baseline justify-between border-b border-[#E5DBC9] py-3.5 pr-4 text-left transition-colors hover:text-[#1B3B2B]"
                  >
                    <span className="font-serif text-base font-medium text-[#2A1F18] group-hover:text-[#1B3B2B]">
                      {region.label} Books
                    </span>
                    <span className="text-xs tabular-nums text-[#6C574A]">{count} titles</span>
                  </button>
                );
              })}
            </div>

            {/* Categories */}
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#5C493D]">
              {CATEGORIES.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => onBrowseCatalog(category.name, 'All')}
                  className="cursor-pointer border-b border-transparent pb-0.5 transition-colors hover:border-[#1B3B2B] hover:text-[#1B3B2B]"
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

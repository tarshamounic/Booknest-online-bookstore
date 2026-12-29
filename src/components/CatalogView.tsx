import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { BOOK_ORIGINS, BOOKS, CATEGORIES } from '../data/catalog';
import type { Book, BookOrigin } from '../types';
import { formatCurrency } from '../utils/pricing';
import { BookCover } from './BookCover';

interface CatalogViewProps {
  selectedCategory: string;
  selectedOrigin: BookOrigin | 'All';
  onCategoryChange: (category: string) => void;
  onOriginChange: (origin: BookOrigin | 'All') => void;
  onSelectBook: (book: Book) => void;
  onAddToCart: (book: Book) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'title-asc';

export function CatalogView({
  selectedCategory,
  selectedOrigin,
  onCategoryChange,
  onOriginChange,
  onSelectBook,
  onAddToCart,
}: CatalogViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const categoryTabs = useMemo(
    () => ['All', ...CATEGORIES.map((category) => category.name)],
    []
  );

  const originTabs: Array<{ value: BookOrigin | 'All'; label: string }> = useMemo(
    () => [
      { value: 'All', label: 'All Regions' },
      ...BOOK_ORIGINS.map((region) => ({ value: region.key, label: region.label })),
    ],
    []
  );

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = BOOKS.filter((book) => {
      const matchesCategory =
        selectedCategory === 'All' || book.category === selectedCategory;
      const matchesOrigin =
        selectedOrigin === 'All' || book.origin === selectedOrigin;
      if (!matchesCategory || !matchesOrigin) return false;
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q) ||
        book.origin.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'title-asc':
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'featured':
      default:
        sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
        break;
    }
    return sorted;
  }, [searchQuery, selectedCategory, selectedOrigin, sortBy]);

  return (
    <section className="mx-auto max-w-6xl px-6 py-12 lg:py-16">
      <div className="flex flex-col gap-6 border-b border-[#E5DBC9] pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#5C3D2E]">
            Worldwide Collection · Prices in INR
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#1B3B2B] sm:text-4xl">
            Browse Books
          </h1>
          <p className="mt-2 text-sm text-[#6C574A] tabular-nums">
            Showing {filteredBooks.length} of {BOOKS.length} available titles
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6C574A]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search title, author, or region..."
              aria-label="Search books by title, author, or region"
              className="h-11 w-full border border-[#D8CCB6] bg-[#FBF8F1] pr-9 pl-10 text-sm text-[#2A1F18] placeholder:text-[#8A7566] focus:border-[#1B3B2B] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer p-1 text-[#6C574A] hover:text-[#1B3B2B]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as SortOption)}
            aria-label="Sort books"
            className="h-11 cursor-pointer border border-[#D8CCB6] bg-[#FBF8F1] px-3.5 text-sm text-[#2A1F18] focus:border-[#1B3B2B] focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="title-asc">Title: A to Z</option>
          </select>
        </div>
      </div>

      {/* Filter Bars: Origin Region + Subject Category */}
      <div className="mt-6 space-y-3">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter books by region"
        >
          <span className="mr-1 text-xs font-medium text-[#6C574A]">Region</span>
          {originTabs.map((region) => {
            const active = selectedOrigin === region.value;
            return (
              <button
                key={region.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onOriginChange(region.value)}
                className={`min-h-[36px] cursor-pointer px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#5C3D2E] text-[#FBF8F1]'
                    : 'border border-[#E0D6C5] bg-[#FBF8F1] text-[#5C493D] hover:border-[#5C3D2E] hover:text-[#2A1F18]'
                }`}
              >
                {region.label}
              </button>
            );
          })}
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter books by category"
        >
          <span className="mr-1 text-xs font-medium text-[#6C574A]">Subject</span>
          {categoryTabs.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCategoryChange(category)}
                className={`min-h-[36px] cursor-pointer px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#1B3B2B] text-[#FBF8F1]'
                    : 'border border-[#E0D6C5] bg-[#F3EDE0]/70 text-[#5C493D] hover:border-[#1B3B2B] hover:text-[#1B3B2B]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Book Grid */}
      {filteredBooks.length === 0 ? (
        <div className="mt-16 border border-[#E5DBC9] bg-[#F3EDE0]/50 px-6 py-16 text-center">
          <h2 className="font-serif text-2xl font-semibold text-[#1B3B2B]">
            No matching books found
          </h2>
          <p className="mt-2 text-sm text-[#6C574A]">
            Try clearing your search term or resetting the region and subject filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              onCategoryChange('All');
              onOriginChange('All');
            }}
            className="mt-6 cursor-pointer bg-[#1B3B2B] px-5 py-2.5 text-sm font-medium text-[#FBF8F1] hover:bg-[#142D21]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBooks.map((book) => (
            <article key={book.id} className="group flex flex-col">
              <button
                type="button"
                onClick={() => onSelectBook(book)}
                className="cursor-pointer overflow-hidden bg-[#E8DFD0] text-left transition-transform duration-200 group-hover:-translate-y-0.5"
              >
                <BookCover book={book} />
              </button>

              <div className="mt-4 flex flex-1 flex-col">
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#6C574A]">
                  <span className="tracking-[0.08em] uppercase">
                    {book.origin} · {book.category}
                  </span>
                  <span>{book.stock > 0 ? 'In Stock' : 'Out of Stock'}</span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectBook(book)}
                  className="mt-1.5 cursor-pointer text-left font-serif text-xl leading-snug font-semibold text-[#2A1F18] transition-colors hover:text-[#1B3B2B]"
                >
                  {book.title}
                </button>
                <p className="mt-0.5 text-sm text-[#6C574A]">{book.author}</p>

                <div className="mt-auto flex items-center justify-between border-t border-[#E5DBC9] pt-4 mt-5">
                  <span className="text-base font-semibold tabular-nums text-[#2A1F18]">
                    {formatCurrency(book.price)}
                  </span>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onSelectBook(book)}
                      className="cursor-pointer text-xs font-medium text-[#5C3D2E] hover:text-[#1B3B2B]"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddToCart(book)}
                      disabled={book.stock <= 0}
                      className="cursor-pointer bg-[#1B3B2B] px-3.5 py-2 text-xs font-medium text-[#FBF8F1] transition-colors hover:bg-[#142D21] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

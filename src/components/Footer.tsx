import type { AppView } from '../types';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#E5DBC9] bg-[#F3EDE0]/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-12 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-serif text-lg font-semibold text-[#1B3B2B]">BookNest</p>
          <p className="mt-1 text-xs text-[#6C574A]">
            Customer Online Bookstore · Curated editions wrapped by hand.
          </p>
        </div>

        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[#5C493D]" aria-label="Footer navigation">
          <button type="button" onClick={() => onNavigate('home')} className="cursor-pointer hover:text-[#1B3B2B]">
            Home
          </button>
          <button type="button" onClick={() => onNavigate('catalog')} className="cursor-pointer hover:text-[#1B3B2B]">
            Catalog
          </button>
          <button type="button" onClick={() => onNavigate('orders')} className="cursor-pointer hover:text-[#1B3B2B]">
            Orders
          </button>
          <button type="button" onClick={() => onNavigate('profile')} className="cursor-pointer hover:text-[#1B3B2B]">
            Profile
          </button>
        </nav>

        <p className="text-xs text-[#6C574A]">
          © {new Date().getFullYear()} BookNest
        </p>
      </div>
    </footer>
  );
}

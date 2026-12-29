import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { AppView } from '../types';

interface NavbarProps {
  activeView: AppView;
  cartCount: number;
  onNavigate: (view: AppView) => void;
  onOpenCart: () => void;
}

const NAV_ITEMS: Array<{ view: AppView; label: string }> = [
  { view: 'home', label: 'Home' },
  { view: 'catalog', label: 'Catalog' },
  { view: 'orders', label: 'Orders' },
  { view: 'profile', label: 'Profile' },
];

export function Navbar({ activeView, cartCount, onNavigate, onOpenCart }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: AppView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DBC9] bg-[#FBF8F1]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="cursor-pointer font-serif text-xl font-semibold tracking-tight text-[#1B3B2B] whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
        >
          BookNest
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeView === item.view || (activeView === 'checkout' && item.view === 'catalog');
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`cursor-pointer border-b pb-0.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'border-[#1B3B2B] text-[#1B3B2B]'
                    : 'border-transparent text-[#5C493D] hover:border-[#9A7B4F]/60 hover:text-[#1B3B2B]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="flex cursor-pointer items-center gap-2 bg-[#1B3B2B] px-4 py-2 text-xs font-medium text-[#FBF8F1] whitespace-nowrap shrink-0 transition-colors hover:bg-[#142D21]"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-nums">Cart ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#1B3B2B] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileOpen && (
        <nav
          className="border-t border-[#E5DBC9] bg-[#FBF8F1] px-6 py-4 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col divide-y divide-[#ECE3D3]">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.view;
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => handleNav(item.view)}
                  className={`flex min-h-[44px] cursor-pointer items-center text-left text-sm font-medium ${
                    isActive ? 'text-[#1B3B2B]' : 'text-[#5C493D]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}

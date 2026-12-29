import { useState } from 'react';
import { X } from 'lucide-react';

interface AuthPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSignInWithGoogle: () => Promise<void>;
}

export function AuthPromptModal({
  isOpen,
  onClose,
  onSignInWithGoogle,
}: AuthPromptModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      await onSignInWithGoogle();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Sign-in could not be completed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1F18]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-[#FBF8F1] p-8 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center text-[#5C493D] hover:bg-[#F3EDE0]"
        >
          <X className="h-5 w-5" />
        </button>

        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#5C3D2E]">
          BookNest Customer Account
        </p>
        <h2
          id="auth-modal-title"
          className="mt-2 font-serif text-2xl font-semibold text-[#1B3B2B]"
        >
          Sign in or register
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#5C493D]">
          Continue with your Google account to create your BookNest profile, keep your shopping
          cart synced, place orders, and track deliveries.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 border border-[#9A3A3A]/35 bg-[#FDF2F2] px-3.5 py-2.5 text-xs text-[#7A2323]"
          >
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={() => void handleGoogle()}
          className="mt-6 flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-3 bg-[#1B3B2B] px-5 py-3 text-sm font-medium text-[#FBF8F1] transition-colors hover:bg-[#142D21] disabled:opacity-60"
        >
          <span>{loading ? 'Signing in...' : 'Continue with Google'}</span>
        </button>
      </div>
    </div>
  );
}

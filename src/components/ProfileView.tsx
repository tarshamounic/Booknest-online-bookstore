import { useEffect, useState } from 'react';
import { LogOut, UserCheck } from 'lucide-react';
import type { UserProfile } from '../types';

interface ProfileViewProps {
  isSignedIn: boolean;
  profile: UserProfile | null;
  onRequestSignIn: () => void;
  onLogout: () => Promise<void>;
  onSaveProfile: (
    updates: Pick<
      UserProfile,
      'fullName' | 'phone' | 'addressLine' | 'city' | 'postalCode' | 'country'
    >
  ) => Promise<void>;
}

export function ProfileView({
  isSignedIn,
  profile,
  onRequestSignIn,
  onLogout,
  onSaveProfile,
}: ProfileViewProps) {
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    addressLine: '',
    city: '',
    postalCode: '',
    country: '',
  });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (!profile) return;
    setForm({
      fullName: profile.fullName || '',
      phone: profile.phone || '',
      addressLine: profile.addressLine || '',
      city: profile.city || '',
      postalCode: profile.postalCode || '',
      country: profile.country || '',
    });
  }, [profile]);

  if (!isSignedIn || !profile) {
    return (
      <section className="mx-auto max-w-2xl px-6 py-20 text-center">
        <UserCheck className="mx-auto h-9 w-9 text-[#5C3D2E]" aria-hidden="true" />
        <h1 className="mt-4 font-serif text-3xl font-semibold text-[#1B3B2B]">
          Customer Account
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#6C574A]">
          Create your BookNest account or sign in securely to save your delivery address, keep your
          cart across visits, and view order history.
        </p>
        <button
          type="button"
          onClick={onRequestSignIn}
          className="mt-6 min-h-[44px] cursor-pointer bg-[#1B3B2B] px-7 py-3 text-sm font-medium text-[#FBF8F1] hover:bg-[#142D21]"
        >
          Sign In / Create Account
        </button>
      </section>
    );
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    if (form.fullName.trim().length < 2) {
      setFeedback({ type: 'err', text: 'Full name must be at least 2 characters.' });
      return;
    }
    try {
      setSaving(true);
      await onSaveProfile(form);
      setFeedback({ type: 'ok', text: 'Your profile and default delivery address have been saved.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save profile changes.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl px-6 py-12 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5DBC9] pb-6">
        <div>
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#5C3D2E]">
            Customer Profile
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1B3B2B]">
            {profile.fullName}
          </h1>
          <p className="mt-1 text-sm text-[#6C574A]">{profile.email}</p>
        </div>

        <button
          type="button"
          onClick={() => void onLogout()}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 border border-[#5C3D2E]/35 px-4 py-2 text-xs font-medium text-[#5C3D2E] transition-colors hover:border-[#1B3B2B] hover:text-[#1B3B2B]"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Sign Out
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="profileEmail" className="block text-xs font-medium text-[#5C493D]">
              Account Email (Verified)
            </label>
            <input
              id="profileEmail"
              type="email"
              value={profile.email}
              disabled
              className="mt-1.5 h-11 w-full cursor-not-allowed border border-[#E5DBC9] bg-[#F3EDE0] px-3.5 text-sm text-[#6C574A]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="profileName" className="block text-xs font-medium text-[#5C493D]">
              Full Name
            </label>
            <input
              id="profileName"
              type="text"
              required
              maxLength={100}
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="mt-1.5 h-11 w-full border border-[#D8CCB6] bg-[#FBF8F1] px-3.5 text-sm text-[#2A1F18] focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="profilePhone" className="block text-xs font-medium text-[#5C493D]">
              Phone Number
            </label>
            <input
              id="profilePhone"
              type="tel"
              maxLength={32}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98765 43210"
              className="mt-1.5 h-11 w-full border border-[#D8CCB6] bg-[#FBF8F1] px-3.5 text-sm text-[#2A1F18] focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="profileAddress" className="block text-xs font-medium text-[#5C493D]">
              Default Street Address
            </label>
            <input
              id="profileAddress"
              type="text"
              maxLength={200}
              value={form.addressLine}
              onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
              placeholder="14 MG Road, Indiranagar"
              className="mt-1.5 h-11 w-full border border-[#D8CCB6] bg-[#FBF8F1] px-3.5 text-sm text-[#2A1F18] focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="profileCity" className="block text-xs font-medium text-[#5C493D]">
              City
            </label>
            <input
              id="profileCity"
              type="text"
              maxLength={80}
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="Bengaluru"
              className="mt-1.5 h-11 w-full border border-[#D8CCB6] bg-[#FBF8F1] px-3.5 text-sm text-[#2A1F18] focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="profilePostal" className="block text-xs font-medium text-[#5C493D]">
              PIN / Postal Code
            </label>
            <input
              id="profilePostal"
              type="text"
              maxLength={24}
              value={form.postalCode}
              onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
              placeholder="560038"
              className="mt-1.5 h-11 w-full border border-[#D8CCB6] bg-[#FBF8F1] px-3.5 text-sm text-[#2A1F18] focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="profileCountry" className="block text-xs font-medium text-[#5C493D]">
              Country
            </label>
            <input
              id="profileCountry"
              type="text"
              maxLength={80}
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              placeholder="India"
              className="mt-1.5 h-11 w-full border border-[#D8CCB6] bg-[#FBF8F1] px-3.5 text-sm text-[#2A1F18] focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            className={`px-4 py-3 text-sm ${
              feedback.type === 'ok'
                ? 'border border-[#1B3B2B]/25 bg-[#EBF1EC] text-[#1B3B2B]'
                : 'border border-[#9A3A3A]/35 bg-[#FDF2F2] text-[#7A2323]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="min-h-[44px] cursor-pointer bg-[#1B3B2B] px-6 py-3 text-sm font-medium text-[#FBF8F1] transition-colors hover:bg-[#142D21] disabled:opacity-60"
          >
            {saving ? 'Saving Profile...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>
    </section>
  );
}

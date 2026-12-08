import React, { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import {
  AlertCircle,
  Droplets,
  Lock,
  Moon,
  Search,
  Shield,
  Sun,
  UserCheck,
} from 'lucide-react';
import { ADMIN_EMAIL, auth, googleProvider } from '../firebase';
import { Language, Translations } from '../i18n/translations';

interface LoginPageProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  magnifierEnabled: boolean;
  onToggleMagnifier: () => void;
  t: Translations;
}

const HERO_IMAGE = '/src/assets/images/gwarighat_real.jpg';

export const LoginPage: React.FC<LoginPageProps> = ({
  theme,
  onToggleTheme,
  language,
  onChangeLanguage,
  magnifierEnabled,
  onToggleMagnifier,
  t,
}) => {
  const [signingIn, setSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [imgBroken, setImgBroken] = useState(false);
  const isDark = theme === 'dark';

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setErrorMsg(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setErrorMsg(
          language === 'hi'
            ? 'लॉगिन विंडो बंद कर दी गई। कृपया पुनः प्रयास करें।'
            : 'Sign-in window was closed before completing login. Please try again.',
        );
      } else if (code === 'auth/popup-blocked') {
        setErrorMsg(
          language === 'hi'
            ? 'ब्राउज़र ने पॉप-अप ब्लॉक किया है। कृपया पॉप-अप की अनुमति दें।'
            : 'Browser blocked the sign-in popup. Please allow popups for this site and retry.',
        );
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Authentication failed. Please try again.',
        );
      }
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] dark:bg-[#09090B] text-zinc-900 dark:text-[#F4F4F5] flex flex-col transition-colors duration-200">
      {/* Top Minimal Header */}
      <header className="border-b border-zinc-200 dark:border-[#27272A] bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <Droplets className="w-4 h-4 text-emerald-600 dark:text-[#10B981]" />
            </span>
            <div>
              <div className="text-base font-bold tracking-tight text-zinc-900 dark:text-[#F4F4F5]">
                {t.brandTitle}
              </div>
              <div className="text-[11px] font-mono text-zinc-500 dark:text-[#71717A] hidden sm:block">
                {t.brandSubtitle}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Toggle */}
            <div
              className="inline-flex items-center p-0.5 bg-zinc-100 dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-lg"
              role="group"
              aria-label="Language switch"
            >
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                  language === 'en'
                    ? 'bg-white dark:bg-[#18181B] text-emerald-700 dark:text-[#10B981] shadow-xs'
                    : 'text-zinc-600 dark:text-[#A1A1AA]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage('hi')}
                className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                  language === 'hi'
                    ? 'bg-white dark:bg-[#18181B] text-emerald-700 dark:text-[#10B981] shadow-xs'
                    : 'text-zinc-600 dark:text-[#A1A1AA]'
                }`}
              >
                हिं
              </button>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? t.topActions.lightMode : t.topActions.darkMode}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-[#111114] dark:hover:bg-[#18181B] text-zinc-800 dark:text-[#F4F4F5] border border-zinc-200 dark:border-[#27272A] rounded-lg transition-colors cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-zinc-700" />
              )}
              <span className="hidden sm:inline">
                {isDark ? t.topActions.lightMode : t.topActions.darkMode}
              </span>
            </button>

            {/* Lens Toggle */}
            <button
              type="button"
              onClick={onToggleMagnifier}
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border rounded-lg transition-colors cursor-pointer ${
                magnifierEnabled
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-[#10B981] border-emerald-300 dark:border-[#10B981]/40'
                  : 'bg-zinc-100 dark:bg-[#111114] text-zinc-600 dark:text-[#A1A1AA] border-zinc-200 dark:border-[#27272A]'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>
                {magnifierEnabled
                  ? t.topActions.magnifierOn
                  : t.topActions.magnifierOff}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Centered Split Auth Layout */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Real Gwarighat Photo & Telemetry Preview */}
          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-zinc-200 dark:border-[#27272A] bg-zinc-900 min-h-[320px] flex flex-col justify-end">
            {!imgBroken ? (
              <img
                src={HERO_IMAGE}
                alt="Gwarighat Narmada River Jabalpur"
                referrerPolicy="no-referrer"
                onError={() => setImgBroken(true)}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-950 to-zinc-900" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />

            <div className="relative z-10 p-6 sm:p-8 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-emerald-300">
                <Lock className="w-3.5 h-3.5" />
                <span>{t.hero.heroCaption}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                {t.hero.title}
              </h2>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-black/55 backdrop-blur-sm border border-white/15 rounded-xl p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                    <UserCheck className="w-4 h-4 shrink-0" />
                    <span>{t.auth.citizenCardTitle}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-zinc-200 leading-relaxed">
                    {t.auth.citizenCardDesc}
                  </p>
                </div>
                <div className="bg-black/55 backdrop-blur-sm border border-white/15 rounded-xl p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-teal-300">
                    <Shield className="w-4 h-4 shrink-0" />
                    <span>{t.auth.adminCardTitle}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-zinc-200 leading-relaxed">
                    {t.auth.adminCardDesc}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Firebase Auth Card */}
          <div className="lg:col-span-6 bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-2xl p-6 sm:p-10 flex flex-col justify-center space-y-6">
            <div>
              <p className="text-xs font-mono text-teal-700 dark:text-[#14B8A6]">
                {t.auth.kicker}
              </p>
              <h1 className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-[#F4F4F5]">
                {t.auth.title}
              </h1>
              <p className="mt-3 text-sm text-zinc-600 dark:text-[#A1A1AA] leading-relaxed">
                {t.auth.subtitle}
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 text-xs bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 rounded-xl"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="w-full inline-flex items-center justify-center gap-3 px-5 py-3.5 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#09090B] rounded-xl transition-colors cursor-pointer"
            >
              <svg
                className="w-4 h-4 shrink-0"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M21.35 11.1H12.18V13.83H18.69C18.36 17.64 15.19 19.27 12.19 19.27C8.36 19.27 5 16.25 5 12C5 7.9 8.2 4.73 12.2 4.73C15.29 4.73 17.1 6.7 17.1 6.7L19 4.72C19 4.72 16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12C2.03 17.05 6.16 22 12.25 22C17.6 22 21.5 18.33 21.5 12.91C21.5 11.76 21.35 11.1 21.35 11.1Z"
                />
              </svg>
              <span>{signingIn ? t.auth.signingIn : t.auth.googleBtn}</span>
            </button>

            <div className="pt-4 border-t border-zinc-200 dark:border-[#27272A] space-y-2 text-xs text-zinc-500 dark:text-[#71717A]">
              <div className="flex items-center justify-between gap-2">
                <span>Authorized Admin Email</span>
                <span className="font-mono text-zinc-800 dark:text-[#D4D4D8]">
                  {ADMIN_EMAIL}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span>Authentication Provider</span>
                <span className="font-mono text-zinc-800 dark:text-[#D4D4D8]">
                  Firebase Auth (Verified Email)
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

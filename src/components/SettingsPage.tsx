import React from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  LogOut,
  Moon,
  Search,
  Shield,
  Sun,
  User,
} from 'lucide-react';
import { Language, Translations } from '../i18n/translations';
import { UserRole } from '../types/narmada';

interface SettingsPageProps {
  role: UserRole;
  isAdminAuthorized: boolean;
  userDisplayName: string;
  userEmail: string;
  onChangeRole: (role: UserRole) => void;
  onSignOut: () => void;
  onBackToWorkspace: () => void;
  theme: 'dark' | 'light';
  onChangeTheme: (theme: 'dark' | 'light') => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  magnifierEnabled: boolean;
  onToggleMagnifier: () => void;
  reportCount: number;
  notificationCount: number;
  t: Translations;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  role,
  isAdminAuthorized,
  userDisplayName,
  userEmail,
  onChangeRole,
  onSignOut,
  onBackToWorkspace,
  theme,
  onChangeTheme,
  language,
  onChangeLanguage,
  magnifierEnabled,
  onToggleMagnifier,
  reportCount,
  notificationCount,
  t,
}) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-[#27272A]">
        <div>
          <button
            type="button"
            onClick={onBackToWorkspace}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-[#10B981] hover:underline mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.settings.backBtn}</span>
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-[#F4F4F5]">
            {t.settings.pageTitle}
          </h1>
          <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] mt-1">
            {t.settings.pageSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToWorkspace}
          className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#09090B] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
        >
          {role === 'admin' && isAdminAuthorized
            ? t.settings.openAdminNow
            : t.settings.openCitizenNow}
        </button>
      </div>

      {/* Authenticated Firebase Account Section */}
      <section className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-mono text-teal-700 dark:text-[#14B8A6]">
            {t.auth.accountSectionTitle}
          </div>
          <div className="text-base font-semibold text-zinc-900 dark:text-[#F4F4F5]">
            {userDisplayName || userEmail}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-zinc-600 dark:text-[#A1A1AA]">
            <span>{userEmail}</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-700 dark:text-[#10B981]">
              {isAdminAuthorized
                ? t.auth.adminAccountBadge
                : t.auth.citizenAccountBadge}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-zinc-100 hover:bg-red-50 dark:bg-[#18181B] dark:hover:bg-red-950/30 text-zinc-800 hover:text-red-700 dark:text-[#F4F4F5] dark:hover:text-red-300 border border-zinc-200 dark:border-[#27272A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{t.auth.signOutBtn}</span>
        </button>
      </section>

      {/* Role Switcher Section: Normal User vs Admin */}
      <section className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-[#F4F4F5]">
            {t.settings.roleSectionTitle}
          </h2>
          <p className="text-xs text-zinc-600 dark:text-[#A1A1AA] mt-1">
            {t.settings.roleSectionDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onChangeRole('user')}
            className={`text-left p-5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
              role === 'user' || !isAdminAuthorized
                ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-500 dark:border-[#10B981]'
                : 'bg-zinc-50 dark:bg-[#09090B] border-zinc-200 dark:border-[#27272A] hover:border-zinc-300 dark:hover:border-[#3F3F46]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-emerald-600 dark:text-[#10B981]" />
              </div>
              {(role === 'user' || !isAdminAuthorized) && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-[#10B981]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t.settings.activeRoleLabel}</span>
                </span>
              )}
            </div>
            <div>
              <div className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                {t.settings.normalUserTitle}
              </div>
              <p className="text-xs text-zinc-600 dark:text-[#A1A1AA] mt-1 leading-relaxed">
                {t.settings.normalUserDesc}
              </p>
            </div>
          </button>

          <button
            type="button"
            disabled={!isAdminAuthorized}
            onClick={() => {
              if (isAdminAuthorized) onChangeRole('admin');
            }}
            className={`text-left p-5 rounded-xl border transition-colors flex flex-col justify-between gap-3 ${
              !isAdminAuthorized
                ? 'bg-zinc-50 dark:bg-[#09090B] border-zinc-200 dark:border-[#27272A] opacity-60 cursor-not-allowed'
                : role === 'admin'
                ? 'bg-teal-50/70 dark:bg-teal-950/25 border-teal-500 dark:border-[#14B8A6] cursor-pointer'
                : 'bg-zinc-50 dark:bg-[#09090B] border-zinc-200 dark:border-[#27272A] hover:border-zinc-300 dark:hover:border-[#3F3F46] cursor-pointer'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-9 h-9 rounded-lg bg-teal-500/15 border border-teal-500/30 flex items-center justify-center shrink-0">
                {isAdminAuthorized ? (
                  <Shield className="w-4 h-4 text-teal-600 dark:text-[#14B8A6]" />
                ) : (
                  <Lock className="w-4 h-4 text-zinc-500 dark:text-[#71717A]" />
                )}
              </div>
              {isAdminAuthorized && role === 'admin' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 dark:text-[#14B8A6]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t.settings.activeRoleLabel}</span>
                </span>
              )}
            </div>
            <div>
              <div className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                {t.settings.adminTitle}
              </div>
              <p className="text-xs text-zinc-600 dark:text-[#A1A1AA] mt-1 leading-relaxed">
                {isAdminAuthorized
                  ? t.settings.adminDesc
                  : t.auth.adminRestrictedNote}
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Preferences Section */}
      <section className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-[#F4F4F5]">
          {t.settings.preferencesTitle}
        </h2>

        <div className="divide-y divide-zinc-200 dark:divide-[#27272A]">
          {/* Theme */}
          <div className="py-3.5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-zinc-800 dark:text-[#D4D4D8]">
              {t.settings.themeLabel}
            </span>
            <div className="inline-flex items-center p-1 bg-zinc-100 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-lg">
              <button
                type="button"
                onClick={() => onChangeTheme('light')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  theme === 'light'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-500 dark:text-[#A1A1AA]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>{t.topActions.lightMode}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeTheme('dark')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-[#18181B] text-[#10B981]'
                    : 'text-zinc-600'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>{t.topActions.darkMode}</span>
              </button>
            </div>
          </div>

          {/* Language */}
          <div className="py-3.5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-zinc-800 dark:text-[#D4D4D8]">
              {t.settings.languageLabel}
            </span>
            <div className="inline-flex items-center p-1 bg-zinc-100 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-lg">
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  language === 'en'
                    ? 'bg-white dark:bg-[#18181B] text-emerald-700 dark:text-[#10B981] shadow-xs'
                    : 'text-zinc-600 dark:text-[#A1A1AA]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage('hi')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  language === 'hi'
                    ? 'bg-white dark:bg-[#18181B] text-emerald-700 dark:text-[#10B981] shadow-xs'
                    : 'text-zinc-600 dark:text-[#A1A1AA]'
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>

          {/* Magnifying Cursor */}
          <div className="py-3.5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-zinc-800 dark:text-[#D4D4D8]">
              {t.settings.magnifierLabel}
            </span>
            <button
              type="button"
              onClick={onToggleMagnifier}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                magnifierEnabled
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-[#10B981] border-emerald-300 dark:border-[#10B981]/40'
                  : 'bg-zinc-100 dark:bg-[#09090B] text-zinc-600 dark:text-[#A1A1AA] border-zinc-200 dark:border-[#27272A]'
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
      </section>

      {/* Firestore Sync Summary */}
      <section className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-[#F4F4F5]">
            Cloud Sync Status (Firebase Firestore)
          </h2>
          <p className="text-xs text-zinc-600 dark:text-[#A1A1AA] mt-1 font-mono tabular-nums">
            {reportCount} reports · {notificationCount} notifications synced for{' '}
            {userEmail}
          </p>
        </div>
      </section>
    </div>
  );
};

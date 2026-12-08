import React, { useEffect, useRef } from 'react';
import { Bell, CheckCheck, Eye, ShieldCheck, Trash2, X } from 'lucide-react';
import { Language, Translations } from '../i18n/translations';
import { UserNotification } from '../types/narmada';

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: UserNotification[];
  language: Language;
  t: Translations;
  onMarkOneRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onInspectReport: (reportId: string) => void;
}

export const NotificationPanel: React.FC<NotificationPanelProps> = ({
  isOpen,
  onClose,
  notifications,
  language,
  t,
  onMarkOneRead,
  onMarkAllRead,
  onClearAll,
  onInspectReport,
}) => {
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        panelRef.current &&
        target &&
        !panelRef.current.contains(target) &&
        !target.closest('[data-notification-bell="true"]')
      ) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label={t.notifications.title}
      className="absolute right-0 top-[calc(100%+10px)] w-[min(92vw,390px)] bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl shadow-2xl z-50 overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-zinc-200 dark:border-[#27272A] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Bell className="w-4 h-4 text-emerald-600 dark:text-[#10B981] shrink-0" />
          <span className="text-xs font-semibold text-zinc-900 dark:text-[#F4F4F5] truncate">
            {t.notifications.title}
          </span>
          {unreadCount > 0 && (
            <span className="text-[11px] font-mono tabular-nums text-emerald-700 dark:text-[#10B981]">
              · {unreadCount} {t.notifications.unreadLabel}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close notifications"
          className="p-1 text-zinc-500 dark:text-[#71717A] hover:text-zinc-900 dark:hover:text-[#F4F4F5] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Action bar */}
      {notifications.length > 0 && (
        <div className="px-4 py-2 bg-zinc-50 dark:bg-[#09090B] border-b border-zinc-200 dark:border-[#27272A] flex items-center justify-between text-[11px]">
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-[#10B981] hover:underline cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>{t.notifications.markAllRead}</span>
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1 font-medium text-zinc-500 dark:text-[#71717A] hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            <span>{t.notifications.clearAll}</span>
          </button>
        </div>
      )}

      {/* Notification list */}
      <div className="max-h-[360px] overflow-y-auto divide-y divide-zinc-200 dark:divide-[#27272A]">
        {notifications.length === 0 ? (
          <div className="p-6 text-center text-xs text-zinc-500 dark:text-[#A1A1AA] leading-relaxed">
            {t.notifications.empty}
          </div>
        ) : (
          notifications.map((item) => {
            const title = language === 'hi' ? item.titleHi : item.titleEn;
            const message = language === 'hi' ? item.messageHi : item.messageEn;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onMarkOneRead(item.id);
                  onInspectReport(item.reportId);
                  onClose();
                }}
                className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer flex items-start gap-3 ${
                  item.read
                    ? 'bg-white dark:bg-[#111114] hover:bg-zinc-50 dark:hover:bg-[#16161A]'
                    : 'bg-emerald-50/60 dark:bg-emerald-950/20 hover:bg-emerald-50 dark:hover:bg-emerald-950/30'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {item.kind === 'seen' ? (
                    <Eye className="w-4 h-4 text-teal-600 dark:text-[#14B8A6]" />
                  ) : (
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-[#10B981]" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-900 dark:text-[#F4F4F5] truncate">
                      {title}
                    </span>
                    <span className="text-[10px] font-mono tabular-nums text-zinc-500 dark:text-[#71717A] shrink-0">
                      {item.timestamp}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-[#A1A1AA] leading-relaxed">
                    {message}
                  </p>
                  <div className="mt-1 text-[11px] font-mono text-teal-700 dark:text-[#14B8A6] truncate">
                    {item.zoneName} · {item.issueType}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

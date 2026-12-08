import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AlertOctagon,
  Bell,
  Droplets,
  LogOut,
  Moon,
  Search,
  Settings,
  Shield,
  Sun,
  User,
} from 'lucide-react';
import { AdminPanelView } from './components/AdminPanelView';
import { ConservationAssistantView } from './components/ConservationAssistantView';
import { DrainSourcesView } from './components/DrainSourcesView';
import { LoginPage } from './components/LoginPage';
import { MagnifyingCursor } from './components/MagnifyingCursor';
import { NotificationPanel } from './components/NotificationPanel';
import { ReportPollutionView } from './components/ReportPollutionView';
import { RiverHealthDashboard } from './components/RiverHealthDashboard';
import { SettingsPage } from './components/SettingsPage';
import {
  computeLiveGhatStretches,
  INITIAL_GHAT_STRETCHES,
  JABALPUR_DRAINS,
} from './data/narmadaData';
import {
  auth,
  db,
  handleFirestoreError,
  isAdminAccount,
  OperationType,
} from './firebase';
import { Language, TRANSLATIONS } from './i18n/translations';
import {
  AppPageMode,
  CitizenReport,
  TabId,
  UserNotification,
  UserRole,
} from './types/narmada';

const ROLE_STORAGE_KEY = 'project_narmada_role_v2';
const THEME_STORAGE_KEY = 'project_narmada_theme_v1';
const LANG_STORAGE_KEY = 'project_narmada_lang_v1';

const HERO_IMAGE = '/src/assets/images/gwarighat_real.jpg';

const GALLERY_IMAGES = [
  '/src/assets/images/bhedaghat_marble_rocks_1796710530297.jpg',
  '/src/assets/images/dhuandhar_falls_mist_1796710532130.jpg',
  '/src/assets/images/tilwara_ghat_riverbank_1796710532171.jpg',
  '/src/assets/images/river_water_sampling_1796710530622.jpg',
];

const SECTION_IDS = [
  { id: 'health-section', navKey: 'health' as const },
  { id: 'gallery-section', navKey: 'gallery' as const },
  { id: 'drains-section', navKey: 'drains' as const },
  { id: 'report-section', navKey: 'report' as const },
  { id: 'guide-section', navKey: 'guide' as const },
];

function loadInitialRole(): UserRole {
  try {
    const saved = window.localStorage.getItem(ROLE_STORAGE_KEY);
    if (saved === 'user' || saved === 'admin') return saved;
  } catch {
    // ignore
  }
  return 'admin';
}

function loadInitialTheme(): 'dark' | 'light' {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage read error
  }
  return 'dark';
}

function loadInitialLang(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'hi') return saved;
  } catch {
    // ignore storage read error
  }
  return 'en';
}

function formatFirestoreTimestamp(value: unknown): {
  label: string;
  ms: number;
} {
  if (value instanceof Timestamp) {
    const date = value.toDate();
    const timeStr = date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const today = new Date();
    const isSameDay =
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
    const dayPrefix = isSameDay
      ? 'Today'
      : date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    return { label: `${dayPrefix}, ${timeStr}`, ms: date.getTime() };
  }
  return { label: 'Just now', ms: Date.now() };
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [reports, setReports] = useState<CitizenReport[]>([]);
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [rolePreference, setRolePreference] = useState<UserRole>(loadInitialRole);
  const [pageMode, setPageMode] = useState<AppPageMode>('main');
  const [notifOpen, setNotifOpen] = useState(false);

  const [theme, setTheme] = useState<'dark' | 'light'>(loadInitialTheme);
  const [language, setLanguage] = useState<Language>(loadInitialLang);
  const [magnifierEnabled, setMagnifierEnabled] = useState(true);
  const [activeSectionId, setActiveSectionId] = useState<string>('health-section');
  const [preselectedZoneId, setPreselectedZoneId] = useState<string | undefined>(
    undefined,
  );
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  if (fatalError) {
    throw fatalError;
  }

  const t = TRANSLATIONS[language];
  const isDark = theme === 'dark';
  const isAdminAuthorized = isAdminAccount(currentUser);
  const role: UserRole = isAdminAuthorized ? rolePreference : 'user';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme, isDark]);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // ignore
    }
  }, [language]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ROLE_STORAGE_KEY, rolePreference);
    } catch {
      // ignore
    }
  }, [rolePreference]);

  // Firebase Auth listener + initial profile sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setAuthReady(true);
      setPageMode('main');
      setNotifOpen(false);

      if (user && user.email) {
        const userRef = doc(db, 'users', user.uid);
        try {
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            const adminFlag = isAdminAccount(user);
            await setDoc(userRef, {
              uid: user.uid,
              displayName: user.displayName?.trim() || user.email.split('@')[0],
              email: user.email,
              role: adminFlag ? 'admin' : 'user',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          try {
            handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
          } catch (wrapped) {
            setFatalError(
              wrapped instanceof Error ? wrapped : new Error(String(wrapped)),
            );
          }
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Firestore live listener for reports (scoped by userId for citizens; full queue for Admin)
  useEffect(() => {
    if (!authReady || !currentUser?.uid) {
      setReports([]);
      return;
    }

    const reportsCol = collection(db, 'reports');
    const reportsQuery =
      isAdminAuthorized && role === 'admin'
        ? query(reportsCol, orderBy('createdAt', 'desc'), limit(50))
        : query(reportsCol, where('userId', '==', currentUser.uid), limit(50));

    const unsubscribe = onSnapshot(
      reportsQuery,
      (snapshot) => {
        const loaded: CitizenReport[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const { label, ms } = formatFirestoreTimestamp(data.createdAt);
          return {
            id: docSnap.id,
            userId: String(data.userId ?? ''),
            zoneId: String(data.zoneId ?? 'gwarighat'),
            zoneName: String(data.zoneName ?? 'Gwarighat (Main Stretch)'),
            issueType: data.issueType as CitizenReport['issueType'],
            severity: data.severity as CitizenReport['severity'],
            reporter: String(data.reporter ?? 'Citizen Observer'),
            reporterEmail: data.reporterEmail ? String(data.reporterEmail) : undefined,
            notes: String(data.notes ?? ''),
            timestamp: label,
            createdAtMs: ms,
            status: (data.status as CitizenReport['status']) || 'Active',
            seenByAdmin: Boolean(data.seenByAdmin),
            seenAt: data.seenAt ? String(data.seenAt) : undefined,
            adminNote: data.adminNote ? String(data.adminNote) : undefined,
            evidence: data.hasEvidence && data.evidence ? data.evidence : undefined,
            wasteScan:
              data.hasWasteScan && data.wasteScan ? data.wasteScan : undefined,
          };
        });
        loaded.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
        setReports(loaded);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'reports');
        } catch (wrapped) {
          setFatalError(
            wrapped instanceof Error ? wrapped : new Error(String(wrapped)),
          );
        }
      },
    );

    return () => unsubscribe();
  }, [authReady, currentUser?.uid, isAdminAuthorized, role]);

  // Firestore live listener for authenticated user's notifications
  useEffect(() => {
    if (!authReady || !currentUser?.uid) {
      setNotifications([]);
      return;
    }

    const notifQuery = query(
      collection(db, 'notifications'),
      where('recipientUid', '==', currentUser.uid),
      limit(50),
    );

    const unsubscribe = onSnapshot(
      notifQuery,
      (snapshot) => {
        const loaded: UserNotification[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const { label, ms } = formatFirestoreTimestamp(data.createdAt);
          return {
            id: docSnap.id,
            recipientUid: String(data.recipientUid ?? ''),
            recipientEmail: data.recipientEmail ? String(data.recipientEmail) : undefined,
            reportId: String(data.reportId ?? ''),
            zoneName: String(data.zoneName ?? ''),
            issueType: String(data.issueType ?? ''),
            titleEn: String(data.titleEn ?? ''),
            titleHi: String(data.titleHi ?? ''),
            messageEn: String(data.messageEn ?? ''),
            messageHi: String(data.messageHi ?? ''),
            timestamp: label,
            createdAtMs: ms,
            read: Boolean(data.read),
            kind: (data.kind as UserNotification['kind']) || 'seen',
          };
        });
        loaded.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
        setNotifications(loaded);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'notifications');
        } catch (wrapped) {
          setFatalError(
            wrapped instanceof Error ? wrapped : new Error(String(wrapped)),
          );
        }
      },
    );

    return () => unsubscribe();
  }, [authReady, currentUser?.uid]);

  useEffect(() => {
    if (!currentUser || role !== 'user' || pageMode !== 'main') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSectionId(entry.target.id);
          }
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0.05 },
    );

    for (const sec of SECTION_IDS) {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [currentUser, role, pageMode]);

  const liveStretches = useMemo(
    () => computeLiveGhatStretches(INITIAL_GHAT_STRETCHES, reports),
    [reports],
  );

  const activeIncidentCount = useMemo(
    () => reports.filter((r) => r.status !== 'Resolved').length,
    [reports],
  );

  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const highRiskDrainCount = useMemo(
    () => JABALPUR_DRAINS.filter((d) => d.riskLevel === 'High Untreated Risk').length,
    [],
  );

  const compositeScore = useMemo(
    () =>
      Math.round(
        liveStretches.reduce((sum, s) => sum + s.liveScore, 0) /
          liveStretches.length,
      ),
    [liveStretches],
  );

  const scrollToSection = (sectionId: string, zoneId?: string) => {
    if (zoneId) {
      setPreselectedZoneId(zoneId);
    }
    setPageMode('main');
    setRolePreference('user');
    setActiveSectionId(sectionId);
    window.setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 30);
  };

  const scrollToTabSection = (tab: TabId) => {
    const map: Record<TabId, string> = {
      dashboard: 'health-section',
      drains: 'drains-section',
      report: 'report-section',
      assistant: 'guide-section',
    };
    scrollToSection(map[tab]);
  };

  const getNowTimeLabel = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    return `Today, ${timeStr}`;
  };

  const pushUserNotification = async (
    report: CitizenReport,
    kind: UserNotification['kind'],
    adminNote?: string,
  ) => {
    if (!report.userId) return;
    const noteSuffixEn = adminNote?.trim()
      ? ` Admin note: "${adminNote.trim()}"`
      : '';
    const noteSuffixHi = adminNote?.trim()
      ? ` एडमिन टिप्पणी: "${adminNote.trim()}"`
      : '';

    const copyMap = {
      seen: {
        titleEn: 'Your Report Has Been Issued',
        titleHi: 'आपकी रिपोर्ट जारी कर दी गई है',
        messageEn: `Your report for ${report.zoneName} (${report.issueType}) has been seen by the Admin and officially issued for action.${noteSuffixEn}`,
        messageHi: `${report.zoneName} (${report.issueType}) के लिए आपकी रिपोर्ट एडमिन द्वारा देख ली गई है और कार्रवाई के लिए जारी कर दी गई है।${noteSuffixHi}`,
      },
      verified: {
        titleEn: 'Report Verified by Admin',
        titleHi: 'एडमिन द्वारा रिपोर्ट सत्यापित',
        messageEn: `Your report for ${report.zoneName} (${report.issueType}) has been issued and verified by the Admin team.${noteSuffixEn}`,
        messageHi: `${report.zoneName} (${report.issueType}) की आपकी रिपोर्ट जारी व सत्यापित कर दी गई है।${noteSuffixHi}`,
      },
      resolved: {
        titleEn: 'Incident Marked Resolved',
        titleHi: 'घटना का समाधान चिह्नित',
        messageEn: `Your issued report for ${report.zoneName} (${report.issueType}) has been marked Resolved by the Admin team.${noteSuffixEn}`,
        messageHi: `${report.zoneName} (${report.issueType}) के लिए आपकी जारी रिपोर्ट एडमिन द्वारा हल चिह्नित की गई है।${noteSuffixHi}`,
      },
    };

    const notifId = `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    try {
      await setDoc(doc(db, 'notifications', notifId), {
        recipientUid: report.userId,
        recipientEmail: report.reporterEmail || '',
        reportId: report.id,
        zoneName: report.zoneName,
        issueType: report.issueType,
        ...copyMap[kind],
        kind,
        read: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `notifications/${notifId}`);
      } catch (wrapped) {
        setFatalError(
          wrapped instanceof Error ? wrapped : new Error(String(wrapped)),
        );
      }
    }
  };

  const handleAddReport = async (
    payload: Omit<CitizenReport, 'id' | 'timestamp' | 'status' | 'userId'>,
  ) => {
    if (!currentUser || !currentUser.email) return;

    const reportId = `rep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const hasEvidence = Boolean(payload.evidence);
    const hasWasteScan = Boolean(payload.wasteScan);

    const docPayload: Record<string, unknown> = {
      userId: currentUser.uid,
      reporter: payload.reporter,
      reporterEmail: currentUser.email,
      zoneId: payload.zoneId,
      zoneName: payload.zoneName,
      issueType: payload.issueType,
      severity: payload.severity,
      notes: payload.notes,
      status: 'Active',
      seenByAdmin: false,
      hasEvidence,
      hasWasteScan,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (hasEvidence && payload.evidence) {
      docPayload.evidence = payload.evidence;
    }
    if (hasWasteScan && payload.wasteScan) {
      docPayload.wasteScan = payload.wasteScan;
    }

    try {
      await setDoc(doc(db, 'reports', reportId), docPayload);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `reports/${reportId}`);
      } catch (wrapped) {
        setFatalError(
          wrapped instanceof Error ? wrapped : new Error(String(wrapped)),
        );
      }
    }
  };

  const handleUpdateStatus = async (
    id: string,
    status: CitizenReport['status'],
    adminNote?: string,
  ) => {
    const target = reports.find((r) => r.id === id);
    const seenAt = target?.seenAt || getNowTimeLabel();

    const patch: Record<string, unknown> = {
      status,
      seenByAdmin: true,
      seenAt,
      updatedAt: serverTimestamp(),
    };
    if (adminNote !== undefined) {
      patch.adminNote = adminNote;
    }

    try {
      await updateDoc(doc(db, 'reports', id), patch);
      if (target && (status === 'Verified' || status === 'Resolved')) {
        await pushUserNotification(
          target,
          status === 'Verified' ? 'verified' : 'resolved',
          adminNote ?? target.adminNote,
        );
      }
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `reports/${id}`);
      } catch (wrapped) {
        setFatalError(
          wrapped instanceof Error ? wrapped : new Error(String(wrapped)),
        );
      }
    }
  };

  const handleAdminMarkSeen = async (id: string, adminNote?: string) => {
    const target = reports.find((r) => r.id === id);
    const seenAt = target?.seenAt || getNowTimeLabel();

    const patch: Record<string, unknown> = {
      seenByAdmin: true,
      seenAt,
      updatedAt: serverTimestamp(),
    };
    if (adminNote !== undefined) {
      patch.adminNote = adminNote;
    }

    try {
      await updateDoc(doc(db, 'reports', id), patch);
      if (target) {
        await pushUserNotification(target, 'seen', adminNote ?? target.adminNote);
      }
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `reports/${id}`);
      } catch (wrapped) {
        setFatalError(
          wrapped instanceof Error ? wrapped : new Error(String(wrapped)),
        );
      }
    }
  };

  const handleSaveAdminNote = async (id: string, adminNote: string) => {
    try {
      await updateDoc(doc(db, 'reports', id), {
        adminNote,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `reports/${id}`);
      } catch (wrapped) {
        setFatalError(
          wrapped instanceof Error ? wrapped : new Error(String(wrapped)),
        );
      }
    }
  };

  const handleDeleteReport = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'reports', id));
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `reports/${id}`);
      } catch (wrapped) {
        setFatalError(
          wrapped instanceof Error ? wrapped : new Error(String(wrapped)),
        );
      }
    }
  };

  const handleMarkOneNotificationRead = async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), {
        read: true,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `notifications/${id}`);
      } catch (wrapped) {
        setFatalError(
          wrapped instanceof Error ? wrapped : new Error(String(wrapped)),
        );
      }
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    const unread = notifications.filter((n) => !n.read);
    if (unread.length === 0) return;
    try {
      await Promise.all(
        unread.map((n) =>
          updateDoc(doc(db, 'notifications', n.id), {
            read: true,
            updatedAt: serverTimestamp(),
          }),
        ),
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, 'notifications');
      } catch (wrapped) {
        setFatalError(
          wrapped instanceof Error ? wrapped : new Error(String(wrapped)),
        );
      }
    }
  };

  const handleClearAllNotifications = async () => {
    if (notifications.length === 0) return;
    try {
      await Promise.all(
        notifications.map((n) => deleteDoc(doc(db, 'notifications', n.id))),
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, 'notifications');
      } catch (wrapped) {
        setFatalError(
          wrapped instanceof Error ? wrapped : new Error(String(wrapped)),
        );
      }
    }
  };

  const handleRoleChange = (nextRole: UserRole) => {
    if (nextRole === 'admin' && !isAdminAuthorized) return;
    setRolePreference(nextRole);
    setPageMode('main');
    setNotifOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  // Auth loading state
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F4F5F7] dark:bg-[#09090B] text-zinc-900 dark:text-[#F4F4F5] flex items-center justify-center p-6">
        <MagnifyingCursor enabled={magnifierEnabled} />
        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-2xl px-6 py-5 flex items-center gap-3 text-xs font-mono">
          <Droplets className="w-4 h-4 text-emerald-600 dark:text-[#10B981]" />
          <span>{t.auth.loadingSession}</span>
        </div>
      </div>
    );
  }

  // Firebase Auth Gate (Login Page)
  if (!currentUser) {
    return (
      <>
        <MagnifyingCursor enabled={magnifierEnabled} />
        <LoginPage
          theme={theme}
          onToggleTheme={() => setTheme(isDark ? 'light' : 'dark')}
          language={language}
          onChangeLanguage={setLanguage}
          magnifierEnabled={magnifierEnabled}
          onToggleMagnifier={() => setMagnifierEnabled((prev) => !prev)}
          t={t}
        />
      </>
    );
  }

  const userDisplayName =
    currentUser.displayName?.trim() ||
    currentUser.email?.split('@')[0] ||
    'Citizen Observer';
  const userEmail = currentUser.email || '';

  return (
    <div className="min-h-screen bg-[#F4F5F7] dark:bg-[#09090B] text-zinc-900 dark:text-[#F4F4F5] transition-colors duration-200">
      <MagnifyingCursor enabled={magnifierEnabled} />

      {/* Top Sticky Single-Row Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-md border-b border-zinc-200 dark:border-[#27272A] transition-colors">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setPageMode('main');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer text-left"
          >
            <span
              className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${
                role === 'admin'
                  ? 'bg-teal-500/15 border-teal-500/30'
                  : 'bg-emerald-500/15 border-emerald-500/30'
              }`}
            >
              {role === 'admin' ? (
                <Shield className="w-4 h-4 text-teal-600 dark:text-[#14B8A6]" />
              ) : (
                <Droplets className="w-4 h-4 text-emerald-600 dark:text-[#10B981]" />
              )}
            </span>
            <span className="text-base font-bold tracking-tight text-zinc-900 dark:text-[#F4F4F5]">
              {role === 'admin' ? `${t.brandTitle} · Admin` : t.brandTitle}
            </span>
          </button>

          {/* Center: Top Navigation Tabs (Only shown in Normal User Main view) */}
          {role === 'user' && pageMode === 'main' ? (
            <nav
              className="hidden lg:flex items-center gap-6 text-sm font-medium"
              aria-label="Section navigation"
            >
              {SECTION_IDS.map((sec) => {
                const isActive = activeSectionId === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                      isActive
                        ? 'text-emerald-700 dark:text-[#10B981] border-emerald-600 dark:border-[#10B981]'
                        : 'text-zinc-600 dark:text-[#A1A1AA] hover:text-zinc-900 dark:hover:text-[#F4F4F5] border-transparent'
                    }`}
                  >
                    {t.nav[sec.navKey]}
                  </button>
                );
              })}
            </nav>
          ) : (
            <div className="hidden lg:flex items-center text-xs font-mono text-zinc-500 dark:text-[#71717A]">
              {pageMode === 'settings'
                ? t.settings.pageTitle
                : t.admin.badgeLabel}
            </div>
          )}

          {/* Right: Bell beside Language Toggle, Theme, Lens, Settings, Sign Out, and Role CTA */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Notification Bell Icon + Dropdown Panel (right beside Language Toggle) */}
            <div className="relative">
              <button
                type="button"
                data-notification-bell="true"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label={t.notifications.title}
                aria-expanded={notifOpen}
                className={`relative inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  notifOpen
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-[#10B981] border-emerald-300 dark:border-[#10B981]/40'
                    : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-[#111114] dark:hover:bg-[#18181B] text-zinc-800 dark:text-[#F4F4F5] border-zinc-200 dark:border-[#27272A]'
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                {unreadNotifCount > 0 && (
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-emerald-700 dark:text-[#10B981]">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              <NotificationPanel
                isOpen={notifOpen}
                onClose={() => setNotifOpen(false)}
                notifications={notifications}
                language={language}
                t={t}
                onMarkOneRead={handleMarkOneNotificationRead}
                onMarkAllRead={handleMarkAllNotificationsRead}
                onClearAll={handleClearAllNotifications}
                onInspectReport={() => {
                  if (role === 'user') {
                    scrollToSection('report-section');
                  } else {
                    setPageMode('main');
                  }
                }}
              />
            </div>

            {/* Language Toggle EN / हिंदी */}
            <div
              className="inline-flex items-center p-0.5 bg-zinc-100 dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-lg"
              role="group"
              aria-label="Language switch"
            >
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  language === 'en'
                    ? 'bg-white dark:bg-[#18181B] text-emerald-700 dark:text-[#10B981] shadow-xs'
                    : 'text-zinc-600 dark:text-[#A1A1AA] hover:text-zinc-900 dark:hover:text-[#F4F4F5]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  language === 'hi'
                    ? 'bg-white dark:bg-[#18181B] text-emerald-700 dark:text-[#10B981] shadow-xs'
                    : 'text-zinc-600 dark:text-[#A1A1AA] hover:text-zinc-900 dark:hover:text-[#F4F4F5]'
                }`}
              >
                हिं
              </button>
            </div>

            {/* Light / Dark Theme Toggle */}
            <button
              type="button"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              aria-label={isDark ? t.topActions.lightMode : t.topActions.darkMode}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-[#111114] dark:hover:bg-[#18181B] text-zinc-800 dark:text-[#F4F4F5] border border-zinc-200 dark:border-[#27272A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-zinc-700" />
              )}
              <span className="hidden xl:inline">
                {isDark ? t.topActions.lightMode : t.topActions.darkMode}
              </span>
            </button>

            {/* Magnifying Lens Cursor Toggle */}
            <button
              type="button"
              onClick={() => setMagnifierEnabled((prev) => !prev)}
              aria-pressed={magnifierEnabled}
              title="Toggle 1.5x optical magnifying text cursor"
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                magnifierEnabled
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-[#10B981] border-emerald-300 dark:border-[#10B981]/40'
                  : 'bg-zinc-100 dark:bg-[#111114] text-zinc-600 dark:text-[#A1A1AA] border-zinc-200 dark:border-[#27272A]'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">
                {magnifierEnabled
                  ? t.topActions.magnifierOn
                  : t.topActions.magnifierOff}
              </span>
            </button>

            {/* Settings Page Button */}
            <button
              type="button"
              onClick={() =>
                setPageMode((prev) => (prev === 'settings' ? 'main' : 'settings'))
              }
              aria-label="Settings"
              aria-pressed={pageMode === 'settings'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                pageMode === 'settings'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-[#10B981] border-emerald-300 dark:border-[#10B981]/40'
                  : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-[#111114] dark:hover:bg-[#18181B] text-zinc-800 dark:text-[#F4F4F5] border-zinc-200 dark:border-[#27272A]'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.admin.settingsBtn}</span>
            </button>

            {/* Sign Out Button */}
            <button
              type="button"
              onClick={handleSignOut}
              title={`${t.auth.signedInAs}: ${userEmail}`}
              aria-label={t.auth.signOutBtn}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-zinc-100 hover:bg-red-50 dark:bg-[#111114] dark:hover:bg-red-950/30 text-zinc-700 hover:text-red-700 dark:text-[#D4D4D8] dark:hover:text-red-300 border border-zinc-200 dark:border-[#27272A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>

            {/* Primary CTA: Report Incident (User) or Switch to Normal User (Admin) */}
            {role === 'admin' ? (
              <button
                type="button"
                onClick={() => handleRoleChange('user')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-teal-600 hover:bg-teal-700 dark:bg-[#14B8A6] dark:hover:bg-[#0D9488] text-white dark:text-[#09090B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <User className="w-3.5 h-3.5" />
                <span>{t.admin.switchToUserBtn}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => scrollToSection('report-section')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#09090B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <AlertOctagon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.topActions.reportNow}</span>
              </button>
            )}
          </div>
        </div>

        {/* Compact Mobile Anchor Tab Row (Citizen Main Mode Only) */}
        {role === 'user' && pageMode === 'main' && (
          <div className="lg:hidden border-t border-zinc-200 dark:border-[#27272A] px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto bg-zinc-50 dark:bg-[#111114]">
            {SECTION_IDS.map((sec) => {
              const isActive = activeSectionId === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-white dark:bg-[#18181B] text-emerald-700 dark:text-[#10B981] border border-zinc-200 dark:border-[#27272A]'
                      : 'text-zinc-600 dark:text-[#A1A1AA]'
                  }`}
                >
                  {t.nav[sec.navKey]}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Active Workspace Routing: Settings Page OR Dedicated Admin Panel OR Normal User Single-Scroll Page */}
      {pageMode === 'settings' ? (
        <SettingsPage
          role={role}
          isAdminAuthorized={isAdminAuthorized}
          userDisplayName={userDisplayName}
          userEmail={userEmail}
          onChangeRole={handleRoleChange}
          onSignOut={handleSignOut}
          onBackToWorkspace={() => setPageMode('main')}
          theme={theme}
          onChangeTheme={setTheme}
          language={language}
          onChangeLanguage={setLanguage}
          magnifierEnabled={magnifierEnabled}
          onToggleMagnifier={() => setMagnifierEnabled((prev) => !prev)}
          reportCount={reports.length}
          notificationCount={notifications.length}
          t={t}
        />
      ) : role === 'admin' && isAdminAuthorized ? (
        <AdminPanelView
          reports={reports}
          onMarkSeen={handleAdminMarkSeen}
          onUpdateStatus={handleUpdateStatus}
          onSaveAdminNote={handleSaveAdminNote}
          onDeleteReport={handleDeleteReport}
          t={t}
        />
      ) : (
        <>
          {/* Normal User Single-Scrolling Page Content */}
          <main
            id="top"
            className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16"
          >
            {/* Hero Split Section */}
            <section className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-6 bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-2xl p-6 sm:p-8 flex flex-col justify-between transition-colors">
                  <div>
                    <p className="text-xs font-mono text-teal-700 dark:text-[#14B8A6]">
                      {t.hero.kicker}
                    </p>
                    <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-[#F4F4F5] leading-tight [text-wrap:balance]">
                      {t.hero.title}
                    </h1>
                    <p className="mt-4 text-sm sm:text-base text-zinc-600 dark:text-[#A1A1AA] leading-relaxed max-w-xl">
                      {t.hero.description}
                    </p>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => scrollToSection('health-section')}
                        className="px-5 py-2.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#09090B] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {t.hero.primaryCta}
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollToSection('report-section')}
                        className="px-5 py-2.5 text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 dark:bg-[#18181B] dark:hover:bg-[#27272A] text-zinc-900 dark:text-[#F4F4F5] border border-zinc-200 dark:border-[#27272A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {t.hero.secondaryCta}
                      </button>
                    </div>

                    <div className="text-[11px] font-mono text-zinc-500 dark:text-[#71717A]">
                      {t.auth.signedInAs}: {userEmail}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-zinc-200 dark:border-[#27272A] bg-zinc-900 min-h-[280px]">
                  {!brokenImages[HERO_IMAGE] ? (
                    <img
                      src={HERO_IMAGE}
                      alt="Narmada River at Gwarighat Jabalpur"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({
                          ...prev,
                          [HERO_IMAGE]: true,
                        }))
                      }
                      className="w-full h-full lg:h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-950 to-zinc-900 p-8 text-zinc-300 text-sm">
                      {t.hero.heroCaption}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none" />
                  <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-xs text-white">
                    <span className="font-medium">{t.hero.heroCaption}</span>
                    <span className="font-mono tabular-nums text-emerald-300">
                      23.1124° N, 79.9277° E
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl px-5 py-4 flex items-center justify-between transition-colors">
                  <span className="text-xs text-zinc-600 dark:text-[#A1A1AA]">
                    {t.hero.compositeLabel}
                  </span>
                  <span className="text-xl font-bold font-mono tabular-nums text-emerald-600 dark:text-[#10B981]">
                    {compositeScore} / 100
                  </span>
                </div>
                <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl px-5 py-4 flex items-center justify-between transition-colors">
                  <span className="text-xs text-zinc-600 dark:text-[#A1A1AA]">
                    {t.hero.drainsLabel}
                  </span>
                  <span className="text-xl font-bold font-mono tabular-nums text-red-600 dark:text-red-400">
                    {highRiskDrainCount}
                  </span>
                </div>
                <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl px-5 py-4 flex items-center justify-between transition-colors">
                  <span className="text-xs text-zinc-600 dark:text-[#A1A1AA]">
                    {t.hero.reportsLabel}
                  </span>
                  <span className="text-xl font-bold font-mono tabular-nums text-zinc-900 dark:text-[#F4F4F5]">
                    {activeIncidentCount}
                  </span>
                </div>
              </div>
            </section>

            {/* Section 1: River Health Dashboard */}
            <section id="health-section" className="scroll-mt-24 space-y-5">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-[#F4F4F5]">
                  {t.dashboard.sectionTitle}
                </h2>
                <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] mt-1">
                  {t.dashboard.sectionSubtitle}
                </p>
              </div>

              <RiverHealthDashboard
                stretches={liveStretches}
                reports={reports}
                onScrollToSection={scrollToSection}
                t={t}
                isDark={isDark}
              />
            </section>

            {/* Section 2: Jabalpur Ghats & Conservation Visual Gallery */}
            <section id="gallery-section" className="scroll-mt-24 space-y-5">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-[#F4F4F5]">
                  {t.gallery.heading}
                </h2>
                <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] mt-1">
                  {t.gallery.subheading}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {t.gallery.cards.map((card, idx) => {
                  const imgPath = GALLERY_IMAGES[idx];
                  const isBroken = brokenImages[imgPath];
                  return (
                    <article
                      key={card.title}
                      className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl overflow-hidden flex flex-col justify-between transition-colors"
                    >
                      <div className="relative aspect-[4/3] bg-zinc-200 dark:bg-[#09090B] overflow-hidden">
                        {!isBroken ? (
                          <img
                            src={imgPath}
                            alt={card.title}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenImages((prev) => ({
                                ...prev,
                                [imgPath]: true,
                              }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-950 to-zinc-900 p-4 text-xs text-zinc-300 text-center">
                            {card.title}
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
                        <div className="absolute bottom-2.5 left-3 right-3 text-[11px] font-mono text-emerald-300 tabular-nums">
                          {card.metric}
                        </div>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <p className="text-[11px] font-mono text-teal-700 dark:text-[#14B8A6]">
                            {card.location}
                          </p>
                          <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5] mt-1">
                            {card.title}
                          </h3>
                          <p className="text-xs text-zinc-600 dark:text-[#A1A1AA] mt-1.5 leading-relaxed">
                            {card.caption}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Section 3: Drain & Pollution Sources */}
            <section id="drains-section" className="scroll-mt-24 space-y-5">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-[#F4F4F5]">
                  {t.drains.sectionTitle}
                </h2>
                <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] mt-1">
                  {t.drains.sectionSubtitle}
                </p>
              </div>

              <DrainSourcesView
                onReportDrainZone={(zoneId) =>
                  scrollToSection('report-section', zoneId)
                }
                t={t}
              />
            </section>

            {/* Section 4: Photo Evidence, AI Waste Detector & Citizen Report Form */}
            <section id="report-section" className="scroll-mt-24 space-y-5">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-[#F4F4F5]">
                  {t.report.sectionTitle}
                </h2>
                <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] mt-1">
                  {t.report.sectionSubtitle}
                </p>
              </div>

              <ReportPollutionView
                preselectedZoneId={preselectedZoneId}
                userDisplayName={userDisplayName}
                userEmail={userEmail}
                onAddReport={handleAddReport}
                t={t}
              />
            </section>

            {/* Section 5: Conservation Guide & CPCB Standards */}
            <section id="guide-section" className="scroll-mt-24 space-y-5">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-[#F4F4F5]">
                  {t.guide.sectionTitle}
                </h2>
                <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] mt-1">
                  {t.guide.sectionSubtitle}
                </p>
              </div>

              <ConservationAssistantView
                onScrollToTabSection={scrollToTabSection}
                language={language}
                t={t}
              />
            </section>
          </main>

          <footer className="border-t border-zinc-200 dark:border-[#27272A] mt-12 py-8">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 dark:text-[#71717A]">
              <div>
                {t.brandTitle} · {t.brandSubtitle}
              </div>
              <div className="flex items-center gap-5">
                {SECTION_IDS.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    className="hover:text-zinc-900 dark:hover:text-[#F4F4F5] transition-colors cursor-pointer"
                  >
                    {t.nav[sec.navKey]}
                  </button>
                ))}
              </div>
            </div>
          </footer>
        </>
      )}
    </div>
  );
}

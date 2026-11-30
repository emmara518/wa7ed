import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  CloudOff,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  LogOut,
  RefreshCw,
  Settings,
  Tag,
  UtensilsCrossed,
} from 'lucide-react';
import { useSessionState } from '../hooks/useSessionState';
import { useMenuData } from '../menu/MenuDataContext';
import type { MenuSyncStatus } from '../menu/MenuDataContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { MOTION_EASE } from '../design/motion';
import { AdminLogin } from './AdminLogin';
import { ItemsPanel } from './ItemsPanel';
import { OffersPanel } from './OffersPanel';
import { OverviewPanel } from './OverviewPanel';
import { SettingsPanel } from './SettingsPanel';
import { ToastProvider } from './components/Toast';
import './admin.css';
import {
  ADMIN_TOKEN_KEY,
  adminApi,
  clearAdminSession,
  clearStoredAdminToken,
  getCurrentAdminSession,
  onAdminAuthChange,
  onUnauthorized,
  setAdminToken,
  writeStoredAdminToken,
} from './api';
import {
  formatLastUpdated,
  syncStatusDescription,
  syncStatusLabel,
} from './utils';

type AdminTab = 'overview' | 'items' | 'offers' | 'settings';

const TABS = [
  { id: 'overview' as const, label: 'نظرة عامة', Icon: LayoutDashboard },
  { id: 'items' as const, label: 'الأصناف', Icon: UtensilsCrossed },
  { id: 'offers' as const, label: 'العروض', Icon: Tag },
  { id: 'settings' as const, label: 'الإعدادات', Icon: Settings },
];

const SYNC_STYLES: Record<
  MenuSyncStatus,
  { chip: string; dot: string }
> = {
  live: {
    chip: 'border-[#FFF4E5]/20 bg-[#0F7B4F]/25 text-[#FFF4E5]',
    dot: 'bg-[#7BE3B0]',
  },
  connecting: {
    chip: 'border-[#FFF4E5]/15 bg-[#D04200]/30 text-[#FFF4E5]',
    dot: 'bg-[#FFD166] animate-pulse',
  },
  offline: {
    chip: 'border-[#FFF4E5]/15 bg-[#B3261E]/30 text-[#FFF4E5]',
    dot: 'bg-[#FF9B8A]',
  },
};

const HeaderSyncChip: React.FC<{ status: MenuSyncStatus }> = ({ status }) => {
  const styles = SYNC_STYLES[status];
  return (
    <span
      role="status"
      title={syncStatusDescription(status)}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold sm:text-[11px] ${styles.chip}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${styles.dot}`}
      />
      <span>{syncStatusLabel(status)}</span>
    </span>
  );
};

const AdminAppContent: React.FC = () => {
  const { items, offers, brand, overrides, syncStatus, refresh } = useMenuData();
  const prefersReducedMotion = useReducedMotion();

  const [token, setToken] = useSessionState<string>(ADMIN_TOKEN_KEY, '');
  const [supabaseAuthed, setSupabaseAuthed] = useState(false);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [tab, setTab] = useState<AdminTab>('overview');
  const [createItemSignal, setCreateItemSignal] = useState(0);
  const [loggingOut, setLoggingOut] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const mobileTabsRef = useRef<HTMLDivElement | null>(null);

  // Local mode keeps its custom token. Supabase mode uses the client session.
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAdminToken(token || null);
    }
  }, [token]);

  // A 401 from any write clears whichever session is active.
  useEffect(() => {
    return onUnauthorized(() => {
      setAuthNotice(
        'انتهت جلسة الدخول. سجّل الدخول من جديد عشان تكمل تعديلاتك.'
      );
      setToken('');
      setSupabaseAuthed(false);
      setAuthReady(true);
      void clearAdminSession();
    });
  }, [setToken]);

  // Check for an existing Supabase session on load and follow auth changes.
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let active = true;
    let authEventSeen = false;

    const unsubscribe = onAdminAuthChange((authenticated) => {
      if (!active) return;
      authEventSeen = true;
      setSupabaseAuthed(authenticated);
      setAuthReady(true);
    });

    void getCurrentAdminSession().then((authenticated) => {
      // An auth event is more recent than the initial getSession() read.
      if (!active || authEventSeen) return;
      setSupabaseAuthed(authenticated);
      setAuthReady(true);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [tab]);

  // Keep the selected tab visible in the horizontally scrollable mobile nav.
  useEffect(() => {
    const container = mobileTabsRef.current;
    if (!container) return;
    const active = container.querySelector<HTMLElement>(
      'button[aria-current="page"]'
    );
    if (!active) return;

    const containerRect = container.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    const delta =
      activeRect.left +
      activeRect.width / 2 -
      (containerRect.left + containerRect.width / 2);

    if (Math.abs(delta) > 4) {
      container.scrollBy({
        left: delta,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  }, [tab, prefersReducedMotion]);

  const handleLoggedIn = (nextToken: string) => {
    if (isSupabaseConfigured) {
      setSupabaseAuthed(true);
      setAuthReady(true);
      clearStoredAdminToken();
      setToken('');
    } else {
      writeStoredAdminToken(nextToken);
      setAdminToken(nextToken);
      setToken(nextToken);
    }

    setAuthNotice(null);
    setTab('overview');
    void refresh();
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await adminApi.logout();
    } catch {
      // Offline logout still clears the local session.
    } finally {
      await clearAdminSession();
      setToken('');
      setSupabaseAuthed(false);
      setAuthReady(true);
      setAuthNotice(null);
      setLoggingOut(false);
    }
  };

  const handleRetry = async () => {
    if (retrying) return;
    setRetrying(true);
    try {
      await refresh();
    } finally {
      setRetrying(false);
    }
  };

  const handleQuickAddItem = () => {
    setTab('items');
    setCreateItemSignal((previous) => previous + 1);
  };

  const consumeCreateItemSignal = useCallback(() => {
    setCreateItemSignal(0);
  }, []);

  if (!authReady) {
    return (
      <div
        dir="rtl"
        className="admin-login-shell flex min-h-screen items-center justify-center bg-brand-green px-4"
      >
        <main role="status" aria-live="polite" className="text-center">
          <img
            src={brand.logoUrl}
            alt={brand.nameEn}
            referrerPolicy="no-referrer"
            className="mx-auto h-16 w-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.35)]"
          />
          <Loader2
            className="mx-auto mt-6 h-6 w-6 animate-spin text-[#FF7A1A]"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-bold text-[#FFF4E5]">
            بنتحقق من جلسة الدخول...
          </p>
        </main>
      </div>
    );
  }

  const isAuthenticated = isSupabaseConfigured
    ? supabaseAuthed
    : Boolean(token);

  if (!isAuthenticated) {
    return <AdminLogin onLoggedIn={handleLoggedIn} notice={authNotice} />;
  }

  const tabCounts: Partial<Record<AdminTab, number>> = {
    items: items.length,
    offers: offers.length,
  };

  return (
    <div
      dir="rtl"
      className="admin-shell min-h-screen bg-[#FFF4E5] text-[#0A261B]"
    >
      <header className="admin-header relative z-30 bg-[#003F2D]">
        <div className="mx-auto flex w-full max-w-[1500px] items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <img
              src={brand.logoUrl}
              alt={brand.nameEn}
              referrerPolicy="no-referrer"
              className="h-9 w-auto shrink-0 object-contain drop-shadow-[0_3px_10px_rgba(0,0,0,0.3)] sm:h-11"
            />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-extrabold leading-tight text-[#FFF4E5] sm:text-lg">
                لوحة تحكم المنيو
              </p>
              <p className="mt-0.5 hidden truncate text-[11px] font-semibold text-[#FFF4E5]/80 sm:block">
                {brand.nameAr} · إدارة الأصناف والعروض
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <HeaderSyncChip status={syncStatus} />

            <a
              href="#/"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#D04200] px-2.5 text-xs font-bold text-white transition-colors hover:bg-[#B83A00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF4E5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#003F2D] sm:px-3.5"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">عرض المنيو</span>
              <span className="sr-only sm:hidden">عرض منيو العملاء</span>
            </a>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="تسجيل الخروج"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#FFF4E5]/15 px-2.5 text-xs font-bold text-[#FFF4E5]/85 transition-colors hover:bg-[#FFF4E5]/10 hover:text-[#FFF4E5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF4E5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#003F2D] disabled:cursor-not-allowed disabled:opacity-50 sm:px-3.5"
            >
              {loggingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="h-4 w-4" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">خروج</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1500px] items-stretch lg:min-h-[calc(100vh-68px)]">
        <aside className="admin-sidebar hidden w-64 shrink-0 flex-col bg-[#003F2D] px-4 py-6 lg:sticky lg:top-0 lg:flex lg:h-screen lg:self-start lg:overflow-y-auto xl:w-72 xl:px-5">
          <div className="mb-5 flex items-center gap-2 px-2">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-sm bg-[#FF5A00]"
            />
            <p className="text-[10px] font-extrabold uppercase tracking-wide text-[#FFF4E5]/70">
              أقسام اللوحة
            </p>
          </div>

          <nav aria-label="أقسام لوحة التحكم" className="space-y-1.5">
            {TABS.map(({ id, label, Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF4E5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#003F2D] ${
                    active
                      ? 'bg-[#FFF4E5] text-[#003F2D] shadow-[0_6px_18px_rgba(0,0,0,0.18)]'
                      : 'text-[#FFF4E5]/75 hover:bg-[#FFF4E5]/8 hover:text-[#FFF4E5]'
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 shrink-0 ${
                      active ? 'text-[#B84100]' : 'text-[#FFB488]/80'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                  {typeof tabCounts[id] === 'number' && (
                    <span
                      className={`ms-auto rounded-full px-2 py-0.5 text-[10px] font-extrabold tabular-nums ${
                        active
                          ? 'bg-[#003F2D]/8 text-[#003F2D]'
                          : 'bg-[#FFF4E5]/10 text-[#FFF4E5]/85'
                      }`}
                    >
                      {tabCounts[id]}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-6 border-t border-[#FFF4E5]/10 pt-4">
            <a
              href="#/"
              className="flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-xs font-bold text-[#FFF4E5]/75 transition-colors hover:bg-[#FFF4E5]/8 hover:text-[#FFF4E5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF4E5]"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>فتح منيو العملاء</span>
            </a>
          </div>

          <div className="mt-auto space-y-3 pt-6">
            <div className="checker-tape h-2.5 w-20 rounded-sm opacity-80" />
            <div className="rounded-2xl border border-[#FFF4E5]/12 bg-[#FFF4E5]/5 p-3">
              <p className="text-[10px] font-semibold text-[#FFF4E5]/75">
                آخر تحديث محفوظ
              </p>
              <p className="mt-1 text-[11px] font-bold leading-relaxed text-[#FFF4E5]/90">
                {formatLastUpdated(overrides.updatedAt)}
              </p>
              <div className="mt-2 flex items-center gap-1.5 border-t border-[#FFF4E5]/10 pt-2 text-[10px] font-bold text-[#FFF4E5]/80">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${SYNC_STYLES[syncStatus].dot}`}
                />
                <span>{syncStatusLabel(syncStatus)}</span>
              </div>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <nav
            aria-label="أقسام لوحة التحكم"
            className="border-b border-[#003F2D]/10 bg-[#FFF4E5] lg:hidden"
          >
            <div
              ref={mobileTabsRef}
              className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-3"
            >
              {TABS.map(({ id, label, Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D04200] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF4E5] ${
                      active
                        ? 'border-[#D04200] bg-[#D04200] text-white shadow-[0_6px_16px_rgba(208,66,0,0.24)]'
                        : 'border-[#003F2D]/15 bg-[#FFFDF9] text-[#003F2D] hover:border-[#D04200]/50'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </nav>

          <main className="px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-8">
            {syncStatus === 'offline' && (
              <div
                role="status"
                className="mb-5 flex flex-wrap items-start gap-3 rounded-2xl border border-[#D04200]/25 bg-[#FFF0E8] p-3.5 text-[#7A2A00]"
              >
                <CloudOff className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold">
                    المزامنة اللحظية مش متصلة
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold leading-relaxed">
                    المنيو الأساسي ظاهر عادي. جرّب التحديث، ولو المشكلة استمرت
                    راجع الاتصال. أي تعديل يفشل هيظهر لك تنبيه واضح.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRetry}
                  disabled={retrying}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#D04200] px-3 text-xs font-bold text-white transition-colors hover:bg-[#B83A00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D04200] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF0E8] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {retrying ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{retrying ? 'بنتحقق...' : 'إعادة المحاولة'}</span>
                </button>
              </div>
            )}

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={tab}
                initial={
                  prefersReducedMotion ? false : { opacity: 0, y: 8 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
                }
                transition={{ duration: 0.18, ease: MOTION_EASE }}
              >
                {tab === 'overview' && (
                  <OverviewPanel
                    onAddItem={handleQuickAddItem}
                    onOpenItems={() => setTab('items')}
                    onOpenSettings={() => setTab('settings')}
                  />
                )}
                {tab === 'items' && (
                  <ItemsPanel
                    openCreateSignal={createItemSignal}
                    onConsumeCreateSignal={consumeCreateItemSignal}
                  />
                )}
                {tab === 'offers' && <OffersPanel />}
                {tab === 'settings' && <SettingsPanel />}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  );
};

export default function AdminApp() {
  return (
    <ToastProvider>
      <AdminAppContent />
    </ToastProvider>
  );
}

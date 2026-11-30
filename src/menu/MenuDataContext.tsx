import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  BRAND_INFO,
  CATEGORIES,
  MENU_ADDONS,
  MENU_ITEMS,
  OFFICIAL_OFFERS,
} from '../data/menuData';
import { isSupabaseConfigured } from '../lib/supabase';
import { buildMenuData } from './merge';
import {
  readMenuStateFromSupabase,
  subscribeToMenuState,
} from './supabaseRepository';
import {
  EMPTY_MENU_OVERRIDES,
  coerceMenuOverrides,
  type MenuData,
  type MenuOverrides,
} from './types';

export type MenuSyncStatus = 'connecting' | 'live' | 'offline';

interface MenuDataContextValue extends MenuData {
  overrides: MenuOverrides;
  syncStatus: MenuSyncStatus;
  refresh: () => Promise<void>;
}

const BASE_MENU = {
  items: MENU_ITEMS,
  categories: CATEGORIES,
  offers: OFFICIAL_OFFERS,
  addons: MENU_ADDONS,
  brand: BRAND_INFO,
};

const MenuDataContext = createContext<MenuDataContextValue | null>(null);

/** Normalizes both `{ overrides }` responses and raw override payloads. */
function coerceStatePayload(payload: unknown): MenuOverrides {
  if (!payload || typeof payload !== 'object') {
    return EMPTY_MENU_OVERRIDES;
  }

  const candidate = payload as { overrides?: unknown; updatedAt?: unknown };
  const overrides = coerceMenuOverrides(candidate.overrides ?? payload);
  const updatedAt =
    typeof candidate.updatedAt === 'string'
      ? candidate.updatedAt
      : overrides.updatedAt;

  return { ...overrides, updatedAt: updatedAt ?? null };
}

export const MenuDataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [overrides, setOverrides] = useState<MenuOverrides>(EMPTY_MENU_OVERRIDES);
  const [syncStatus, setSyncStatus] = useState<MenuSyncStatus>('connecting');

  const refresh = useCallback(async () => {
    try {
      if (isSupabaseConfigured) {
        const state = await readMenuStateFromSupabase();
        setOverrides(state.overrides);
        setSyncStatus('live');
        return;
      }

      const response = await fetch('/api/menu/state', {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (!response.ok) throw new Error(`Menu API responded ${response.status}`);

      const payload = (await response.json()) as unknown;
      setOverrides(coerceStatePayload(payload));
      setSyncStatus('live');
    } catch {
      // A static deploy without an API still renders the shipped menu.
      setSyncStatus('offline');
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (isSupabaseConfigured) {
      try {
        return subscribeToMenuState({
          onState: (state) => {
            setOverrides(state.overrides);
            setSyncStatus('live');
          },
          onStatus: (status) => {
            setSyncStatus(status === 'connected' ? 'live' : 'offline');
          },
        });
      } catch {
        setSyncStatus('offline');
        return;
      }
    }

    if (typeof window === 'undefined' || typeof EventSource === 'undefined') {
      return;
    }

    const source = new EventSource('/api/menu/stream');
    const handleState = (event: MessageEvent) => {
      try {
        const payload = JSON.parse(event.data) as unknown;
        setOverrides(coerceStatePayload(payload));
        setSyncStatus('live');
      } catch {
        // Ignore malformed events and wait for the next broadcast.
      }
    };

    source.addEventListener('menu-state', handleState as EventListener);
    source.onopen = () => setSyncStatus('live');
    source.onerror = () => setSyncStatus('offline');

    return () => {
      source.removeEventListener('menu-state', handleState as EventListener);
      source.close();
    };
  }, []);

  // Realtime is the primary path, but a focus/visibility refetch closes the
  // gap after sleep, tab restores and dropped websocket connections.
  useEffect(() => {
    if (!isSupabaseConfigured || typeof window === 'undefined') return;

    const handleFocus = () => {
      if (document.visibilityState === 'hidden') return;
      void refresh();
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);
    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
    };
  }, [refresh]);

  const menu = useMemo(() => buildMenuData(BASE_MENU, overrides), [overrides]);

  const value = useMemo<MenuDataContextValue>(
    () => ({ ...menu, overrides, syncStatus, refresh }),
    [menu, overrides, syncStatus, refresh]
  );

  return (
    <MenuDataContext.Provider value={value}>{children}</MenuDataContext.Provider>
  );
};

export function useMenuData(): MenuDataContextValue {
  const context = useContext(MenuDataContext);
  if (!context) {
    throw new Error('useMenuData must be used inside MenuDataProvider');
  }
  return context;
}

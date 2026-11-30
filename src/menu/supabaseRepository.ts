import { requireSupabase } from '../lib/supabase';
import {
  coerceMenuOverrides,
  type MenuOverrides,
  type MenuStateResponse,
} from './types';

export const MENU_STATE_ID = 'main';
export const MENU_STATE_TABLE = 'menu_state';

interface MenuStateRow {
  data?: unknown;
  updated_at?: string | null;
}

export type MenuRealtimeStatus =
  | 'connected'
  | 'disconnected'
  | 'error';

export interface MenuStateSubscriptionHandlers {
  onState: (state: MenuStateResponse) => void;
  onStatus?: (status: MenuRealtimeStatus) => void;
}

function normalizeRow(row: MenuStateRow | null): MenuStateResponse {
  const overrides = coerceMenuOverrides(row?.data);
  const updatedAt =
    typeof row?.updated_at === 'string' && row.updated_at
      ? row.updated_at
      : overrides.updatedAt;

  return {
    overrides: { ...overrides, updatedAt: updatedAt ?? null },
    updatedAt: updatedAt ?? null,
  };
}

/**
 * Reads the single menu_state row. The table is publicly readable by design;
 * anon clients use this for the customer menu and Realtime subscription.
 */
export async function readMenuStateFromSupabase(): Promise<MenuStateResponse> {
  const client = requireSupabase();
  const { data, error } = await client
    .from(MENU_STATE_TABLE)
    .select('data, updated_at')
    .eq('id', MENU_STATE_ID)
    .maybeSingle();

  if (error) throw error;
  return normalizeRow(data as MenuStateRow | null);
}

/**
 * Read-modify-write the whole JSONB document.
 *
 * The app is intentionally single-admin: concurrent saves can overwrite each
 * other (last write wins). This is documented in README.md.
 */
export async function writeMenuStateToSupabase(
  overrides: MenuOverrides
): Promise<MenuStateResponse> {
  const client = requireSupabase();
  const updatedAt = new Date().toISOString();
  const data: MenuOverrides = { ...overrides, updatedAt };

  const { data: row, error } = await client
    .from(MENU_STATE_TABLE)
    .upsert(
      {
        id: MENU_STATE_ID,
        data,
        updated_at: updatedAt,
      },
      { onConflict: 'id' }
    )
    .select('data, updated_at')
    .single();

  if (error) throw error;
  return normalizeRow(row as MenuStateRow | null);
}

/**
 * Subscribes to the single row via Supabase Realtime.
 *
 * Requires supabase/schema.sql to have been run (Realtime publication + RLS).
 * Returns an unsubscribe function suitable for a React effect cleanup.
 */
let channelSequence = 0;

export function subscribeToMenuState(
  handlers: MenuStateSubscriptionHandlers
): () => void {
  const client = requireSupabase();
  channelSequence += 1;
  let active = true;

  const channel = client
    // A unique topic avoids StrictMode/remount collisions while the previous
    // async removeChannel() cleanup is still settling.
    .channel(`wa7ed-menu-state-main-${channelSequence}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: MENU_STATE_TABLE,
        filter: `id=eq.${MENU_STATE_ID}`,
      },
      (payload) => {
        if (!active) return;
        if (payload.eventType === 'DELETE') {
          // Deletes are not part of the admin flow, but stay consistent if the
          // row is removed manually from the SQL editor.
          void readMenuStateFromSupabase()
            .then((state) => {
              if (active) handlers.onState(state);
            })
            .catch(() => {
              if (active) handlers.onStatus?.('error');
            });
          return;
        }

        const row = payload.new as MenuStateRow | null;
        if (!row) return;
        handlers.onState(normalizeRow(row));
      }
    )
    .subscribe((status) => {
      if (!active) return;
      if (status === 'SUBSCRIBED') {
        handlers.onStatus?.('connected');
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        handlers.onStatus?.('error');
      } else if (status === 'CLOSED') {
        handlers.onStatus?.('disconnected');
      }
    });

  return () => {
    active = false;
    void client.removeChannel(channel);
  };
}

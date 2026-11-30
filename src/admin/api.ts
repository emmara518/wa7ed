import type { BrandInfo, MenuItem, OfferDeal } from '../types/menu';
import type {
  ItemOverride,
  MenuOverrides,
  MenuStateResponse,
  OfferOverride,
} from '../menu/types';
import {
  isSupabaseConfigured,
  supabase,
} from '../lib/supabase';
import {
  readMenuStateFromSupabase,
  writeMenuStateToSupabase,
} from '../menu/supabaseRepository';

export const ADMIN_TOKEN_KEY = 'wa7ed_admin_token';

const NETWORK_ERROR_MESSAGE =
  'تعذر الاتصال بالسيرفر. اتأكد من اتصالك بالإنترنت وحاول تاني.';

const SUPABASE_NETWORK_ERROR_MESSAGE =
  'تعذر الاتصال بـ Supabase. اتأكد من اتصالك بالإنترنت وحاول تاني.';

export interface LoginResponse {
  token: string;
  expiresAt?: string | number | null;
}

export interface AdminLoginCredentials {
  email?: string;
  password: string;
}

export class AdminApiError extends Error {
  readonly status: number | null;

  constructor(message: string, status: number | null = null) {
    super(message);
    this.name = 'AdminApiError';
    this.status = status;
  }
}

/* -------------------------------------------------------------------------- */
/*                              Token helpers                                 */
/* -------------------------------------------------------------------------- */

/**
 * Local-mode token helpers. In Supabase mode the Supabase client persists its
 * own session; these helpers are still used by the local Express fallback.
 */
export function readStoredAdminToken(): string {
  if (typeof window === 'undefined') return '';
  try {
    const raw = window.sessionStorage.getItem(ADMIN_TOKEN_KEY);
    if (!raw) return '';
    try {
      const parsed = JSON.parse(raw) as unknown;
      return typeof parsed === 'string' ? parsed : '';
    } catch {
      return raw;
    }
  } catch {
    return '';
  }
}

export function writeStoredAdminToken(token: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(ADMIN_TOKEN_KEY, JSON.stringify(token));
  } catch {
    // Storage can be unavailable in private mode. The in-memory token still works.
  }
}

export function clearStoredAdminToken(): void {
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    } catch {
      // Ignore storage errors.
    }
  }
  cachedToken = null;
  tokenInitialized = true;
}

let cachedToken: string | null = null;
let tokenInitialized = false;

/** Keeps the token in memory so writes immediately after login are authorised. */
export function setAdminToken(token: string | null): void {
  cachedToken = token && token.trim() ? token.trim() : null;
  tokenInitialized = true;
}

export function getAdminToken(): string | null {
  if (!tokenInitialized) {
    tokenInitialized = true;
    cachedToken = readStoredAdminToken() || null;
  }
  return cachedToken;
}

/* -------------------------------------------------------------------------- */
/*                          Unauthorized (401) signal                         */
/* -------------------------------------------------------------------------- */

type UnauthorizedListener = () => void;
const unauthorizedListeners = new Set<UnauthorizedListener>();

export function onUnauthorized(listener: UnauthorizedListener): () => void {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

function notifyUnauthorized(): void {
  unauthorizedListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // One bad listener must not block the others.
    }
  });
}

/* -------------------------------------------------------------------------- */
/*                               Fetch helper                                 */
/* -------------------------------------------------------------------------- */

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  auth?: boolean;
  fallbackMessage?: string;
}

function statusFallback(status: number): string {
  if (status === 400) return 'البيانات اللي اتبعتت مش مكتملة. راجع الحقول وحاول تاني.';
  if (status === 401) return 'انتهت جلسة الدخول. سجّل الدخول من جديد.';
  if (status === 403) return 'مش عندك صلاحية تعمل الإجراء ده.';
  if (status === 404) return 'الحاجة المطلوبة مش موجودة. حدّث الصفحة وحاول تاني.';
  if (status === 409) return 'في تعارض في البيانات. حدّث الصفحة وحاول تاني.';
  if (status === 413) return 'البيانات كبيرة أكتر من اللازم.';
  if (status === 429) return 'محاولات كتير في وقت قصير. استنى شوية وحاول تاني.';
  if (status >= 500) return 'في مشكلة في السيرفر. جرّب تاني بعد شوية.';
  return 'حصل خطأ غير متوقع. جرّب تاني.';
}

function readServerError(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return null;
  const error = (payload as { error?: unknown }).error;
  if (typeof error === 'string' && error.trim()) return error.trim();
  return null;
}

async function request<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = 'GET', body, auth = true, fallbackMessage } = options;

  const headers = new Headers({ Accept: 'application/json' });
  if (body !== undefined) headers.set('Content-Type', 'application/json');

  const token = getAdminToken();
  if (auth && token) headers.set('Authorization', `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
    });
  } catch {
    throw new AdminApiError(NETWORK_ERROR_MESSAGE);
  }

  let payload: unknown = null;
  if (response.status !== 204) {
    const text = await response.text();
    if (text) {
      try {
        payload = JSON.parse(text) as unknown;
      } catch {
        payload = null;
      }
    }
  }

  if (response.status === 401 && auth) {
    // A stale token must never keep the dashboard pretending it is signed in.
    clearStoredAdminToken();
    notifyUnauthorized();
  }

  if (!response.ok) {
    const message =
      readServerError(payload) ??
      (response.status === 401 && fallbackMessage
        ? fallbackMessage
        : null) ??
      statusFallback(response.status);
    throw new AdminApiError(message, response.status);
  }

  return payload as T;
}

/* -------------------------------------------------------------------------- */
/*                       Supabase helpers / error mapping                     */
/* -------------------------------------------------------------------------- */

interface SupabaseErrorLike {
  status?: unknown;
  code?: unknown;
  name?: unknown;
  message?: unknown;
}

function supabaseErrorStatus(error: unknown): number | null {
  const status = (error as SupabaseErrorLike | null)?.status;
  return typeof status === 'number' ? status : null;
}

function supabaseErrorCode(error: unknown): string {
  const code = (error as SupabaseErrorLike | null)?.code;
  return typeof code === 'string' || typeof code === 'number'
    ? String(code)
    : '';
}

function supabaseErrorMessage(error: unknown): string {
  const message = (error as SupabaseErrorLike | null)?.message;
  return typeof message === 'string' ? message : '';
}

function isSupabaseSessionError(error: unknown): boolean {
  if (error instanceof AdminApiError) return error.status === 401;

  const status = supabaseErrorStatus(error);
  const code = supabaseErrorCode(error).toUpperCase();
  const name = String((error as SupabaseErrorLike | null)?.name ?? '');
  const message = supabaseErrorMessage(error).toLowerCase();

  return (
    status === 401 ||
    code === 'PGRST301' ||
    name === 'AuthSessionMissingError' ||
    /jwt|refresh token|session (missing|expired)|not authenticated|invalid claim/.test(
      message
    )
  );
}

function isSupabasePermissionError(error: unknown): boolean {
  const status = supabaseErrorStatus(error);
  const code = supabaseErrorCode(error).toUpperCase();
  const message = supabaseErrorMessage(error).toLowerCase();

  return (
    status === 403 ||
    code === '42501' ||
    /row-level security|permission denied|not allowed/.test(message)
  );
}

function toSupabaseAdminError(
  error: unknown,
  fallback: string
): AdminApiError {
  if (error instanceof AdminApiError) return error;

  const status = supabaseErrorStatus(error);
  const code = supabaseErrorCode(error).toUpperCase();
  const message = supabaseErrorMessage(error).toLowerCase();

  if (
    code === '42P01' ||
    code === 'PGRST205' ||
    /could not find the table|relation .* does not exist/.test(message)
  ) {
    return new AdminApiError(
      'جدول menu_state مش موجود في Supabase. نفّذ ملف supabase/schema.sql الأول.',
      500
    );
  }

  if (isSupabasePermissionError(error)) {
    return new AdminApiError(
      'مش عندك صلاحية تعديل المنيو. اتأكد إنك داخل بحساب مسؤول موثوق.',
      403
    );
  }

  if (
    /failed to fetch|fetch failed|networkerror|network request failed|load failed/.test(
      message
    )
  ) {
    return new AdminApiError(SUPABASE_NETWORK_ERROR_MESSAGE);
  }

  if (
    status === 429 ||
    /rate limit|too many requests|email rate limit/.test(message)
  ) {
    return new AdminApiError(
      'محاولات كتير في وقت قصير. استنى شوية وحاول تاني.',
      429
    );
  }

  if (status !== null && status >= 500) {
    return new AdminApiError(
      'في مشكلة في خدمة Supabase. جرّب تاني بعد شوية.',
      status
    );
  }

  return new AdminApiError(fallback, status);
}

function requireSupabaseClient() {
  if (!supabase) {
    throw new AdminApiError(
      'إعدادات Supabase مش مكتملة على الموقع. راجع متغيرات البيئة.',
      500
    );
  }
  return supabase;
}

async function clearSupabaseSessionLocally(): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    await supabase.auth.signOut({ scope: 'local' });
  } catch {
    // Clearing the in-memory app state is still the right fallback.
  }
}

async function failSupabaseSession(): Promise<AdminApiError> {
  await clearSupabaseSessionLocally();
  setAdminToken(null);
  clearStoredAdminToken();
  notifyUnauthorized();
  return new AdminApiError(
    'انتهت جلسة الدخول. سجّل الدخول من جديد عشان تكمل تعديلاتك.',
    401
  );
}

function cloneOverrides(overrides: MenuOverrides): MenuOverrides {
  if (typeof structuredClone === 'function') {
    return structuredClone(overrides);
  }
  return JSON.parse(JSON.stringify(overrides)) as MenuOverrides;
}

/**
 * Single-admin read-modify-write of the JSONB document. Concurrent writers can
 * overwrite each other (last write wins); this is intentional for the simple
 * one-admin workflow and documented in README.md.
 */
async function withSupabaseWrite(
  mutate: (draft: MenuOverrides) => void,
  fallback: string
): Promise<MenuStateResponse> {
  const client = requireSupabaseClient();

  try {
    const { data: sessionData, error: sessionError } =
      await client.auth.getSession();
    if (sessionError) throw sessionError;
    if (!sessionData.session) throw await failSupabaseSession();

    const current = await readMenuStateFromSupabase();
    const draft = cloneOverrides(current.overrides);
    mutate(draft);
    draft.updatedAt = new Date().toISOString();
    return await writeMenuStateToSupabase(draft);
  } catch (caught) {
    if (caught instanceof AdminApiError) throw caught;
    if (isSupabaseSessionError(caught)) {
      throw await failSupabaseSession();
    }
    throw toSupabaseAdminError(caught, fallback);
  }
}

async function loginWithLocalPassword(
  password: string
): Promise<LoginResponse> {
  const data = await request<LoginResponse>('/api/admin/login', {
    method: 'POST',
    body: { password },
    auth: false,
    fallbackMessage:
      'كلمة المرور مش صحيحة. راجع كلمة المرور وحاول تاني.',
  });

  if (!data || typeof data.token !== 'string' || !data.token.trim()) {
    throw new AdminApiError('رد السيرفر مش مكتمل. جرّب تسجيل الدخول تاني.');
  }

  return data;
}

async function loginWithSupabase(
  credentials: AdminLoginCredentials
): Promise<LoginResponse> {
  const client = requireSupabaseClient();
  const email = credentials.email?.trim() ?? '';

  if (!email) {
    throw new AdminApiError('اكتب البريد الإلكتروني للمسؤول.', 400);
  }
  if (!credentials.password) {
    throw new AdminApiError('اكتب كلمة المرور.', 400);
  }

  try {
    const { data, error } = await client.auth.signInWithPassword({
      email,
      password: credentials.password,
    });
    if (error) throw error;
    if (!data.session) {
      throw new AdminApiError(
        'جلسة الدخول مش مكتملة. جرّب تسجيل الدخول تاني.'
      );
    }

    // Never leave a stale local-mode token around after a Supabase login.
    setAdminToken(null);
    clearStoredAdminToken();

    return {
      token: data.session.access_token,
      expiresAt: data.session.expires_at
        ? new Date(data.session.expires_at * 1000).toISOString()
        : null,
    };
  } catch (caught) {
    if (caught instanceof AdminApiError) throw caught;

    const status = supabaseErrorStatus(caught);
    const code = supabaseErrorCode(caught).toLowerCase();
    const message = supabaseErrorMessage(caught).toLowerCase();

    if (
      code === 'email_not_confirmed' ||
      /email not confirmed/.test(message)
    ) {
      throw new AdminApiError(
        'البريد الإلكتروني للمسؤول لسه محتاج تأكيد. راجع بريدك أو أكّده من Supabase.',
        403
      );
    }

    if (
      code === 'invalid_credentials' ||
      /invalid login credentials/.test(message) ||
      status === 400
    ) {
      throw new AdminApiError(
        'البريد الإلكتروني أو كلمة المرور مش صحيحة.',
        401
      );
    }

    throw toSupabaseAdminError(
      caught,
      'تعذر تسجيل الدخول. راجع بياناتك وحاول تاني.'
    );
  }
}

/* -------------------------------------------------------------------------- */
/*                         Supabase auth lifecycle                            */
/* -------------------------------------------------------------------------- */

/** Used by AdminApp to check an existing Supabase session on page load. */
export async function getCurrentAdminSession(): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) {
    return Boolean(getAdminToken());
  }

  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) return false;
    return Boolean(data.session);
  } catch {
    return false;
  }
}

/**
 * Subscribes AdminApp to Supabase auth changes. No-op in local mode.
 * Supabase warns against awaiting other Supabase calls inside this callback.
 */
export function onAdminAuthChange(
  listener: (authenticated: boolean) => void
): () => void {
  if (!isSupabaseConfigured || !supabase) return () => {};

  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    listener(Boolean(session));
  });

  return () => {
    data.subscription.unsubscribe();
  };
}

/** Clears whichever session mode is active. Safe to call repeatedly. */
export async function clearAdminSession(): Promise<void> {
  await clearSupabaseSessionLocally();
  setAdminToken(null);
  clearStoredAdminToken();
}

/* -------------------------------------------------------------------------- */
/*                                 Endpoints                                  */
/* -------------------------------------------------------------------------- */

export const adminApi = {
  /**
   * `login(password)` keeps the legacy local signature.
   * In Supabase mode pass `{ email, password }`.
   */
  async login(
    credentials: string | AdminLoginCredentials
  ): Promise<LoginResponse> {
    if (isSupabaseConfigured) {
      const normalized =
        typeof credentials === 'string'
          ? { password: credentials }
          : credentials;
      return loginWithSupabase(normalized);
    }

    const password =
      typeof credentials === 'string'
        ? credentials
        : credentials.password;
    return loginWithLocalPassword(password);
  },

  async logout(): Promise<void> {
    if (isSupabaseConfigured) {
      const client = requireSupabaseClient();
      try {
        const { error } = await client.auth.signOut({ scope: 'local' });
        if (error) throw error;
      } catch (caught) {
        throw toSupabaseAdminError(
          caught,
          'تعذر تسجيل الخروج. جرّب تاني.'
        );
      } finally {
        setAdminToken(null);
        clearStoredAdminToken();
      }
      return;
    }

    await request<void>('/api/admin/logout', { method: 'POST' });
  },

  async getMenuState(): Promise<MenuStateResponse> {
    if (isSupabaseConfigured) {
      try {
        return await readMenuStateFromSupabase();
      } catch (caught) {
        if (isSupabaseSessionError(caught)) {
          throw await failSupabaseSession();
        }
        throw toSupabaseAdminError(
          caught,
          'تعذر تحميل بيانات المنيو من Supabase.'
        );
      }
    }

    return request<MenuStateResponse>('/api/menu/state', { auth: false });
  },

  async updateItem(
    id: string,
    patch: ItemOverride
  ): Promise<MenuStateResponse> {
    if (isSupabaseConfigured) {
      return withSupabaseWrite(
        (draft) => {
          draft.items[id] = { ...(draft.items[id] ?? {}), ...patch };
        },
        'تعذر حفظ تعديلات الصنف. جرّب تاني.'
      );
    }

    return request<MenuStateResponse>(`/api/admin/items/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: { patch },
    });
  },

  async createItem(item: MenuItem): Promise<MenuStateResponse> {
    if (isSupabaseConfigured) {
      return withSupabaseWrite(
        (draft) => {
          if (
            Object.hasOwn(draft.items, item.id) ||
            draft.customItems.some((custom) => custom.id === item.id)
          ) {
            throw new AdminApiError('معرّف العنصر مستخدم بالفعل', 409);
          }
          draft.customItems.push(item);
        },
        'تعذر إضافة الصنف. جرّب تاني.'
      );
    }

    return request<MenuStateResponse>('/api/admin/items', {
      method: 'POST',
      body: { item },
    });
  },

  async deleteItem(id: string): Promise<MenuStateResponse> {
    if (isSupabaseConfigured) {
      return withSupabaseWrite(
        (draft) => {
          draft.items[id] = { ...(draft.items[id] ?? {}), deleted: true };
        },
        'تعذر حذف الصنف. جرّب تاني.'
      );
    }

    return request<MenuStateResponse>(`/api/admin/items/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  async restoreItem(id: string): Promise<MenuStateResponse> {
    if (isSupabaseConfigured) {
      return withSupabaseWrite(
        (draft) => {
          const existing = draft.items[id];
          if (!existing) return;
          const { deleted: _deleted, ...rest } = existing;
          if (Object.keys(rest).length === 0) {
            delete draft.items[id];
          } else {
            draft.items[id] = { ...rest, deleted: false };
          }
        },
        'تعذر استعادة الصنف. جرّب تاني.'
      );
    }

    return request<MenuStateResponse>(
      `/api/admin/items/${encodeURIComponent(id)}/restore`,
      { method: 'POST' }
    );
  },

  async updateOffer(
    id: string,
    patch: OfferOverride
  ): Promise<MenuStateResponse> {
    if (isSupabaseConfigured) {
      return withSupabaseWrite(
        (draft) => {
          draft.offers[id] = { ...(draft.offers[id] ?? {}), ...patch };
        },
        'تعذر حفظ تعديلات العرض. جرّب تاني.'
      );
    }

    return request<MenuStateResponse>(
      `/api/admin/offers/${encodeURIComponent(id)}`,
      { method: 'PUT', body: { patch } }
    );
  },

  async createOffer(offer: OfferDeal): Promise<MenuStateResponse> {
    if (isSupabaseConfigured) {
      return withSupabaseWrite(
        (draft) => {
          if (
            Object.hasOwn(draft.offers, offer.id) ||
            draft.customOffers.some((custom) => custom.id === offer.id)
          ) {
            throw new AdminApiError('معرّف العرض مستخدم بالفعل', 409);
          }
          draft.customOffers.push(offer);
        },
        'تعذر إضافة العرض. جرّب تاني.'
      );
    }

    return request<MenuStateResponse>('/api/admin/offers', {
      method: 'POST',
      body: { offer },
    });
  },

  async deleteOffer(id: string): Promise<MenuStateResponse> {
    if (isSupabaseConfigured) {
      return withSupabaseWrite(
        (draft) => {
          draft.offers[id] = { ...(draft.offers[id] ?? {}), deleted: true };
        },
        'تعذر حذف العرض. جرّب تاني.'
      );
    }

    return request<MenuStateResponse>(
      `/api/admin/offers/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
  },

  async restoreOffer(id: string): Promise<MenuStateResponse> {
    if (isSupabaseConfigured) {
      return withSupabaseWrite(
        (draft) => {
          const existing = draft.offers[id];
          if (!existing) return;
          const { deleted: _deleted, ...rest } = existing;
          if (Object.keys(rest).length === 0) {
            delete draft.offers[id];
          } else {
            draft.offers[id] = { ...rest, deleted: false };
          }
        },
        'تعذر استعادة العرض. جرّب تاني.'
      );
    }

    return request<MenuStateResponse>(
      `/api/admin/offers/${encodeURIComponent(id)}/restore`,
      { method: 'POST' }
    );
  },

  async updateBrand(patch: Partial<BrandInfo>): Promise<MenuStateResponse> {
    if (isSupabaseConfigured) {
      return withSupabaseWrite(
        (draft) => {
          draft.brand = { ...draft.brand, ...patch };
        },
        'تعذر حفظ إعدادات المطعم. جرّب تاني.'
      );
    }

    return request<MenuStateResponse>('/api/admin/brand', {
      method: 'PUT',
      body: { patch },
    });
  },

  async reset(): Promise<MenuStateResponse> {
    if (isSupabaseConfigured) {
      return withSupabaseWrite(
        (draft) => {
          draft.items = {};
          draft.customItems = [];
          draft.offers = {};
          draft.customOffers = [];
          draft.brand = {};
        },
        'تعذر إعادة تعيين المنيو. جرّب تاني.'
      );
    }

    return request<MenuStateResponse>('/api/admin/reset', { method: 'POST' });
  },
};

export function isUnauthorizedError(error: unknown): boolean {
  return error instanceof AdminApiError && error.status === 401;
}

/** Always returns Arabic copy that is safe to show inside a toast or alert. */
export function getAdminErrorMessage(error: unknown): string {
  if (error instanceof AdminApiError) return error.message;
  return 'حصل خطأ غير متوقع. جرّب تاني.';
}

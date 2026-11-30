import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, LockKeyhole } from 'lucide-react';
import { BRAND_INFO } from '../data/menuData';
import { ADMIN_EMAIL, isSupabaseConfigured } from '../lib/supabase';
import { Field } from './components/Field';
import { IconButton, PrimaryButton } from '../components/ui';
import { InlineAlert } from './components/InlineAlert';
import { adminApi, getAdminErrorMessage } from './api';

interface AdminLoginProps {
  onLoggedIn: (token: string) => void;
  notice?: string | null;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  onLoggedIn,
  notice,
}) => {
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [emailError, setEmailError] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const passwordRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    // Autofocus after the panel paints; works reliably on mobile too.
    const timer = window.setTimeout(() => {
      if (isSupabaseConfigured && !ADMIN_EMAIL) {
        emailRef.current?.focus({ preventScroll: true });
      } else {
        passwordRef.current?.focus({ preventScroll: true });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;

    let hasError = false;
    setError('');

    if (isSupabaseConfigured) {
      const trimmedEmail = email.trim();
      if (!trimmedEmail) {
        setEmailError('اكتب البريد الإلكتروني للمسؤول.');
        emailRef.current?.focus();
        hasError = true;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        setEmailError('اكتب بريد إلكتروني صحيح.');
        emailRef.current?.focus();
        hasError = true;
      } else {
        setEmailError('');
      }
    }

    if (!password.trim()) {
      setError('اكتب كلمة المرور الأول.');
      passwordRef.current?.focus();
      hasError = true;
    }

    if (hasError) return;

    setPending(true);

    try {
      const result = isSupabaseConfigured
        ? await adminApi.login({ email: email.trim(), password })
        : await adminApi.login(password);
      onLoggedIn(result.token);
    } catch (caught) {
      setError(getAdminErrorMessage(caught));
      passwordRef.current?.focus();
    } finally {
      setPending(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="admin-login-shell relative flex min-h-screen flex-col overflow-hidden bg-brand-green text-[#FFF4E5]"
    >
      <div
        aria-hidden="true"
        className="checker-hero-orange pointer-events-none absolute -left-10 top-16 h-40 w-24 -rotate-12 opacity-25 sm:h-56 sm:w-32"
      />
      <div
        aria-hidden="true"
        className="checker-hero-cream pointer-events-none absolute -right-8 bottom-10 h-32 w-20 rotate-6 opacity-10 sm:h-44 sm:w-28"
      />

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-[430px]">
          <div className="mb-6 text-center">
            <img
              src={BRAND_INFO.logoUrl}
              alt={BRAND_INFO.nameEn}
              referrerPolicy="no-referrer"
              className="mx-auto h-16 w-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.35)] sm:h-20"
            />
            <h1 className="type-h1 mt-4 text-[#FFF4E5]">لوحة تحكم المنيو</h1>
            <p className="mt-1.5 text-xs font-semibold text-[#FFF4E5]/80">
              إدارة أصناف وعروض {BRAND_INFO.nameAr}
            </p>
          </div>

          <div className="rounded-3xl border border-[#FFF4E5]/50 bg-[#FFFDF9] p-5 text-[#0A261B] shadow-2xl sm:p-8">
            <div className="mb-5 flex items-start gap-3">
              <span
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D04200]/10 text-[#B84100]"
              >
                <LockKeyhole className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <div>
                <h2 className="type-section text-[#003F2D]">تسجيل الدخول</h2>
                <p className="mt-0.5 text-[11px] font-semibold leading-relaxed text-[#526A5F]">
                  {isSupabaseConfigured
                    ? 'ادخل ببريد حساب المسؤول وكلمة المرور للوصول لتعديلات المنيو.'
                    : 'ادخل كلمة مرور المسؤول للوصول لتعديلات المنيو.'}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {notice && (
                <InlineAlert tone="warning" title="انتهت الجلسة">
                  {notice}
                </InlineAlert>
              )}

              {error && (
                <InlineAlert
                  id="admin-login-error"
                  tone="error"
                  title="مش قادرين ندخّلك"
                >
                  {error}
                </InlineAlert>
              )}
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
              {isSupabaseConfigured && (
                <Field
                  id="admin-email"
                  label="البريد الإلكتروني"
                  required
                  error={emailError}
                >
                  <input
                    ref={emailRef}
                    id="admin-email"
                    type="email"
                    inputMode="email"
                    dir="ltr"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (emailError) setEmailError('');
                      if (error) setError('');
                    }}
                    placeholder="admin@example.com"
                    autoComplete="username"
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={
                      emailError ? 'admin-email-error' : undefined
                    }
                    className="min-h-[50px] w-full rounded-xl border border-[#003F2D]/15 bg-[#FFF4E5] px-3.5 py-3 text-left text-base font-medium text-[#0A261B] placeholder:text-[#526A5F] transition-colors focus:border-[#D04200] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D04200] focus-visible:ring-offset-1 focus-visible:ring-offset-[#FFFDF9]"
                  />
                </Field>
              )}

              <Field id="admin-password" label="كلمة المرور" required>
                <div className="relative">
                  <input
                    ref={passwordRef}
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (error) setError('');
                    }}
                    placeholder="اكتب كلمة المرور"
                    autoComplete="current-password"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'admin-login-error' : undefined}
                    className="min-h-[50px] w-full rounded-xl border border-[#003F2D]/15 bg-[#FFF4E5] py-3 pl-14 pr-3.5 text-base font-medium text-[#0A261B] placeholder:text-[#526A5F] transition-colors focus:border-[#D04200] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D04200] focus-visible:ring-offset-1 focus-visible:ring-offset-[#FFFDF9]"
                  />
                  <IconButton
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={
                      showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'
                    }
                    aria-pressed={showPassword}
                    className="absolute left-1.5 top-1/2 min-h-[44px] min-w-[44px] -translate-y-1/2 text-[#526A5F] hover:text-[#003F2D]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </IconButton>
                </div>
              </Field>

              <PrimaryButton
                type="submit"
                fullWidth
                size="lg"
                disabled={pending}
              >
                {pending ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>
                      {isSupabaseConfigured
                        ? 'بنتحقق من بيانات الدخول...'
                        : 'بنتحقق من كلمة المرور...'}
                    </span>
                  </>
                ) : (
                  <span>دخول للوحة التحكم</span>
                )}
              </PrimaryButton>
            </form>

            <div className="mt-5 flex items-start gap-2 rounded-xl border border-dashed border-[#003F2D]/15 bg-[#FFF4E5] px-3.5 py-3">
              <Lock
                aria-hidden="true"
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B84100]"
              />
              <p className="text-[11px] font-semibold leading-relaxed text-[#526A5F]">
                {isSupabaseConfigured
                  ? 'الدخول متاح لحسابات المسؤولين فقط. لو مش عندك حساب، كلّم مسؤول النظام.'
                  : 'كلمة المرور لدى مسؤول النظام'}
              </p>
            </div>
          </div>

          <div className="mt-5 text-center">
            <a
              href="#/"
              className="admin-login-back inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold text-[#FFF4E5]/90 transition-colors hover:bg-white/10 hover:text-[#FFF4E5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF4E5]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>العودة لمنيو العملاء</span>
            </a>
          </div>
        </div>
      </main>

      <footer className="relative z-10 pb-5 text-center text-[10px] font-semibold tracking-wide text-[#FFF4E5]/70">
        {BRAND_INFO.nameEn} · إدارة المنيو الرقمي
      </footer>
    </div>
  );
};

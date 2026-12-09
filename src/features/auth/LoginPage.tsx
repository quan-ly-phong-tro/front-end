import { useState } from 'react';
import { Form, Input, Skeleton } from 'antd';
import { useMutation } from '@tanstack/react-query';
import {
  ArrowRight,
  Clock3,
  Lock,
  Mail,
  RefreshCw,
  Wrench,
} from 'lucide-react';
import { Link, Navigate, useSearchParams } from 'react-router';
import { roleHome } from '@/app/rolePaths';
import {
  buildGoogleOAuthRedirectUrl,
  GOOGLE_AUTH_URL,
  GOOGLE_CLIENT_ID,
  requestGoogleAccessToken,
} from '@/features/auth/googleAuth';
import { login, loginWithGoogle } from '@/shared/api/auth';
import { AppFooter } from '@/shared/components/AppFooter';
import { BrandLogo } from '@/shared/components/BrandLogo';
import { StatusBadge } from '@/shared/components/StatusBadge';
import { ThemeSwitcher } from '@/shared/components/ThemeSwitcher';
import { AppButton, AppNotice } from '@/shared/components/ui';
import { useRole } from '@/shared/hooks/useRole';
import { getErrorMessage } from '@/shared/utils/error';

interface LoginFields {
  readonly identity: string;
  readonly password: string;
}

function loginIdentity(identity: string): string {
  const value = identity.trim().toLowerCase();
  return import.meta.env.DEV && value === 'admin' ? 'admin@example.test' : value;
}

function isLoginIdentity(value: string): boolean {
  const identity = loginIdentity(value);
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity)
    || /^\+?[0-9]{9,15}$/.test(identity.replace(/[\s().-]/g, ''));
}

function GoogleIcon() {
  return (
    <svg className="h-[18px] w-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function LoginPage() {
  const { account, isChecking, sessionError, startSession, endSession, retrySession } = useRole();
  const [searchParams, setSearchParams] = useSearchParams();
  const [gmailNotice, setGmailNotice] = useState<{
    readonly tone: 'info' | 'error';
    readonly message: string;
  } | null>(null);

  const oauthErrorParam = searchParams.get('oauth_error') || searchParams.get('error');

  const request = useMutation({ mutationFn: login, onSuccess: startSession, gcTime: 0 });
  const googleRequest = useMutation({
    mutationFn: async () => {
      const accessToken = await requestGoogleAccessToken(GOOGLE_CLIENT_ID);
      return loginWithGoogle({ accessToken });
    },
    onSuccess: startSession,
    gcTime: 0,
  });

  const isSubmitting = request.isPending || googleRequest.isPending;

  const clearAuthNotices = () => {
    if (request.isError) request.reset();
    if (googleRequest.isError) googleRequest.reset();
    if (gmailNotice) setGmailNotice(null);
    if (oauthErrorParam) {
      const next = new URLSearchParams(searchParams);
      next.delete('oauth_error');
      next.delete('error');
      setSearchParams(next, { replace: true });
    }
  };

  const handleGmailLogin = () => {
    clearAuthNotices();

    if (GOOGLE_CLIENT_ID) {
      googleRequest.mutate();
      return;
    }

    if (GOOGLE_AUTH_URL) {
      window.location.assign(buildGoogleOAuthRedirectUrl());
      return;
    }

    setGmailNotice({
      tone: 'info',
      message:
        'Đăng nhập bằng Gmail cần cấu hình VITE_GOOGLE_CLIENT_ID hoặc VITE_GOOGLE_AUTH_URL trong .env.local để kết nối Google OAuth2 của Backend.',
    });
  };

  if (account) {
    return <Navigate to={roleHome[account.role]} replace />;
  }

  const errorMessage = request.isError
    ? getErrorMessage(request.error)
    : googleRequest.isError
      ? getErrorMessage(googleRequest.error)
      : oauthErrorParam;

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink-primary">
      <header className="w-full px-5 py-5 sm:px-8">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3">
          <Link
            to="/"
            aria-label="TrọViệt, trang chủ"
            className="inline-flex items-center gap-2.5 text-[16px] font-extrabold text-ink-primary"
          >
            <BrandLogo size="sm" />
            TrọViệt
          </Link>

          <div className="flex items-center gap-2.5">
            <ThemeSwitcher />
          </div>
        </div>
      </header>

      <main
        className="flex flex-1 items-center justify-center px-4 pt-4 pb-14 sm:px-6"
        aria-labelledby="login-title"
      >
        <section className="w-full max-w-[26.5rem] overflow-hidden rounded-2xl border border-line bg-surface p-7 sm:p-9">
          {isChecking ? (
            <div className="space-y-6">
              <h1
                id="login-title"
                className="m-0 text-[26px] leading-tight font-extrabold tracking-[-0.025em] text-ink-primary"
              >
                Đăng nhập
              </h1>
              <div aria-busy="true" aria-label="Đang kiểm tra phiên đăng nhập">
                <Skeleton active title={false} paragraph={{ rows: 4 }} />
              </div>
            </div>
          ) : sessionError ? (
            <div role="status" aria-live="polite" className="space-y-6">
              <div className="flex items-center justify-between gap-3">
                <div className="grid size-11 place-items-center rounded-xl bg-status-warning-bg text-status-warning-fg ring-1 ring-status-warning-border">
                  <Wrench aria-hidden="true" size={20} strokeWidth={1.9} />
                </div>
                <StatusBadge label="Đang bảo trì" tone="warning" icon={Clock3} />
              </div>

              <div className="space-y-2">
                <h1
                  id="login-title"
                  className="m-0 text-[24px] leading-tight font-extrabold tracking-[-0.025em] text-ink-primary"
                >
                  Hệ thống đang bảo trì
                </h1>
                <p className="m-0 text-sm leading-relaxed text-ink-secondary">
                  TrọViệt đang tạm ngừng kết nối để nâng cấp máy chủ. Dữ liệu nhà trọ của bạn vẫn
                  được bảo toàn an toàn, vui lòng thử lại sau ít phút.
                </p>
              </div>

              <AppNotice
                tone="info"
                description="Hệ thống sẽ tự hoạt động trở lại ngay khi hoàn tất bảo trì. Bạn có thể nhấn kiểm tra lại kết nối bên dưới."
              />

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <AppButton
                  variant="primary"
                  size="lg"
                  block
                  onClick={retrySession}
                  icon={<RefreshCw aria-hidden="true" size={16} strokeWidth={1.9} />}
                >
                  Thử kết nối lại
                </AppButton>
                <AppButton variant="secondary" size="lg" onClick={endSession}>
                  Đăng nhập lại
                </AppButton>
              </div>
            </div>
          ) : (
            <>
              <h1
                id="login-title"
                className="mt-0 mb-6 text-[26px] leading-tight font-extrabold tracking-[-0.025em] text-ink-primary"
              >
                Đăng nhập
              </h1>

              <Form<LoginFields>
                name="login"
                layout="vertical"
                size="large"
                requiredMark={false}
                className="tv-auth-form"
                onValuesChange={clearAuthNotices}
                onFinish={({ identity, password }) =>
                  request.mutate({ identity: loginIdentity(identity), password })
                }
              >
                <Form.Item
                  label="Email hoặc số điện thoại"
                  name="identity"
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: 'Vui lòng nhập email hoặc số điện thoại.',
                    },
                    {
                      validator: (_, value: string | undefined) =>
                        !value || isLoginIdentity(value)
                          ? Promise.resolve()
                          : Promise.reject(
                              new Error('Email hoặc số điện thoại chưa đúng định dạng.'),
                            ),
                    },
                  ]}
                >
                  <Input
                    prefix={<Mail className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />}
                    placeholder="user@gmail.com hoặc 0876..."
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    maxLength={254}
                    disabled={isSubmitting}
                  />
                </Form.Item>

                <Form.Item
                  label="Mật khẩu"
                  name="password"
                  rules={[{ required: true, message: 'Vui lòng nhập mật khẩu.' }]}
                >
                  <Input.Password
                    prefix={<Lock className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />}
                    placeholder="Nhập mật khẩu của bạn"
                    autoComplete="current-password"
                    maxLength={72}
                    disabled={isSubmitting}
                  />
                </Form.Item>

                {errorMessage ? (
                  <AppNotice tone="error" description={errorMessage} className="mb-5" />
                ) : gmailNotice ? (
                  <AppNotice
                    tone={gmailNotice.tone}
                    description={gmailNotice.message}
                    closable
                    onClose={() => setGmailNotice(null)}
                    className="mb-5"
                  />
                ) : null}

                <div className="pt-2">
                  <AppButton
                    variant="primary"
                    size="lg"
                    block
                    type="submit"
                    loading={request.isPending}
                    disabled={googleRequest.isPending}
                    iconPosition="end"
                    icon={<ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={2} />}
                    className="h-11 text-[15px]"
                  >
                    Đăng nhập
                  </AppButton>
                </div>
              </Form>

              <div className="my-5 flex items-center gap-3" aria-hidden="true">
                <div className="h-px flex-1 bg-line" />
                <span className="text-xs font-medium text-ink-muted">hoặc</span>
                <div className="h-px flex-1 bg-line" />
              </div>

              <AppButton
                variant="secondary"
                size="lg"
                block
                onClick={handleGmailLogin}
                loading={googleRequest.isPending}
                disabled={request.isPending}
                icon={<GoogleIcon />}
                className="h-11 text-sm"
              >
                Đăng nhập bằng Gmail
              </AppButton>
            </>
          )}
        </section>
      </main>

      <AppFooter compact />
    </div>
  );
}

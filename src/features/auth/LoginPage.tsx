import { Alert, Button, Form, Input, Skeleton } from 'antd';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, Clock3, House, RefreshCw, Wrench } from 'lucide-react';
import { Link, Navigate } from 'react-router';
import { roleHome } from '@/app/rolePaths';
import { login } from '@/shared/api/auth';
import { StatusBadge } from '@/shared/components/StatusBadge';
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

export function LoginPage() {
  const { account, isChecking, sessionError, startSession, endSession, retrySession } = useRole();
  const request = useMutation({ mutationFn: login, onSuccess: startSession, gcTime: 0 });

  if (account) {
    return <Navigate to={roleHome[account.role]} replace />;
  }

  return (
    <main className="grid min-h-dvh content-start bg-canvas px-5 py-7 text-ink-primary sm:px-8 sm:py-10"
      aria-labelledby="login-title">
      <Link to="/" className="mx-auto flex w-full max-w-5xl items-center gap-3 text-[17px] font-extrabold">
        <div className="grid size-9 place-items-center rounded-lg bg-brand-700 text-white">
          <House aria-hidden="true" size={20} strokeWidth={1.85} />
        </div>
        TrọViệt
      </Link>

      <section className="mx-auto mt-[clamp(3rem,13vh,9rem)] w-full max-w-[26rem] rounded-2xl border border-line bg-surface p-6 shadow-[var(--tv-shadow-card)] sm:p-9">
        {isChecking ? (
          <>
            <h1 id="login-title" className="mb-2 text-[28px] leading-tight font-extrabold tracking-[-0.025em]">Đăng nhập</h1>
            <p className="mb-7 text-sm leading-relaxed text-ink-secondary">Dùng tài khoản đã được cấp để truy cập TrọViệt.</p>
            <div aria-busy="true" aria-label="Đang kiểm tra phiên đăng nhập">
              <Skeleton active title={false} paragraph={{ rows: 3 }} />
            </div>
          </>
        ) : sessionError ? (
          <div role="status" aria-live="polite" className="space-y-6">
            <div className="flex items-center justify-between gap-3">
              <div className="grid size-12 place-items-center rounded-xl bg-status-warning-bg text-status-warning-fg ring-1 ring-status-warning-border">
                <Wrench aria-hidden="true" size={22} strokeWidth={1.85} />
              </div>
              <StatusBadge label="Đang bảo trì" tone="warning" icon={Clock3} />
            </div>

            <div className="space-y-2">
              <h1 id="login-title" className="m-0 text-[26px] leading-tight font-extrabold tracking-[-0.025em] text-ink-primary">
                Hệ thống đang bảo trì
              </h1>
              <p className="m-0 text-sm leading-relaxed text-ink-secondary">
                TrọViệt đang tạm ngừng kết nối để nâng cấp và bảo trì máy chủ. Dữ liệu nhà trọ của bạn vẫn được bảo toàn an toàn, vui lòng quay lại sau ít phút.
              </p>
            </div>

            <div className="rounded-xl border border-line bg-surface-subtle px-4 py-3 text-xs leading-relaxed text-ink-secondary">
              Hệ thống sẽ tự động hoạt động trở lại ngay khi hoàn tất bảo trì. Bạn có thể nhấn kiểm tra lại kết nối bên dưới.
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Button
                type="primary"
                size="large"
                block
                onClick={retrySession}
                icon={<RefreshCw aria-hidden="true" size={16} strokeWidth={1.85} />}
              >
                Thử kết nối lại
              </Button>
              <Button size="large" onClick={endSession}>
                Đăng nhập lại
              </Button>
            </div>
          </div>
        ) : (
          <>
            <h1 id="login-title" className="mb-2 text-[28px] leading-tight font-extrabold tracking-[-0.025em]">Đăng nhập</h1>
            <p className="mb-7 text-sm leading-relaxed text-ink-secondary">Dùng tài khoản đã được cấp để truy cập TrọViệt.</p>
            <Form<LoginFields>
              name="login"
              layout="vertical"
              size="large"
              onValuesChange={() => { if (request.isError) request.reset(); }}
              onFinish={({ identity, password }) => request.mutate({ identity: loginIdentity(identity), password })}
            >
              <Form.Item
                label="Email hoặc số điện thoại"
                name="identity"
                rules={[
                  { required: true, whitespace: true, message: 'Nhập email hoặc số điện thoại của bạn.' },
                  {
                    validator: (_, value: string | undefined) =>
                      !value || isLoginIdentity(value)
                        ? Promise.resolve()
                        : Promise.reject(new Error('Nhập email hoặc số điện thoại đúng định dạng.')),
                  },
                ]}
              >
                <Input autoComplete="username" autoCapitalize="none" spellCheck={false}
                  maxLength={254} disabled={request.isPending} />
              </Form.Item>
              <Form.Item label="Mật khẩu" name="password" rules={[{ required: true, message: 'Nhập mật khẩu của bạn.' }]}>
                <Input.Password autoComplete="current-password" maxLength={72} disabled={request.isPending} />
              </Form.Item>
              {request.isError ? (
                <Alert className="mb-4" type="error" showIcon message={getErrorMessage(request.error)} />
              ) : null}
              <Button type="primary" block htmlType="submit" loading={request.isPending}>
                Đăng nhập <ArrowRight aria-hidden="true" size={16} strokeWidth={1.85} />
              </Button>
            </Form>
          </>
        )}
      </section>
    </main>
  );
}

import { Alert, Button, Form, Input, Skeleton } from 'antd';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, House } from 'lucide-react';
import { Navigate } from 'react-router';
import { login } from '@/shared/api/auth';
import { useRole } from '@/shared/hooks/useRole';
import { getErrorMessage } from '@/shared/utils/error';

interface LoginFields {
  readonly identity: string;
  readonly password: string;
}

function loginEmail(identity: string): string {
  const email = identity.trim().toLowerCase();
  return import.meta.env.DEV && email === 'admin' ? 'admin@example.test' : email;
}

export function LoginPage() {
  const { account, isChecking, sessionError, startSession, endSession, retrySession } = useRole();
  const request = useMutation({ mutationFn: login, onSuccess: startSession, gcTime: 0 });

  if (account) {
    return <Navigate to={account.role === 'TENANT' ? '/contracts' : '/'} replace />;
  }

  return (
    <main className="grid min-h-dvh content-start bg-canvas px-5 py-7 text-ink-primary sm:px-8 sm:py-10"
      aria-labelledby="login-title">
      <div className="mx-auto flex w-full max-w-5xl items-center gap-3 text-[17px] font-extrabold">
        <div className="grid size-9 place-items-center rounded-lg bg-brand-700 text-white">
          <House aria-hidden="true" size={20} strokeWidth={1.85} />
        </div>
        TrọViệt
      </div>

      <section className="mx-auto mt-[clamp(3rem,13vh,9rem)] w-full max-w-[26rem] rounded-2xl border border-line bg-surface p-6 sm:p-9">
        <h1 id="login-title" className="mb-2 text-[28px] leading-tight font-extrabold tracking-[-0.025em]">Đăng nhập</h1>
        <p className="mb-7 text-sm leading-relaxed text-ink-secondary">Dùng tài khoản đã được cấp để truy cập TrọViệt.</p>

        {isChecking ? (
          <div aria-busy="true" aria-label="Đang kiểm tra phiên đăng nhập">
            <Skeleton active title={false} paragraph={{ rows: 3 }} />
          </div>
        ) : sessionError ? (
          <div className="space-y-4">
            <Alert type="error" showIcon message={getErrorMessage(sessionError)} />
            <div className="flex flex-wrap gap-2">
              <Button type="primary" onClick={retrySession}>Thử lại</Button>
              <Button onClick={endSession}>Đăng nhập lại</Button>
            </div>
          </div>
        ) : (
          <Form<LoginFields>
            name="login"
            layout="vertical"
            size="large"
            onValuesChange={() => { if (request.isError) request.reset(); }}
            onFinish={({ identity, password }) => request.mutate({ email: loginEmail(identity), password })}
          >
            <Form.Item
              label={import.meta.env.DEV ? 'Email hoặc tên đăng nhập' : 'Email'}
              name="identity"
              rules={[
                { required: true, whitespace: true, message: 'Nhập email của bạn.' },
                {
                  validator: (_, value: string | undefined) =>
                    !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail(value))
                      ? Promise.resolve()
                      : Promise.reject(new Error('Email không đúng định dạng.')),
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
        )}
      </section>
    </main>
  );
}

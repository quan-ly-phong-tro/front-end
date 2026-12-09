import { useMemo } from 'react';
import { App as AntdApp } from 'antd';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

export interface NotificationOptions {
  readonly title: string;
  readonly description?: string;
  readonly duration?: number;
}

export function useAppNotification() {
  const { message, notification } = AntdApp.useApp();

  return useMemo(
    () => ({
      toast: {
        success: (content: string, duration = 3) => {
          void message.success(content, duration);
        },
        error: (content: string, duration = 4) => {
          void message.error(content, duration);
        },
        info: (content: string, duration = 3) => {
          void message.info(content, duration);
        },
        warning: (content: string, duration = 3.5) => {
          void message.warning(content, duration);
        },
      },
      notify: {
        success: ({ title, description, duration = 4 }: NotificationOptions) => {
          notification.success({
            message: title,
            description,
            duration,
            placement: 'topRight',
            icon: <CheckCircle2 className="h-5 w-5 text-status-success-fg" aria-hidden="true" />,
          });
        },
        error: ({ title, description, duration = 5 }: NotificationOptions) => {
          notification.error({
            message: title,
            description,
            duration,
            placement: 'topRight',
            icon: <XCircle className="h-5 w-5 text-status-danger-fg" aria-hidden="true" />,
          });
        },
        info: ({ title, description, duration = 4 }: NotificationOptions) => {
          notification.info({
            message: title,
            description,
            duration,
            placement: 'topRight',
            icon: <Info className="h-5 w-5 text-status-info-fg" aria-hidden="true" />,
          });
        },
        warning: ({ title, description, duration = 4.5 }: NotificationOptions) => {
          notification.warning({
            message: title,
            description,
            duration,
            placement: 'topRight',
            icon: <AlertTriangle className="h-5 w-5 text-status-warning-fg" aria-hidden="true" />,
          });
        },
      },
    }),
    [message, notification],
  );
}

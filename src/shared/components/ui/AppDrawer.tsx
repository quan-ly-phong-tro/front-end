import type { ReactNode } from 'react';
import { Drawer } from 'antd';
import { AppButton } from '@/shared/components/ui/AppButton';

export interface AppDrawerProps {
  readonly open: boolean;
  readonly title: ReactNode;
  readonly subtitle?: string;
  readonly children: ReactNode;
  readonly onClose: () => void;
  readonly onConfirm?: () => void;
  readonly confirmText?: string;
  readonly cancelText?: string;
  readonly confirmLoading?: boolean;
  readonly width?: number | string;
  readonly footer?: ReactNode | null;
}

export function AppDrawer({
  open,
  title,
  subtitle,
  children,
  onClose,
  onConfirm,
  confirmText = 'Lưu thay đổi',
  cancelText = 'Đóng',
  confirmLoading = false,
  width = 'min(100vw, 520px)',
  footer,
}: AppDrawerProps) {
  const resolvedFooter =
    footer === null ? null : footer !== undefined ? (
      footer
    ) : onConfirm ? (
      <div className="flex items-center justify-end gap-2.5">
        <AppButton variant="secondary" onClick={onClose} disabled={confirmLoading}>
          {cancelText}
        </AppButton>
        <AppButton variant="primary" onClick={onConfirm} loading={confirmLoading}>
          {confirmText}
        </AppButton>
      </div>
    ) : null;

  return (
    <Drawer
      open={open}
      width={width}
      onClose={onClose}
      closable={!confirmLoading}
      maskClosable={!confirmLoading}
      keyboard={!confirmLoading}
      footer={resolvedFooter}
      title={
        <div>
          <div className="text-base font-bold text-ink-primary">{title}</div>
          {subtitle ? (
            <div className="mt-0.5 text-xs font-normal text-ink-secondary">{subtitle}</div>
          ) : null}
        </div>
      }
    >
      {children}
    </Drawer>
  );
}

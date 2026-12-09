import type { ReactNode } from 'react';
import { Modal } from 'antd';
import { AppButton } from '@/shared/components/ui/AppButton';

export interface AppPopupProps {
  readonly open: boolean;
  readonly title: ReactNode;
  readonly subtitle?: string;
  readonly children: ReactNode;
  readonly onClose: () => void;
  readonly onConfirm?: () => void;
  readonly confirmText?: string;
  readonly cancelText?: string;
  readonly confirmLoading?: boolean;
  readonly confirmDisabled?: boolean;
  readonly danger?: boolean;
  readonly width?: number | string;
  readonly footer?: ReactNode | null;
}

export function AppPopup({
  open,
  title,
  subtitle,
  children,
  onClose,
  onConfirm,
  confirmText = 'Xác nhận',
  cancelText = 'Hủy',
  confirmLoading = false,
  confirmDisabled = false,
  danger = false,
  width = 520,
  footer,
}: AppPopupProps) {
  const defaultFooter =
    footer === null ? null : footer !== undefined ? (
      footer
    ) : (
      <div className="flex items-center justify-end gap-2.5 pt-2">
        <AppButton variant="secondary" onClick={onClose} disabled={confirmLoading}>
          {cancelText}
        </AppButton>
        {onConfirm ? (
          <AppButton
            variant={danger ? 'danger' : 'primary'}
            onClick={onConfirm}
            loading={confirmLoading}
            disabled={confirmDisabled}
          >
            {confirmText}
          </AppButton>
        ) : null}
      </div>
    );

  return (
    <Modal
      open={open}
      centered
      width={width}
      onCancel={onClose}
      closable={!confirmLoading}
      maskClosable={!confirmLoading}
      keyboard={!confirmLoading}
      footer={defaultFooter}
      title={
        <div className="pr-6">
          <div className="text-[17px] font-bold text-ink-primary">{title}</div>
          {subtitle ? (
            <p className="mt-1 mb-0 text-xs font-normal text-ink-secondary">{subtitle}</p>
          ) : null}
        </div>
      }
    >
      <div className="pt-2">{children}</div>
    </Modal>
  );
}

import { clsx, type ClassValue } from 'clsx';
import dayjs from 'dayjs';
import { twMerge } from 'tailwind-merge';

const vndNumberFormatter = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 0,
});

const percentFormatter = new Intl.NumberFormat('vi-VN', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Định dạng tiền Việt Nam chuẩn: 1.500.000 ₫
 */
export function formatVnd(
  amount: number,
  options?: { compact?: boolean; showSign?: boolean },
): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  const sign = options?.showSign && safeAmount > 0 ? '+' : '';

  if (options?.compact) {
    const abs = Math.abs(safeAmount);
    if (abs >= 1_000_000_000) {
      return `${sign}${(safeAmount / 1_000_000_000).toFixed(2).replace('.', ',')} tỷ ₫`;
    }
    if (abs >= 1_000_000) {
      const millions = safeAmount / 1_000_000;
      const formatted = Number.isInteger(millions)
        ? millions.toString()
        : millions.toFixed(1).replace('.', ',');
      return `${sign}${formatted} tr ₫`;
    }
  }

  return `${sign}${vndNumberFormatter.format(safeAmount)} ₫`;
}

/**
 * Định dạng ngày chuẩn Việt Nam: DD/MM/YYYY
 */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) {
    return '—';
  }
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format('DD/MM/YYYY') : '—';
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) {
    return '—';
  }
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format('HH:mm DD/MM/YYYY') : '—';
}

export function formatBillingPeriod(month: number, year: number): string {
  const paddedMonth = String(month).padStart(2, '0');
  return `Tháng ${paddedMonth}/${year}`;
}

export function formatPercent(value: number): string {
  return `${percentFormatter.format(value)}%`;
}

export function formatPhoneVn(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  return phone;
}

export function maskCccd(cccd: string): string {
  const digits = cccd.replace(/\D/g, '');
  if (digits.length < 8) {
    return cccd;
  }
  return `${digits.slice(0, 4)} •••• ${digits.slice(-4)}`;
}

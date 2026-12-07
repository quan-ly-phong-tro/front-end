import { Alert, Button, DatePicker, Drawer, Form, Input, Switch } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useSaveTenantProfile } from '@/features/contracts/hooks';
import type { TenantProfile } from '@/features/contracts/types';
import { ApiClientError, getErrorMessage } from '@/shared/utils/error';

interface ProfileFormValues {
  readonly tenantAccountId: string;
  readonly fullName: string;
  readonly phone: string;
  readonly cccd: string;
  readonly hasResidence: boolean;
  readonly address?: string;
  readonly startsOn?: Dayjs;
  readonly endsOn?: Dayjs;
}

interface TenantProfileDrawerProps {
  readonly profile: TenantProfile | null;
  readonly profiles: readonly TenantProfile[];
  readonly onClose: () => void;
  readonly onSaved: () => void;
}

const accountIdPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const phonePattern = /^\+?[0-9]{9,15}$/;

function normalizePhone(value: string) {
  return value.replace(/[\s().-]/g, '');
}

export function TenantProfileDrawer({ profile, profiles, onClose, onSaved }: TenantProfileDrawerProps) {
  const [form] = Form.useForm<ProfileFormValues>();
  const saveProfile = useSaveTenantProfile();
  const residence = profile?.temporaryResidence;
  const hasResidence = Form.useWatch('hasResidence', form) ?? Boolean(residence);

  function submit(values: ProfileFormValues) {
    saveProfile.mutate({
      tenantAccountId: values.tenantAccountId.trim().toLowerCase(),
      request: {
        fullName: values.fullName.trim(),
        phone: normalizePhone(values.phone),
        cccd: values.cccd.trim(),
        temporaryResidence: values.hasResidence && values.startsOn && values.address
          ? {
              address: values.address.trim(),
              startsOn: values.startsOn.format('YYYY-MM-DD'),
              endsOn: values.endsOn?.format('YYYY-MM-DD') ?? null,
            }
          : null,
      },
    }, { onSuccess: onSaved });
  }

  const accountNotFound =
    saveProfile.error instanceof ApiClientError && saveProfile.error.code === 'REFERENCE_NOT_FOUND';

  return (
    <Drawer
      title={profile ? 'Sửa hồ sơ người thuê' : 'Thêm hồ sơ người thuê'}
      width="min(100vw, 520px)"
      open
      onClose={onClose}
      closable={!saveProfile.isPending}
      keyboard={!saveProfile.isPending}
      maskClosable={!saveProfile.isPending}
      footer={
        <div className="flex justify-end gap-2">
          <Button onClick={onClose} disabled={saveProfile.isPending}>Hủy</Button>
          <Button type="primary" loading={saveProfile.isPending} onClick={() => form.submit()}>
            Lưu hồ sơ
          </Button>
        </div>
      }
    >
      {saveProfile.isError ? (
        <Alert
          className="mb-5"
          type="error"
          showIcon
          message={accountNotFound
            ? 'Không tìm thấy tài khoản khách thuê. Kiểm tra lại mã tài khoản đã được cấp.'
            : getErrorMessage(saveProfile.error)}
        />
      ) : null}
      <Form<ProfileFormValues>
        name="tenant-profile"
        form={form}
        layout="vertical"
        disabled={saveProfile.isPending}
        scrollToFirstError={{ focus: true }}
        onValuesChange={() => {
          if (saveProfile.isError) saveProfile.reset();
        }}
        onFinish={submit}
        initialValues={{
          tenantAccountId: profile?.tenantAccountId,
          fullName: profile?.fullName,
          phone: profile?.phone ?? '',
          cccd: profile?.cccd ?? '',
          hasResidence: Boolean(residence),
          address: residence?.address,
          startsOn: residence ? dayjs(residence.startsOn) : undefined,
          endsOn: residence?.endsOn ? dayjs(residence.endsOn) : undefined,
        }}
      >
        <Form.Item
          name="tenantAccountId"
          label="Mã tài khoản khách thuê"
          extra={profile ? undefined : 'Dùng mã (UUID) của tài khoản khách thuê đã được cấp.'}
          rules={[
            { required: true, message: 'Nhập mã tài khoản khách thuê.' },
            { pattern: accountIdPattern, transform: (value: string) => value.trim(), message: 'Nhập mã UUID hợp lệ.' },
            {
              validator: async (_, value?: string) => {
                if (!profile && profiles.some((item) => item.tenantAccountId === value?.trim().toLowerCase())) {
                  throw new Error('Tài khoản này đã có hồ sơ. Chọn Sửa hồ sơ trong danh sách.');
                }
              },
            },
          ]}
        >
          <Input readOnly={Boolean(profile)} className="font-mono" spellCheck={false} />
        </Form.Item>
        <Form.Item
          name="fullName"
          label="Họ và tên"
          rules={[{ required: true, whitespace: true, max: 120, message: 'Nhập họ tên (tối đa 120 ký tự).' }]}
        >
          <Input autoComplete="off" maxLength={120} />
        </Form.Item>
        <div className="grid gap-x-4 sm:grid-cols-2">
          <Form.Item
            name="phone"
            label="Số điện thoại"
            rules={[
              { required: true, message: 'Nhập số điện thoại.' },
              { pattern: phonePattern, transform: normalizePhone, message: 'Nhập 9–15 chữ số, có thể bắt đầu bằng +.' },
            ]}
          >
            <Input type="tel" autoComplete="off" className="font-mono tv-tabular" />
          </Form.Item>
          <Form.Item
            name="cccd"
            label="Số CCCD"
            rules={[
              { required: true, message: 'Nhập số CCCD.' },
              { pattern: /^[0-9]{12}$/, message: 'CCCD gồm đúng 12 chữ số.' },
            ]}
          >
            <Input inputMode="numeric" autoComplete="off" maxLength={12} className="font-mono tv-tabular" />
          </Form.Item>
        </div>

        <section aria-labelledby="tenant-residence-heading" className="mt-1 border-t border-slate-200 pt-5">
          <h3 id="tenant-residence-heading" className="mb-3 text-base font-bold text-slate-900">
            Thông tin tạm trú
          </h3>
          <Form.Item name="hasResidence" label="Ghi thông tin tạm trú" valuePropName="checked">
            <Switch />
          </Form.Item>
          {hasResidence ? (
            <>
              <Form.Item
                name="address"
                label="Địa chỉ tạm trú"
                rules={[{ required: true, whitespace: true, max: 255, message: 'Nhập địa chỉ tạm trú (tối đa 255 ký tự).' }]}
              >
                <Input.TextArea rows={2} maxLength={255} />
              </Form.Item>
              <div className="grid gap-x-4 sm:grid-cols-2">
                <Form.Item name="startsOn" label="Ngày bắt đầu tạm trú" rules={[{ required: true, message: 'Chọn ngày bắt đầu tạm trú.' }]}>
                  <DatePicker format="DD/MM/YYYY" className="w-full" />
                </Form.Item>
                <Form.Item
                  name="endsOn"
                  label="Ngày kết thúc (nếu có)"
                  dependencies={['startsOn']}
                  rules={[{
                    validator: async (_, endDate?: Dayjs) => {
                      const startDate: Dayjs | undefined = form.getFieldValue('startsOn');
                      if (startDate && endDate?.isBefore(startDate, 'day')) {
                        throw new Error('Ngày kết thúc phải từ ngày bắt đầu trở đi.');
                      }
                    },
                  }]}
                >
                  <DatePicker format="DD/MM/YYYY" className="w-full" />
                </Form.Item>
              </div>
            </>
          ) : residence ? (
            <p className="m-0 text-sm text-slate-600">Thông tin tạm trú hiện có sẽ được xóa khi lưu.</p>
          ) : null}
        </section>
      </Form>
    </Drawer>
  );
}

import { Alert, Button, DatePicker, Drawer, Form, Input, Switch } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useSaveTenantProfile } from '@/features/contracts/hooks';
import type { SaveTenantProfileRequest, TenantProfile } from '@/features/contracts/types';
import { getErrorMessage } from '@/shared/utils/error';

interface ProfileFormValues {
  readonly email: string;
  readonly password: string;
  readonly fullName: string;
  readonly phone: string;
  readonly cccd?: string;
  readonly hasResidence: boolean;
  readonly address?: string;
  readonly startsOn?: Dayjs;
  readonly endsOn?: Dayjs;
}

interface TenantProfileDrawerProps {
  readonly profile: TenantProfile | null;
  readonly onClose: () => void;
  readonly onSaved: () => void;
}

const phonePattern = /^\+?[0-9]{9,15}$/;

function normalizePhone(value: string) {
  return value.replace(/[\s().-]/g, '');
}

export function TenantProfileDrawer({ profile, onClose, onSaved }: TenantProfileDrawerProps) {
  const [form] = Form.useForm<ProfileFormValues>();
  const saveProfile = useSaveTenantProfile();
  const residence = profile?.temporaryResidence;
  const hasResidence = Form.useWatch('hasResidence', form) ?? Boolean(residence);

  function submit(values: ProfileFormValues) {
    const details: SaveTenantProfileRequest = {
      fullName: values.fullName.trim(),
      phone: normalizePhone(values.phone),
      cccd: values.cccd?.trim() || null,
      temporaryResidence: values.hasResidence && values.startsOn && values.address
        ? {
            address: values.address.trim(),
            startsOn: values.startsOn.format('YYYY-MM-DD'),
            endsOn: values.endsOn?.format('YYYY-MM-DD') ?? null,
          }
        : null,
    };
    saveProfile.mutate(profile
      ? { tenantAccountId: profile.tenantAccountId, profile: details }
      : { account: { email: values.email.trim().toLowerCase(), password: values.password, phone: details.phone }, profile: details },
    { onSuccess: onSaved });
  }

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
          message={getErrorMessage(saveProfile.error)}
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
          fullName: profile?.fullName,
          phone: profile?.phone ?? '',
          cccd: profile?.cccd ?? '',
          hasResidence: Boolean(residence),
          address: residence?.address,
          startsOn: residence ? dayjs(residence.startsOn) : undefined,
          endsOn: residence?.endsOn ? dayjs(residence.endsOn) : undefined,
        }}
      >
        {!profile ? (
          <section aria-labelledby="tenant-account-heading" className="mb-5 border-b border-slate-200 pb-1">
            <h3 id="tenant-account-heading" className="mb-3 text-base font-bold text-slate-900">
              Tài khoản đăng nhập của khách thuê
            </h3>
            <Form.Item
              name="email"
              label="Email khách thuê"
              rules={[
                { required: true, whitespace: true, message: 'Nhập email khách thuê.' },
                { type: 'email', max: 254, transform: (value: string) => value?.trim(), message: 'Nhập email hợp lệ.' },
              ]}
            >
              <Input type="email" autoComplete="off" maxLength={254} />
            </Form.Item>
            <Form.Item
              name="password"
              label="Mật khẩu ban đầu"
              extra="Dùng ít nhất 12 ký tự, tối đa 72 byte UTF-8."
              rules={[
                { required: true, whitespace: true, min: 12, message: 'Nhập mật khẩu từ 12 ký tự trở lên.' },
                {
                  validator: async (_, value?: string) => {
                    if (value && new TextEncoder().encode(value).length > 72) {
                      throw new Error('Mật khẩu tối đa 72 byte UTF-8.');
                    }
                  },
                },
              ]}
            >
              <Input.Password autoComplete="new-password" maxLength={72} />
            </Form.Item>
          </section>
        ) : null}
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
            label={profile ? 'Số điện thoại liên hệ' : 'Số điện thoại liên hệ và đăng nhập'}
            rules={[
              { required: true, message: 'Nhập số điện thoại.' },
              { pattern: phonePattern, transform: normalizePhone, message: 'Nhập 9–15 chữ số, có thể bắt đầu bằng +.' },
            ]}
          >
            <Input type="tel" autoComplete="off" className="font-mono tv-tabular" />
          </Form.Item>
          <Form.Item
            name="cccd"
            label="Số CCCD (không bắt buộc)"
            rules={[{ pattern: /^[0-9]{12}$/, message: 'CCCD gồm đúng 12 chữ số.' }]}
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

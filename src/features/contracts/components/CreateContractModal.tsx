import { useState } from 'react';
import { Alert, Button, DatePicker, Form, Input, InputNumber, Modal, Select } from 'antd';
import type { Dayjs } from 'dayjs';
import { Building2 } from 'lucide-react';
import { useContractRooms, useCreateContract, useCreateContractRoom, useTenantProfiles } from '@/features/contracts/hooks';
import type { CreateContractRoomRequest } from '@/features/contracts/types';
import { getErrorMessage } from '@/shared/utils/error';
import { formatPhoneVn, formatVnd } from '@/shared/utils/format';

interface ContractFormValues {
  readonly roomId: string;
  readonly tenantAccountId: string;
  readonly startsOn: Dayjs;
  readonly deposit: number;
}

interface CreateContractModalProps {
  readonly onClose: () => void;
  readonly onSaved: () => void;
  readonly onOpenProfiles: () => void;
}

const maxVnd = 999_999_999_999_999;
const moneyRules = [
  { required: true, message: 'Nhập số tiền.' },
  { type: 'integer' as const, min: 0, max: maxVnd, message: 'Nhập số nguyên từ 0 đến 999.999.999.999.999.' },
];

export function CreateContractModal({ onClose, onSaved, onOpenProfiles }: CreateContractModalProps) {
  const [form] = Form.useForm<ContractFormValues>();
  const [roomForm] = Form.useForm<CreateContractRoomRequest>();
  const [addingRoom, setAddingRoom] = useState(false);
  const profilesQuery = useTenantProfiles(true);
  const roomsQuery = useContractRooms(true);
  const createContract = useCreateContract();
  const createRoom = useCreateContractRoom();
  const profiles = profilesQuery.data ?? [];
  const rooms = roomsQuery.data ?? [];
  const saving = createContract.isPending || createRoom.isPending;

  function submitContract(values: ContractFormValues) {
    const profile = profiles.find((item) => item.tenantAccountId === values.tenantAccountId);
    if (!profile) {
      form.setFields([{ name: 'tenantAccountId', errors: ['Chọn hồ sơ người thuê còn trong danh sách.'] }]);
      return;
    }
    createContract.mutate({
      roomId: values.roomId,
      tenantAccountId: profile.tenantAccountId,
      tenantName: profile.fullName,
      startsOn: values.startsOn.format('YYYY-MM-DD'),
      deposit: values.deposit,
    }, { onSuccess: onSaved });
  }

  function submitRoom(values: CreateContractRoomRequest) {
    createRoom.mutate({ ...values, code: values.code.trim(), name: values.name.trim() }, {
      onSuccess: (room) => {
        form.setFieldValue('roomId', room.id);
        form.setFields([{ name: 'roomId', errors: [] }]);
        roomForm.resetFields();
        setAddingRoom(false);
      },
    });
  }

  function cancel() {
    if (addingRoom) {
      createRoom.reset();
      setAddingRoom(false);
    } else {
      onClose();
    }
  }

  return (
    <Modal
      title={addingRoom ? 'Thêm phòng cho thuê' : 'Lập hợp đồng mới'}
      open
      centered
      onCancel={cancel}
      onOk={() => (addingRoom ? roomForm : form).submit()}
      okText={addingRoom ? 'Lưu và chọn phòng' : 'Tạo hợp đồng'}
      cancelText={addingRoom ? 'Quay lại' : 'Hủy'}
      confirmLoading={saving}
      closable={!saving}
      keyboard={!saving}
      maskClosable={!saving}
      cancelButtonProps={{ disabled: saving }}
      okButtonProps={{
        disabled: !addingRoom && (!rooms.length || !profiles.length || roomsQuery.isError || profilesQuery.isError),
      }}
    >
      <div hidden={addingRoom} className="mt-5">
        {createContract.isError ? (
          <Alert className="mb-4" type="error" showIcon message={getErrorMessage(createContract.error)} />
        ) : null}
        <Form<ContractFormValues>
          name="create-contract"
          form={form}
          layout="vertical"
          initialValues={{ deposit: 0 }}
          onFinish={submitContract}
          scrollToFirstError={{ focus: true }}
          disabled={saving}
          onValuesChange={() => {
            if (createContract.isError) createContract.reset();
          }}
        >
          <Form.Item
            name="roomId"
            label="Phòng cho thuê"
            rules={[{ required: true, message: 'Chọn phòng cho thuê.' }]}
            extra={
              roomsQuery.isError ? (
                <Button type="link" className="h-auto px-0" onClick={() => void roomsQuery.refetch()}>
                  Không tải được danh sách phòng. Thử lại
                </Button>
              ) : roomsQuery.isSuccess && !rooms.length ? (
                <Button type="link" className="h-auto px-0" icon={<Building2 size={16} aria-hidden="true" />}
                  onClick={() => setAddingRoom(true)}>
                  Thêm phòng để lập hợp đồng
                </Button>
              ) : undefined
            }
          >
            <Select
              aria-label="Phòng cho thuê"
              placeholder="Chọn phòng"
              showSearch
              optionFilterProp="label"
              loading={roomsQuery.isPending}
              disabled={!rooms.length}
              options={rooms.map((room) => ({
                value: room.id,
                label: `${room.code} · ${room.name} · ${formatVnd(room.monthlyRent)}/tháng`,
              }))}
            />
          </Form.Item>
          <Form.Item
            name="tenantAccountId"
            label="Người thuê"
            rules={[{ required: true, message: 'Chọn hồ sơ người thuê.' }]}
            extra={
              profilesQuery.isError ? (
                <Button type="link" className="h-auto px-0" onClick={() => void profilesQuery.refetch()}>
                  Không tải được hồ sơ. Thử lại
                </Button>
              ) : profilesQuery.isSuccess && !profiles.length ? (
                <Button type="link" className="h-auto px-0" onClick={onOpenProfiles}>Thêm hồ sơ người thuê</Button>
              ) : undefined
            }
          >
            <Select
              aria-label="Người thuê"
              placeholder="Chọn người thuê"
              showSearch
              optionFilterProp="label"
              loading={profilesQuery.isPending}
              disabled={!profiles.length}
              options={profiles.map((profile) => ({
                value: profile.tenantAccountId,
                label: profile.phone ? `${profile.fullName} · ${formatPhoneVn(profile.phone)}` : profile.fullName,
              }))}
            />
          </Form.Item>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Form.Item name="startsOn" label="Ngày bắt đầu" rules={[{ required: true, message: 'Chọn ngày bắt đầu.' }]}>
              <DatePicker format="DD/MM/YYYY" className="w-full" />
            </Form.Item>
            <Form.Item name="deposit" label="Tiền đặt cọc (VNĐ)" rules={moneyRules}>
              <InputNumber min={0} max={maxVnd} precision={0} className="w-full font-mono tv-tabular" />
            </Form.Item>
          </div>
        </Form>
      </div>

      {addingRoom ? (
        <div className="mt-5">
          {createRoom.isError ? (
            <Alert className="mb-4" type="error" showIcon message={getErrorMessage(createRoom.error)} />
          ) : null}
          <Form<CreateContractRoomRequest>
            name="contract-room"
            form={roomForm}
            layout="vertical"
            onFinish={submitRoom}
            scrollToFirstError={{ focus: true }}
            disabled={saving}
            onValuesChange={() => {
              if (createRoom.isError) createRoom.reset();
            }}
          >
            <div className="grid gap-x-4 sm:grid-cols-[1fr_2fr]">
              <Form.Item name="code" label="Mã phòng" rules={[{ required: true, whitespace: true, max: 32 }]}>
                <Input maxLength={32} placeholder="P.101" />
              </Form.Item>
              <Form.Item name="name" label="Tên phòng" rules={[{ required: true, whitespace: true, max: 120 }]}>
                <Input maxLength={120} />
              </Form.Item>
            </div>
            <Form.Item name="monthlyRent" label="Tiền thuê tháng (VNĐ)" rules={moneyRules}>
              <InputNumber min={0} max={maxVnd} precision={0} className="w-full font-mono tv-tabular" />
            </Form.Item>
            <div className="grid gap-x-4 sm:grid-cols-2">
              <Form.Item name="electricityUnitPrice" label="Giá điện (VNĐ/kWh)" rules={moneyRules}>
                <InputNumber min={0} max={maxVnd} precision={0} className="w-full font-mono tv-tabular" />
              </Form.Item>
              <Form.Item name="waterUnitPrice" label="Giá nước (VNĐ/m³)" rules={moneyRules}>
                <InputNumber min={0} max={maxVnd} precision={0} className="w-full font-mono tv-tabular" />
              </Form.Item>
            </div>
          </Form>
        </div>
      ) : null}
    </Modal>
  );
}

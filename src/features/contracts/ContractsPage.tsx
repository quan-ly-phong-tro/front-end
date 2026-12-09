import { useEffect, useState } from 'react';
import { Alert, App, Button, Input, Table, Tabs, type TableColumnsType } from 'antd';
import { FileSignature, Plus, Search } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { CreateContractModal } from '@/features/contracts/components/CreateContractModal';
import { TenantProfilesPanel } from '@/features/contracts/components/TenantProfilesPanel';
import { useContractRooms, useContracts } from '@/features/contracts/hooks';
import type { RentalContract } from '@/features/contracts/types';
import { EmptyState } from '@/shared/components/EmptyState';
import { MoneyText } from '@/shared/components/MoneyText';
import { PageHeader } from '@/shared/components/PageHeader';
import { DataTableSkeleton } from '@/shared/components/SectionSkeleton';
import { useRole } from '@/shared/hooks/useRole';
import { getErrorMessage } from '@/shared/utils/error';
import { formatDate } from '@/shared/utils/format';

interface ContractListProps {
  readonly onCreate?: () => void;
}

function ContractList({ onCreate }: ContractListProps) {
  const contractsQuery = useContracts();
  const roomsQuery = useContractRooms(Boolean(onCreate));
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const [search, setSearch] = useState(initialQuery);

  useEffect(() => {
    setSearch(initialQuery);
  }, [initialQuery]);
  const contracts = contractsQuery.data ?? [];
  const roomsById = new Map(roomsQuery.data?.map((room) => [room.id, room]));
  const searchText = search.trim().toLocaleLowerCase('vi');
  const filtered = contracts.filter((contract) => {
    const room = roomsById.get(contract.roomId);
    return [contract.id, contract.tenantName, room?.code, room?.name].some((value) =>
      value?.toLocaleLowerCase('vi').includes(searchText),
    );
  });

  const columns: TableColumnsType<RentalContract> = [
    {
      title: 'Mã hợp đồng / Phòng',
      key: 'reference',
      width: 210,
      render: (_, contract) => {
        const room = roomsById.get(contract.roomId);
        return (
          <div>
            <div className="font-mono text-xs font-bold text-brand-text tv-tabular" title={contract.id}>
              {contract.id.slice(0, 8).toUpperCase()}
            </div>
            {room ? (
              <div className="mt-1 text-sm text-ink-secondary">
                <span className="font-mono font-semibold text-ink-primary tv-tabular">{room.code}</span> · {room.name}
              </div>
            ) : (
              <div className="mt-1 font-mono text-xs text-ink-muted tv-tabular" title={contract.roomId}>
                Phòng {contract.roomId.slice(0, 8).toUpperCase()}
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: 'Người thuê',
      dataIndex: 'tenantName',
      width: 200,
      render: (name: string) => <span className="font-semibold text-ink-primary">{name}</span>,
    },
    {
      title: 'Ngày bắt đầu',
      dataIndex: 'startsOn',
      width: 150,
      render: (date: string) => (
        <span className="font-mono text-xs text-ink-secondary tv-tabular">{formatDate(date)}</span>
      ),
    },
    {
      title: 'Tiền thuê / tháng',
      dataIndex: 'monthlyRent',
      align: 'right',
      width: 150,
      render: (amount: number | null) => amount === null ? '—' : <MoneyText amount={amount} tone="brand" />,
    },
    {
      title: 'Tiền cọc',
      dataIndex: 'deposit',
      align: 'right',
      width: 140,
      render: (amount: number) => <MoneyText amount={amount} />,
    },
  ];

  if (contractsQuery.isPending) return <DataTableSkeleton rows={6} />;

  if (contractsQuery.isError && !contractsQuery.data) {
    return (
      <Alert
        type="error"
        showIcon
        message="Không tải được hợp đồng"
        description={getErrorMessage(contractsQuery.error)}
        action={<Button onClick={() => void contractsQuery.refetch()}>Thử lại</Button>}
      />
    );
  }

  if (!contracts.length) {
    return (
      <EmptyState
        icon={FileSignature}
        title="Chưa có hợp đồng"
        description={onCreate
          ? 'Chọn phòng và hồ sơ người thuê để lập hợp đồng đầu tiên.'
          : 'Hợp đồng đã liên kết với tài khoản của bạn sẽ hiển thị tại đây.'}
        action={onCreate ? <Button type="primary" onClick={onCreate}>Lập hợp đồng mới</Button> : undefined}
      />
    );
  }

  return (
    <div className="tv-card overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
        <Input
          aria-label="Tìm hợp đồng"
          prefix={<Search className="h-4 w-4 text-ink-muted" aria-hidden="true" />}
          placeholder="Tìm mã hợp đồng, phòng hoặc tên người thuê"
          allowClear
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full sm:max-w-sm"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="whitespace-nowrap text-sm text-ink-secondary">{filtered.length} hợp đồng</span>
          {onCreate ? (
            <Button type="primary" icon={<Plus size={16} aria-hidden="true" />} onClick={onCreate}>
              Lập hợp đồng mới
            </Button>
          ) : null}
        </div>
      </div>
      <div className="tv-table-scroll">
        <Table<RentalContract>
          rowKey="id"
          columns={columns}
          dataSource={filtered}
          scroll={{ x: 850 }}
          pagination={{ pageSize: 8, hideOnSinglePage: true }}
          locale={{
            emptyText: (
              <EmptyState
                icon={Search}
                title="Không tìm thấy hợp đồng"
                description="Thử tìm theo mã hợp đồng hoặc tên người thuê khác."
                action={<Button onClick={() => setSearch('')}>Xóa tìm kiếm</Button>}
                className="border-0 bg-transparent py-8"
              />
            ),
          }}
        />
      </div>
    </div>
  );
}

export function ContractsPage() {
  const { message } = App.useApp();
  const { canManageOperations } = useRole();
  const [activeTab, setActiveTab] = useState('contracts');
  const [creating, setCreating] = useState(false);

  function openContractForm() {
    setCreating(true);
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title={canManageOperations ? 'Khách thuê & Hợp đồng' : 'Hợp đồng của tôi'}
        subtitle={canManageOperations ? 'Quản lý hồ sơ, thông tin tạm trú và hợp đồng cho thuê.' : undefined}
      />

      {canManageOperations ? (
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          destroyOnHidden
          items={[
            { key: 'contracts', label: 'Hợp đồng', children: <ContractList onCreate={openContractForm} /> },
            { key: 'profiles', label: 'Hồ sơ người thuê', children: <TenantProfilesPanel /> },
          ]}
        />
      ) : (
        <ContractList />
      )}

      {canManageOperations && creating ? (
        <CreateContractModal
          onClose={() => setCreating(false)}
          onSaved={() => {
            setCreating(false);
            void message.success('Đã lưu hợp đồng.');
          }}
          onOpenProfiles={() => {
            setCreating(false);
            setActiveTab('profiles');
          }}
        />
      ) : null}
    </div>
  );
}

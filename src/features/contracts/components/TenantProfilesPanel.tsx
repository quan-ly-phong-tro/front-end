import { useState } from 'react';
import { Alert, App, Button, Grid, Input, Table, type TableColumnsType } from 'antd';
import { ClipboardCheck, ClipboardList, Plus, Search, UsersRound } from 'lucide-react';
import { TenantProfileDrawer } from '@/features/contracts/components/TenantProfileDrawer';
import { useTenantProfiles } from '@/features/contracts/hooks';
import type { TenantProfile } from '@/features/contracts/types';
import { EmptyState } from '@/shared/components/EmptyState';
import { DataTableSkeleton } from '@/shared/components/SectionSkeleton';
import { StatusBadge } from '@/shared/components/StatusBadge';
import { getErrorMessage } from '@/shared/utils/error';
import { formatDate, formatPhoneVn, maskCccd } from '@/shared/utils/format';

const emptyProfiles: readonly TenantProfile[] = [];

export function TenantProfilesPanel() {
  const { message } = App.useApp();
  const screens = Grid.useBreakpoint();
  const profilesQuery = useTenantProfiles(true);
  const [search, setSearch] = useState('');
  const [editor, setEditor] = useState<{ readonly profile: TenantProfile | null } | null>(null);
  const profiles = profilesQuery.data ?? emptyProfiles;
  const searchText = search.trim().toLocaleLowerCase('vi');
  const filtered = profiles.filter((profile) =>
    profile.fullName.toLocaleLowerCase('vi').includes(searchText) ||
    profile.phone?.includes(searchText.replace(/\s/g, '')),
  );

  function openCreate() {
    setEditor({ profile: null });
  }

  const columns: TableColumnsType<TenantProfile> = [
    {
      title: 'Người thuê',
      dataIndex: 'fullName',
      width: screens.sm ? 205 : undefined,
      render: (name: string, profile) => (
        <div className="space-y-1">
          <div className="font-semibold text-slate-900">{name}</div>
          <div className="space-y-0.5 text-xs text-slate-600 sm:hidden">
            {profile.phone ? <div className="font-mono tv-tabular">{formatPhoneVn(profile.phone)}</div> : null}
            {profile.cccd ? <div>CCCD <span className="font-mono tv-tabular">{maskCccd(profile.cccd)}</span></div> : null}
            <div>{profile.temporaryResidence ? 'Đã ghi nhận tạm trú' : 'Chưa bổ sung tạm trú'}</div>
          </div>
        </div>
      ),
    },
    {
      title: 'Số điện thoại',
      responsive: ['sm'],
      dataIndex: 'phone',
      width: 145,
      render: (phone: string | null) => (
        <span className="font-mono text-xs text-slate-700 tv-tabular">{phone ? formatPhoneVn(phone) : '—'}</span>
      ),
    },
    {
      title: 'CCCD',
      responsive: ['sm'],
      dataIndex: 'cccd',
      width: 145,
      render: (cccd: string | null) => (
        <span className="whitespace-nowrap font-mono text-xs text-slate-700 tv-tabular">{cccd ? maskCccd(cccd) : '—'}</span>
      ),
    },
    {
      title: 'Tạm trú',
      responsive: ['sm'],
      key: 'residence',
      width: 245,
      render: (_, profile) => {
        const residence = profile.temporaryResidence;
        return residence ? (
          <div className="space-y-1">
            <StatusBadge label="Đã ghi nhận" tone="success" icon={ClipboardCheck} size="sm" />
            <div className="break-words text-sm text-slate-700">{residence.address}</div>
            <div className="font-mono text-xs text-slate-600 tv-tabular">
              {formatDate(residence.startsOn)}
              {residence.endsOn ? ` – ${formatDate(residence.endsOn)}` : ''}
            </div>
          </div>
        ) : (
          <StatusBadge label="Chưa bổ sung" tone="neutral" icon={ClipboardList} size="sm" />
        );
      },
    },
    {
      title: 'Thao tác',
      key: 'actions',
      align: 'right',
      fixed: screens.sm ? 'right' : undefined,
      width: 118,
      render: (_, profile) => (
        <Button
          type="link"
          aria-label={`Sửa hồ sơ ${profile.fullName}`}
          onClick={() => setEditor({ profile })}
        >
          Sửa hồ sơ
        </Button>
      ),
    },
  ];

  if (profilesQuery.isPending) return <DataTableSkeleton rows={5} />;

  if (profilesQuery.isError && !profilesQuery.data) {
    return (
      <Alert
        type="error"
        showIcon
        message="Không tải được hồ sơ người thuê"
        description={getErrorMessage(profilesQuery.error)}
        action={<Button onClick={() => void profilesQuery.refetch()}>Thử lại</Button>}
      />
    );
  }

  return (
    <div className="space-y-4">
      {profiles.length ? (
        <div className="tv-card overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <Input
              aria-label="Tìm hồ sơ người thuê"
              prefix={<Search className="h-4 w-4 text-slate-500" aria-hidden="true" />}
              placeholder="Tìm theo tên hoặc số điện thoại"
              allowClear
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full sm:max-w-xs"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="whitespace-nowrap text-sm text-slate-600">{filtered.length} hồ sơ</span>
              <Button type="primary" icon={<Plus size={16} aria-hidden="true" />} onClick={openCreate}>
                Thêm hồ sơ
              </Button>
            </div>
          </div>
          <div className="tv-table-scroll">
            <Table<TenantProfile>
              rowKey="tenantAccountId"
              columns={columns}
              dataSource={filtered}
              scroll={screens.sm ? { x: 858 } : undefined}
              pagination={{ pageSize: 8, hideOnSinglePage: true }}
              locale={{
                emptyText: (
                  <EmptyState
                    icon={Search}
                    title="Không tìm thấy người thuê"
                    description="Thử tìm bằng họ tên hoặc số điện thoại khác."
                    action={<Button onClick={() => setSearch('')}>Xóa tìm kiếm</Button>}
                    className="border-0 bg-transparent py-8"
                  />
                ),
              }}
            />
          </div>
        </div>
      ) : (
        <EmptyState
          icon={UsersRound}
          title="Chưa có hồ sơ người thuê"
          description="Thêm hồ sơ cho tài khoản khách thuê đã được cấp để chọn người này khi lập hợp đồng."
          action={<Button type="primary" icon={<Plus size={16} aria-hidden="true" />} onClick={openCreate}>Thêm hồ sơ</Button>}
        />
      )}

      {editor ? (
        <TenantProfileDrawer
          profile={editor.profile}
          profiles={profiles}
          onClose={() => setEditor(null)}
          onSaved={() => {
            void message.success(editor.profile ? 'Đã cập nhật hồ sơ.' : 'Đã thêm hồ sơ người thuê.');
            setEditor(null);
          }}
        />
      ) : null}
    </div>
  );
}

import { Select } from 'antd';
import { Building2, KeyRound, ShieldCheck } from 'lucide-react';
import type { UserRole } from '@/shared/api/types';
import { ROLE_PROFILES, useRole } from '@/shared/hooks/useRole';

const ROLE_OPTIONS: ReadonlyArray<{
  readonly value: UserRole;
  readonly label: string;
  readonly description: string;
}> = [
  {
    value: 'LANDLORD',
    label: ROLE_PROFILES.LANDLORD.roleLabel,
    description: ROLE_PROFILES.LANDLORD.propertyScope,
  },
  {
    value: 'MANAGER',
    label: ROLE_PROFILES.MANAGER.roleLabel,
    description: ROLE_PROFILES.MANAGER.propertyScope,
  },
  {
    value: 'TENANT',
    label: ROLE_PROFILES.TENANT.roleLabel,
    description: ROLE_PROFILES.TENANT.propertyScope,
  },
];

function RoleIcon({ role }: { readonly role: UserRole }) {
  if (role === 'LANDLORD') {
    return <ShieldCheck className="h-3.5 w-3.5 text-teal-700" strokeWidth={2} aria-hidden="true" />;
  }
  if (role === 'MANAGER') {
    return <Building2 className="h-3.5 w-3.5 text-sky-700" strokeWidth={2} aria-hidden="true" />;
  }
  return <KeyRound className="h-3.5 w-3.5 text-amber-700" strokeWidth={2} aria-hidden="true" />;
}

export function RoleSwitcher() {
  const { role, setRole } = useRole();

  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-xs font-medium text-slate-500 xl:inline">Vai trò:</span>
      <Select<UserRole>
        aria-label="Chuyển đổi vai trò người dùng"
        value={role}
        onChange={setRole}
        size="middle"
        className="w-[152px] sm:w-[172px]"
        popupMatchSelectWidth={240}
        options={ROLE_OPTIONS.map((item) => ({
          value: item.value,
          label: (
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
              <RoleIcon role={item.value} />
              <span>{item.label}</span>
            </span>
          ),
        }))}
        optionRender={(option) => {
          const item = ROLE_OPTIONS.find((entry) => entry.value === option.value);
          if (!item) {
            return null;
          }
          return (
            <div className="flex items-start gap-2.5 py-0.5">
              <div className="mt-0.5">
                <RoleIcon role={item.value} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900">{item.label}</div>
                <div className="truncate text-[11px] text-slate-500">{item.description}</div>
              </div>
            </div>
          );
        }}
      />
    </div>
  );
}

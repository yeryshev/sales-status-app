import { OutboundManagerData } from '@/entities/Team';
import { User } from '@/entities/User';

export type OutboundGroupMember = {
  user: User;
  outbound: OutboundManagerData | null;
};

export type OutboundDepartmentGroup = {
  department: string;
  members: OutboundGroupMember[];
};

const DEPARTMENT_ORDER = [
  'Департамент продаж',
  'Группа продаж 1',
  'Группа продаж 2',
  'Группа продаж 3',
  'Направление поддержки продаж',
  'Группа по развитию бизнеса новых продуктов',
];

export const groupOutboundManagersByDepartment = (
  teamList: User[],
  outboundData: OutboundManagerData[],
): OutboundDepartmentGroup[] => {
  const byInsideId = new Map<number, OutboundManagerData>();
  for (const item of outboundData) {
    if (item.insideId != null) {
      byInsideId.set(item.insideId, item);
    }
  }

  const groups = new Map<string, OutboundGroupMember[]>();

  for (const user of teamList) {
    if (user.isSuperuser) continue;
    const outbound = byInsideId.get(user.insideId) ?? null;
    const department = outbound?.department?.trim() || 'Без группы';
    const list = groups.get(department) ?? [];
    list.push({ user, outbound });
    groups.set(department, list);
  }

  const sortMembers = (members: OutboundGroupMember[]) =>
    [...members].sort((a, b) => {
      const nameA = `${a.user.secondName || ''} ${a.user.firstName || ''}`.trim();
      const nameB = `${b.user.secondName || ''} ${b.user.firstName || ''}`.trim();
      return nameA.localeCompare(nameB, 'ru');
    });

  const ordered: OutboundDepartmentGroup[] = [];

  for (const department of DEPARTMENT_ORDER) {
    const members = groups.get(department);
    if (members?.length) {
      ordered.push({ department, members: sortMembers(members) });
      groups.delete(department);
    }
  }

  for (const [department, members] of [...groups.entries()].sort(([a], [b]) => a.localeCompare(b, 'ru'))) {
    ordered.push({ department, members: sortMembers(members) });
  }

  return ordered;
};

export const formatOutboundNumber = (value: number | null | undefined): string => {
  if (value == null || Number.isNaN(value)) return '—';
  return new Intl.NumberFormat('ru-RU').format(value);
};

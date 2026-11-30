import { OutboundGroupMember } from './groupOutboundManagers';

export type OutboundSortOrder = 'asc' | 'desc';

export type OutboundSortKey = 'manager' | 'newLeads' | 'overdueTasks' | 'tickets' | 'fakt' | 'forcast';

export const DEFAULT_OUTBOUND_SORT_KEY: OutboundSortKey = 'forcast';
export const DEFAULT_OUTBOUND_SORT_ORDER: OutboundSortOrder = 'desc';

const getManagerName = (member: OutboundGroupMember): string => {
  const fullName = `${member.user.secondName || ''} ${member.user.firstName || ''}`.trim();
  return fullName || member.user.email || '';
};

const getSortValue = (member: OutboundGroupMember, key: OutboundSortKey): string | number => {
  switch (key) {
    case 'manager':
      return getManagerName(member).toLocaleLowerCase('ru');
    case 'newLeads':
      return member.outbound?.newLeads ?? 0;
    case 'overdueTasks':
      return member.outbound?.overdueTasks ?? 0;
    case 'tickets':
      return member.outbound?.tickets ?? 0;
    case 'fakt':
      return member.outbound?.fakt ?? 0;
    case 'forcast':
      return member.outbound?.forcast ?? 0;
    default:
      return 0;
  }
};

export const sortOutboundMembers = (
  members: OutboundGroupMember[],
  orderBy: OutboundSortKey,
  order: OutboundSortOrder,
): OutboundGroupMember[] => {
  const direction = order === 'desc' ? -1 : 1;

  return [...members].sort((a, b) => {
    const left = getSortValue(a, orderBy);
    const right = getSortValue(b, orderBy);

    if (typeof left === 'string' && typeof right === 'string') {
      return left.localeCompare(right, 'ru') * direction;
    }

    if (left < right) return -1 * direction;
    if (left > right) return 1 * direction;
    return getManagerName(a).localeCompare(getManagerName(b), 'ru');
  });
};

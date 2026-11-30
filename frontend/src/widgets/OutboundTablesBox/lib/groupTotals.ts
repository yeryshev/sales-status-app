import { OutboundGroupMember } from './groupOutboundManagers';

export type OutboundGroupTotals = {
  managers: number;
  newLeads: number;
  overdueTasks: number;
  tickets: number;
  fakt: number;
  forcast: number;
};

export const getOutboundGroupTotals = (members: OutboundGroupMember[]): OutboundGroupTotals => {
  return members.reduce<OutboundGroupTotals>(
    (acc, { outbound }) => {
      acc.managers += 1;
      acc.newLeads += outbound?.newLeads ?? 0;
      acc.overdueTasks += outbound?.overdueTasks ?? 0;
      acc.tickets += outbound?.tickets ?? 0;
      acc.fakt += outbound?.fakt ?? 0;
      acc.forcast += outbound?.forcast ?? 0;
      return acc;
    },
    {
      managers: 0,
      newLeads: 0,
      overdueTasks: 0,
      tickets: 0,
      fakt: 0,
      forcast: 0,
    },
  );
};

export const formatOutboundCount = (value: number): string => {
  return new Intl.NumberFormat('ru-RU').format(value);
};

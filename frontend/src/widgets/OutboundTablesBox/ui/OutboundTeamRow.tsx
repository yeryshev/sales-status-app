import { memo } from 'react';
import { Avatar, TableCell, TableRow, Typography } from '@mui/material';
import { LeadsCell, TasksCell, TicketsCell } from '@/widgets/TablesBox';
import { OutboundGroupMember, formatOutboundNumber } from '../lib/groupOutboundManagers';

interface OutboundTeamRowProps {
  member: OutboundGroupMember;
}

export const OutboundTeamRow = memo((props: OutboundTeamRowProps) => {
  const { member } = props;
  const { user, outbound } = member;
  const fullName = `${user.firstName || ''} ${user.secondName || ''}`.trim();

  return (
    <TableRow hover>
      <TableCell>
        <Avatar alt={fullName} src={outbound?.avatar || ''} sx={{ width: 44, height: 44 }} />
      </TableCell>
      <TableCell>
        <Typography variant="body2" fontWeight={600}>
          {fullName || user.email}
        </Typography>
        {outbound?.position ? (
          <Typography variant="caption" color="text.secondary">
            {outbound.position}
          </Typography>
        ) : null}
      </TableCell>
      <TableCell align="center">
        <LeadsCell leads={outbound?.newLeads ?? 0} idAmoCRM={outbound?.amocrmID} />
      </TableCell>
      <TableCell align="center">
        <TasksCell overdueTasks={outbound?.overdueTasks ?? 0} idAmoCRM={outbound?.amocrmID} />
      </TableCell>
      <TableCell align="center">
        <TicketsCell tickets={outbound?.tickets ?? 0} idInside={outbound?.insideId ?? user.insideId} />
      </TableCell>
      <TableCell align="right">{formatOutboundNumber(outbound?.fakt)}</TableCell>
      <TableCell align="right">{formatOutboundNumber(outbound?.forcast)}</TableCell>
    </TableRow>
  );
});

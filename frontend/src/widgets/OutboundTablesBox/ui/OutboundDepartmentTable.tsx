import { memo, useCallback, useMemo, useState } from 'react';
import {
  Box,
  Collapse,
  IconButton,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableRow,
  TableSortLabel,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { visuallyHidden } from '@mui/utils';
import { formatCurrency } from '@/entities/Team';
import { OutboundDepartmentGroup, formatOutboundNumber } from '../lib/groupOutboundManagers';
import { getOutboundGroupTotals } from '../lib/groupTotals';
import {
  DEFAULT_OUTBOUND_SORT_KEY,
  DEFAULT_OUTBOUND_SORT_ORDER,
  OutboundSortKey,
  OutboundSortOrder,
  sortOutboundMembers,
} from '../lib/sortMembers';
import { OutboundGroupSummary } from './OutboundGroupSummary';
import { OutboundTeamRow } from './OutboundTeamRow';

interface OutboundDepartmentTableProps {
  group: OutboundDepartmentGroup;
  isLoading: boolean;
  expanded: boolean;
  onToggle: () => void;
}

type SortableHeadCell = {
  id: OutboundSortKey;
  label: string;
  align: 'left' | 'center' | 'right';
  width?: number | string;
};

const HEAD_CELLS: SortableHeadCell[] = [
  { id: 'manager', label: 'Менеджер', align: 'left' },
  { id: 'newLeads', label: 'Первичные обращения', align: 'center' },
  { id: 'overdueTasks', label: 'Просроченные задачи', align: 'center' },
  { id: 'tickets', label: 'Тикеты', align: 'center' },
  { id: 'fakt', label: 'Факт на сегодняшний день', align: 'right' },
  { id: 'forcast', label: 'Прогноз текущего месяца', align: 'right' },
];

export const OutboundDepartmentTable = memo((props: OutboundDepartmentTableProps) => {
  const { group, isLoading, expanded, onToggle } = props;

  const [orderBy, setOrderBy] = useState<OutboundSortKey>(DEFAULT_OUTBOUND_SORT_KEY);
  const [order, setOrder] = useState<OutboundSortOrder>(DEFAULT_OUTBOUND_SORT_ORDER);

  const totals = useMemo(() => getOutboundGroupTotals(group.members), [group.members]);

  const sortedMembers = useMemo(
    () => sortOutboundMembers(group.members, orderBy, order),
    [group.members, orderBy, order],
  );

  const handleRequestSort = useCallback(
    (property: OutboundSortKey) => {
      if (orderBy === property) {
        setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        return;
      }
      setOrderBy(property);
      setOrder(property === 'manager' ? 'asc' : 'desc');
    },
    [orderBy],
  );

  return (
    <Paper sx={{ mb: 2 }}>
      <Box
        onClick={onToggle}
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 1,
          px: 1.5,
          py: 1.25,
          cursor: 'pointer',
          userSelect: 'none',
          '&:hover': { bgcolor: 'action.hover' },
        }}
      >
        <IconButton
          size="small"
          aria-label={expanded ? 'Свернуть таблицу' : 'Развернуть таблицу'}
          sx={{
            mt: 0.25,
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
          }}
        >
          <ExpandMoreIcon />
        </IconButton>

        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: expanded ? 0 : 1 }}>
            <Typography variant="h6" component="h2" sx={{ flexGrow: 1 }}>
              {group.department}
            </Typography>
            {!isLoading ? (
              <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                {totals.managers} чел.
              </Typography>
            ) : null}
          </Box>

          {!expanded && !isLoading ? <OutboundGroupSummary totals={totals} dense /> : null}
        </Box>
      </Box>

      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell width={64} />
                {HEAD_CELLS.map((headCell) => (
                  <TableCell
                    key={headCell.id}
                    align={headCell.align}
                    sortDirection={orderBy === headCell.id ? order : false}
                  >
                    <TableSortLabel
                      active={orderBy === headCell.id}
                      direction={orderBy === headCell.id ? order : 'asc'}
                      onClick={() => handleRequestSort(headCell.id)}
                      sx={{
                        // Keep the sort icon on the same side for every column,
                        // regardless of cell alignment (MUI otherwise flips it for align=right).
                        flexDirection: 'row',
                        justifyContent:
                          headCell.align === 'right'
                            ? 'flex-end'
                            : headCell.align === 'center'
                              ? 'center'
                              : 'flex-start',
                        '& .MuiTableSortLabel-icon': {
                          ml: 0.5,
                          mr: 0,
                        },
                      }}
                    >
                      {headCell.label}
                      {orderBy === headCell.id ? (
                        <Box component="span" sx={visuallyHidden}>
                          {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                        </Box>
                      ) : null}
                    </TableSortLabel>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading
                ? Array.from({ length: 3 }).map((_, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Skeleton variant="circular" width={44} height={44} />
                      </TableCell>
                      <TableCell>
                        <Skeleton width="60%" />
                      </TableCell>
                      <TableCell colSpan={5}>
                        <Skeleton />
                      </TableCell>
                    </TableRow>
                  ))
                : sortedMembers.map((member) => <OutboundTeamRow key={member.user.id} member={member} />)}
            </TableBody>
            {!isLoading && group.members.length > 0 ? (
              <TableFooter>
                <TableRow
                  sx={{
                    '& td': {
                      borderTop: 2,
                      borderColor: 'divider',
                      fontWeight: 700,
                      bgcolor: 'action.hover',
                    },
                  }}
                >
                  <TableCell />
                  <TableCell>
                    <Typography variant="body2" fontWeight={700}>
                      Итого
                    </Typography>
                  </TableCell>
                  <TableCell align="center">{formatOutboundNumber(totals.newLeads)}</TableCell>
                  <TableCell align="center">{formatOutboundNumber(totals.overdueTasks)}</TableCell>
                  <TableCell align="center">{formatOutboundNumber(totals.tickets)}</TableCell>
                  <TableCell align="right">{formatCurrency(totals.fakt)}</TableCell>
                  <TableCell align="right">{formatCurrency(totals.forcast)}</TableCell>
                </TableRow>
              </TableFooter>
            ) : null}
          </Table>
        </TableContainer>
      </Collapse>
    </Paper>
  );
});

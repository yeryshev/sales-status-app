import { memo } from 'react';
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
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { OutboundDepartmentGroup } from '../lib/groupOutboundManagers';
import { OutboundTeamRow } from './OutboundTeamRow';

interface OutboundDepartmentTableProps {
  group: OutboundDepartmentGroup;
  isLoading: boolean;
  expanded: boolean;
  onToggle: () => void;
}

export const OutboundDepartmentTable = memo((props: OutboundDepartmentTableProps) => {
  const { group, isLoading, expanded, onToggle } = props;

  return (
    <Paper sx={{ mb: 2 }}>
      <Box
        onClick={onToggle}
        sx={{
          display: 'flex',
          alignItems: 'center',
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
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
          }}
        >
          <ExpandMoreIcon />
        </IconButton>
        <Typography variant="h6" component="h2" sx={{ flexGrow: 1 }}>
          {group.department}
        </Typography>
        {!isLoading ? (
          <Typography variant="body2" color="text.secondary" sx={{ pr: 1 }}>
            {group.members.length}
          </Typography>
        ) : null}
      </Box>

      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell width={64} />
                <TableCell>Менеджер</TableCell>
                <TableCell align="center">Первичные обращения</TableCell>
                <TableCell align="center">Просроченные задачи</TableCell>
                <TableCell align="center">Тикеты</TableCell>
                <TableCell align="right">Факт на сегодняшний день</TableCell>
                <TableCell align="right">Прогноз текущего месяца</TableCell>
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
                : group.members.map((member) => <OutboundTeamRow key={member.user.id} member={member} />)}
            </TableBody>
          </Table>
        </TableContainer>
      </Collapse>
    </Paper>
  );
});

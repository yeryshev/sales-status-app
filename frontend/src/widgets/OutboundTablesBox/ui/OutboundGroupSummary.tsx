import { memo } from 'react';
import { Box, Typography } from '@mui/material';
import { formatCurrency } from '@/entities/Team';
import { OutboundGroupTotals, formatOutboundCount } from '../lib/groupTotals';

interface OutboundGroupSummaryProps {
  totals: OutboundGroupTotals;
  dense?: boolean;
}

type SummaryMetric = {
  key: keyof Omit<OutboundGroupTotals, 'managers'>;
  label: string;
  format: (value: number) => string;
  align?: 'left' | 'right';
};

const METRICS: SummaryMetric[] = [
  { key: 'newLeads', label: 'Обращения', format: formatOutboundCount },
  { key: 'overdueTasks', label: 'Просрочки', format: formatOutboundCount },
  { key: 'tickets', label: 'Тикеты', format: formatOutboundCount },
  { key: 'fakt', label: 'Факт', format: formatCurrency, align: 'right' },
  { key: 'forcast', label: 'Прогноз', format: formatCurrency, align: 'right' },
];

export const OutboundGroupSummary = memo((props: OutboundGroupSummaryProps) => {
  const { totals, dense = false } = props;

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'repeat(2, minmax(0, 1fr))',
          sm: 'repeat(3, minmax(0, 1fr))',
          md: 'repeat(5, minmax(0, 1fr))',
        },
        gap: dense ? 1 : 1.5,
        width: '100%',
      }}
    >
      {METRICS.map((metric) => (
        <Box
          key={metric.key}
          sx={{
            minWidth: 0,
            px: dense ? 1 : 1.25,
            py: dense ? 0.75 : 1,
            borderRadius: 1,
            bgcolor: 'action.hover',
          }}
        >
          <Typography variant="caption" color="text.secondary" display="block" noWrap>
            {metric.label}
          </Typography>
          <Typography
            variant={dense ? 'body2' : 'subtitle2'}
            fontWeight={700}
            noWrap
            sx={{ textAlign: metric.align ?? 'left' }}
          >
            {metric.format(totals[metric.key])}
          </Typography>
        </Box>
      ))}
    </Box>
  );
});

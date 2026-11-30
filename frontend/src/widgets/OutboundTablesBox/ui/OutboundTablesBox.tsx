import { memo, useCallback, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Helmet } from 'react-helmet';
import { useSearchParams } from 'react-router-dom';
import Box from '@mui/system/Box';
import Typography from '@mui/material/Typography';

import {
  fetchTeamList,
  getOutboundTeamList,
  getTeamIsLoading,
  teamReducer,
  useGetOutboundManagersDataQuery,
} from '@/entities/Team';
import { DynamicModuleLoader, ReducersList } from '@/shared/lib/components/DynamicModuleLoader/DynamicModuleLoader';
import { useAppDispatch } from '@/shared/lib/hooks/useAppDispatch';
import { groupOutboundManagersByDepartment } from '../lib/groupOutboundManagers';
import { buildExpandedSearchParams, parseExpandedDepartments } from '../lib/expandedDepartments';
import { OutboundDepartmentTable } from './OutboundDepartmentTable';

const reducers: ReducersList = {
  teamTable: teamReducer,
};

export const OutboundTablesBox = memo(() => {
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const teamIsLoading = useSelector(getTeamIsLoading);
  const outboundTeamList = useSelector(getOutboundTeamList);
  const { data: outboundData = [], isLoading: outboundDataLoading } = useGetOutboundManagersDataQuery();

  useEffect(() => {
    dispatch(fetchTeamList());
  }, [dispatch]);

  const groups = useMemo(
    () => groupOutboundManagersByDepartment(outboundTeamList, outboundData),
    [outboundTeamList, outboundData],
  );

  const expandedDepartments = useMemo(() => parseExpandedDepartments(searchParams), [searchParams]);

  const handleToggleDepartment = useCallback(
    (department: string) => {
      const next = new Set(expandedDepartments);
      if (next.has(department)) {
        next.delete(department);
      } else {
        next.add(department);
      }
      setSearchParams(buildExpandedSearchParams(searchParams, next), { replace: true });
    },
    [expandedDepartments, searchParams, setSearchParams],
  );

  const isLoading = teamIsLoading || outboundDataLoading;

  return (
    <DynamicModuleLoader reducers={reducers}>
      <Helmet>
        <title>Исходящие</title>
      </Helmet>

      <Box sx={{ width: '100%' }}>
        <Typography variant="h5" sx={{ mb: 2 }}>
          Исходящие
        </Typography>

        {!isLoading && groups.length === 0 ? (
          <Typography color="text.secondary">Нет зарегистрированных outbound-менеджеров</Typography>
        ) : null}

        {isLoading && groups.length === 0 ? (
          <OutboundDepartmentTable
            group={{ department: 'Загрузка…', members: [] }}
            isLoading
            expanded
            onToggle={() => undefined}
          />
        ) : (
          groups.map((group) => (
            <OutboundDepartmentTable
              key={group.department}
              group={group}
              isLoading={false}
              expanded={expandedDepartments.has(group.department)}
              onToggle={() => handleToggleDepartment(group.department)}
            />
          ))
        )}
      </Box>
    </DynamicModuleLoader>
  );
});

import { type ChangeEvent, memo, useCallback, useRef } from 'react';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import { AdditionalUserData } from '@/entities/Team';
import { User } from '@/entities/User';
import { UPDATE_USER_NO_RESPONSE, checkUser, updateUser, userActions } from '@/entities/User';
import { useAppDispatch } from '@/shared/lib/hooks/useAppDispatch';
import { logger } from '@/shared/lib/utils/logger';
import { HeroRowCellsList } from './HeroRowCellsList';

export interface HeroRowProps {
  teammate: User;
  teamIsLoading: boolean;
  additionalUserData: AdditionalUserData;
  isDeadlineReached: boolean;
  isAccountManagersRoute: boolean;
  showLeadsSourceLost?: boolean;
}

export const HeroRow = memo((props: HeroRowProps) => {
  const {
    teammate,
    teamIsLoading,
    additionalUserData,
    isDeadlineReached,
    isAccountManagersRoute,
    showLeadsSourceLost = false,
  } = props;
  const dispatch = useAppDispatch();
  const isUpdatingRef = useRef(false);

  const handleSwitch = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.checked;

      // Предотвращаем множественные клики
      if (isUpdatingRef.current) return;
      isUpdatingRef.current = true;

      try {
        const dataToUpdate = { ...teammate, isWorkingRemotely: newValue };

        // Оптимистичное обновление UI
        dispatch(userActions.setUserData(dataToUpdate));

        const result = await dispatch(updateUser({ user: dataToUpdate }));

        if (updateUser.rejected.match(result)) {
          dispatch(userActions.setUserData(teammate));
          if (result.payload === UPDATE_USER_NO_RESPONSE) {
            dispatch(checkUser());
          }
        }
      } catch (error) {
        // В случае ошибки восстанавливаем предыдущее состояние
        logger.error('Error updating user:', error);
        dispatch(userActions.setUserData(teammate));
        dispatch(checkUser());
      } finally {
        isUpdatingRef.current = false;
      }
    },
    [dispatch, teammate],
  );

  const heroRowProps = {
    teammate,
    teamIsLoading,
    additionalUserData,
    isDeadlineReached,
    isAccountManagersRoute,
    showLeadsSourceLost,
    handleSwitch,
  };

  const heroRowCells = HeroRowCellsList(heroRowProps);

  return (
    <TableRow hover={false}>
      {heroRowCells.map((cell, index) => (
        <TableCell key={index} align={cell.align} width={cell.width}>
          {cell.content}
        </TableCell>
      ))}
    </TableRow>
  );
});

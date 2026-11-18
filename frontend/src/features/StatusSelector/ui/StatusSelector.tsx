import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/shared/lib/hooks/useAppDispatch';
import { statusActions, useGetStatuses } from '@/entities/Status';
import { UPDATE_USER_NO_RESPONSE, checkUser, getUserData, updateUser } from '@/entities/User';
import FormControl from '@mui/material/FormControl';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import { DynamicModuleLoader, ReducersList } from '@/shared/lib/components/DynamicModuleLoader/DynamicModuleLoader';
import { statusSelectorReducer } from '../model/slices/statusSelectorSlice';
import { feminizeWord } from '@/shared/lib/feminizeWords/feminizeWords';
import { AwayConfirmationModal } from './AwayConfirmationModal/AwayConfirmationModal';
import Box from '@mui/material/Box';

const STATUS_UNCHANGED = 'Ответ сервера не получен. Статус в панели не изменён.';
const STATUS_UNKNOWN = 'Ответ сервера не получен. Обновите страницу, чтобы увидеть актуальный статус.';

const reducers: ReducersList = {
  selectStatus: statusSelectorReducer,
};

export const StatusSelector = memo(() => {
  const user = useSelector(getUserData);
  const dispatch = useAppDispatch();
  const { data: statuses } = useGetStatuses();
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [newStatusId, setNewStatusId] = useState(user?.statusId);
  const [isSaving, setIsSaving] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const isSavingRef = useRef(false);
  const selectRef = useRef<HTMLDivElement>(null);
  const cachedStatuses = useMemo(() => statuses, [statuses]);
  const cachedUserStatusId = useMemo(() => user?.statusId, [user?.statusId]);
  const userStatus = useMemo(
    () => cachedStatuses?.find((status) => status.id === cachedUserStatusId),
    [cachedStatuses, cachedUserStatusId],
  );

  useEffect(() => {
    if (user) {
      dispatch(statusActions.changeStatus(user.statusId));
    }
  }, [dispatch, user]);

  const saveStatus = async (statusId: number, deadline?: string) => {
    if (!user || isSavingRef.current || statusId === user.statusId) return;

    isSavingRef.current = true;
    setIsSaving(true);
    setStatusError(null);

    const result = await dispatch(updateUser({ user: { ...user, statusId }, deadline }));

    if (updateUser.rejected.match(result)) {
      if (result.payload === UPDATE_USER_NO_RESPONSE) {
        const refreshed = await dispatch(checkUser());
        if (checkUser.fulfilled.match(refreshed)) {
          setStatusError(refreshed.payload.statusId === statusId ? null : STATUS_UNCHANGED);
        } else {
          setStatusError(STATUS_UNKNOWN);
        }
      } else {
        setStatusError(result.payload || STATUS_UNCHANGED);
      }
    }

    isSavingRef.current = false;
    setIsSaving(false);
  };

  const handleChangeMainStatus = async (_: SelectChangeEvent, child: unknown) => {
    if (isSavingRef.current) return;
    const selectedTitle = (child as { props?: { value?: string } }).props?.value;
    const newStatus = cachedStatuses?.find((status) => status.title === selectedTitle);
    if (!newStatus) return;
    setNewStatusId(newStatus.id);
    if (newStatus.isDeadlineRequired) {
      setModalIsOpen(true);
    } else {
      await saveStatus(newStatus.id);
    }
  };

  const handleModalClose = async (minutes?: number) => {
    setModalIsOpen(false);

    // Убираем фокус с Select чтобы избежать конфликта с aria-hidden
    if (selectRef.current) {
      const selectInput = selectRef.current.querySelector('input');
      if (selectInput) {
        selectInput.blur();
      }
    }

    if (minutes && newStatusId) {
      const deadline = new Date(Date.now() + minutes * 60000).toISOString();
      await saveStatus(newStatusId, deadline);
    }
  };

  return (
    <DynamicModuleLoader reducers={reducers}>
      <Box display={'flex'} alignItems={'center'} justifyContent={'space-between'} gap={0.5} flexDirection={'column'}>
        <FormControl fullWidth>
          <Select
            ref={selectRef}
            id="user-status-select"
            name="userStatus"
            value={userStatus?.title || ''}
            onChange={handleChangeMainStatus}
            size={'small'}
            fullWidth
            disabled={isSaving}
            inputProps={{
              'aria-label': 'Выберите статус',
            }}
          >
            {cachedStatuses?.map((status) => (
              <MenuItem key={status.id} value={status.title} disabled={user?.statusId === status.id}>
                {feminizeWord(status.title, user?.isFemale)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        {isSaving && (
          <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.2 }}>
            Сохраняем статус в Mango…
          </Typography>
        )}
        {statusError && (
          <Typography variant="caption" color="error" sx={{ lineHeight: 1.2 }}>
            {statusError}
          </Typography>
        )}
      </Box>
      <AwayConfirmationModal id={'away-modal'} open={modalIsOpen} onClose={handleModalClose} />
    </DynamicModuleLoader>
  );
});

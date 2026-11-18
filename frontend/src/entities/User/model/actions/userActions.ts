import { createAsyncThunk } from '@reduxjs/toolkit';
import { type User } from '../types/User';

export const UPDATE_USER_NO_RESPONSE = 'NO_RESPONSE';

const readErrorDetail = async (response: Response) => {
  try {
    const body: unknown = await response.json();
    if (body && typeof body === 'object' && 'detail' in body && typeof body.detail === 'string') {
      return body.detail;
    }
  } catch {
    // The server sent a non-JSON error page.
  }
  return 'Не удалось изменить статус. Статус в панели не изменён.';
};

export const checkUser = createAsyncThunk<User, void, { rejectValue: 'unauthorized' | 'unavailable' }>(
  'auth/checkUser',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/users/me`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (response.ok) {
        const user: User = await response.json();
        return user;
      }
      if (response.status === 401) {
        return rejectWithValue('unauthorized');
      }
      return rejectWithValue('unavailable');
    } catch {
      return rejectWithValue('unavailable');
    }
  },
);

export const clearUser = createAsyncThunk('auth/clearUser', async () => {
  try {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.ok;
  } catch {
    return false;
  }
});

export const updateUser = createAsyncThunk<User, { user: User; deadline?: string }, { rejectValue: string }>(
  'user/updateUser',
  async ({ user, deadline }, { rejectWithValue }) => {
    const baseUrl = `${import.meta.env.VITE_BACKEND_URL}/users/me`;
    const url = deadline ? `${baseUrl}?deadline=${deadline}` : `${baseUrl}`;

    try {
      const response = await fetch(url, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...user,
        }),
      });
      if (response.ok) {
        const updatedUser: User = await response.json();
        return updatedUser;
      }
      return rejectWithValue(await readErrorDetail(response));
    } catch {
      return rejectWithValue(UPDATE_USER_NO_RESPONSE);
    }
  },
);

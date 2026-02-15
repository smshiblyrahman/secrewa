import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface User {
  id: string;
  phoneNumber: string;
  displayName: string;
  username?: string;
  profilePhotoUrl?: string;
  bio?: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

const loadStored = () => {
  try {
    const t = localStorage.getItem('securewa_access_token');
    const r = localStorage.getItem('securewa_refresh_token');
    const u = localStorage.getItem('securewa_user');
    if (t && u) {
      return {
        accessToken: t,
        refreshToken: r || null,
        user: JSON.parse(u) as User,
        isAuthenticated: true,
      };
    }
  } catch {}
  return {
    accessToken: null,
    refreshToken: null,
    user: null,
    isAuthenticated: false,
  };
};

const initialState: AuthState = loadStored();

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: User; accessToken: string; refreshToken: string }>,
    ) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.isAuthenticated = true;
      localStorage.setItem('securewa_access_token', action.payload.accessToken);
      localStorage.setItem('securewa_refresh_token', action.payload.refreshToken);
      localStorage.setItem('securewa_user', JSON.stringify(action.payload.user));
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      localStorage.removeItem('securewa_access_token');
      localStorage.removeItem('securewa_refresh_token');
      localStorage.removeItem('securewa_user');
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;

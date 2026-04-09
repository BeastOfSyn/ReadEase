import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authApi } from '../services/api';

const initialState = {
  email: '',
  name: null,
  role: 'Learner',
  profilePicture: '',
  authenticated: false,
  status: 'idle',
};

export const authenticate = createAsyncThunk(
  'user/auth',
  async (_, { rejectWithValue }) => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      return rejectWithValue('No token');
    }
    const response = await authApi.me();
    return response.data;
  }
);

export const login = createAsyncThunk(
  'user/login',
  async (request, { rejectWithValue }) => {
    const response = await authApi.login(request);
    const { access_token, refresh_token } = response.data;
    localStorage.setItem('access_token', access_token);
    localStorage.setItem('refresh_token', refresh_token);
    const meRes = await authApi.me();
    return meRes.data;
  },
  { rejectWithValue: true }
);

export const register = createAsyncThunk(
  'user/register',
  async (request, { rejectWithValue }) => {
    const response = await authApi.register(request);
    const { access_token, refresh_token } = response.data;
    localStorage.setItem('access_token', access_token);
    localStorage.setItem('refresh_token', refresh_token);
    const meRes = await authApi.me();
    return meRes.data;
  },
  { rejectWithValue: true }
);

export const logout = createAsyncThunk('user/logout', async () => {
  await authApi.logout();
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
});

export const setUserFromTokens = createAsyncThunk(
  'user/setFromTokens',
  async (_, { rejectWithValue }) => {
    const response = await authApi.me();
    return response.data;
  },
  { rejectWithValue: true }
);

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, { payload }) => {
      state.email = payload.email || '';
      state.name = payload.name || null;
      state.role = payload.role || 'Learner';
      state.profilePicture = payload.profile_picture || '';
      state.authenticated = true;
      state.status = 'success';
    },
    clearUser: state => {
      state.email = '';
      state.name = null;
      state.role = 'Learner';
      state.profilePicture = '';
      state.authenticated = false;
      state.status = 'failed';
    },
    setUnauthenticated: state => {
      state.authenticated = false;
      state.status = 'failed';
    },
  },
  extraReducers: {
    [authenticate.pending]: state => {
      state.status = 'loading';
    },
    [authenticate.fulfilled]: (state, { payload }) => {
      state.status = 'success';
      state.authenticated = true;
      state.email = payload.email || '';
      state.name = payload.name || null;
      state.role = payload.role || 'Learner';
      state.profilePicture = payload.profile_picture || '';
    },
    [authenticate.rejected]: state => {
      state.status = 'failed';
      state.authenticated = false;
    },
    [login.fulfilled]: (state, { payload }) => {
      state.status = 'success';
      state.authenticated = true;
      state.email = payload.email || '';
      state.name = payload.name || null;
      state.role = payload.role || 'Learner';
      state.profilePicture = payload.profile_picture || '';
    },
    [register.fulfilled]: (state, { payload }) => {
      state.status = 'success';
      state.authenticated = true;
      state.email = payload.email || '';
      state.name = payload.name || null;
      state.role = payload.role || 'Learner';
      state.profilePicture = payload.profile_picture || '';
    },
    [setUserFromTokens.fulfilled]: (state, { payload }) => {
      state.status = 'success';
      state.authenticated = true;
      state.email = payload.email || '';
      state.name = payload.name || null;
      state.role = payload.role || 'Learner';
      state.profilePicture = payload.profile_picture || '';
    },
    [logout.fulfilled]: state => {
      state.status = 'failed';
      state.authenticated = false;
      state.email = '';
      state.name = null;
      state.role = 'Learner';
      state.profilePicture = '';
    },
  },
});

export const { setUser, clearUser, setUnauthenticated } = userSlice.actions;
export default userSlice.reducer;

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { progressAPI } from '../../services/api';

export interface ProgressState {
  analytics: any | null;
  badges: any[];
  leaderboard: any[];
  isLoading: boolean;
  error: string | null;
}

const initialState: ProgressState = {
  analytics: null,
  badges: [],
  leaderboard: [],
  isLoading: false,
  error: null,
};

export const fetchUserProgress = createAsyncThunk(
  'progress/fetchUserProgress',
  async (userId: number) => {
    const response = await progressAPI.getUserProgress(userId);
    return response.data;
  }
);

export const fetchAnalytics = createAsyncThunk(
  'progress/fetchAnalytics',
  async ({ userId, days }: { userId: number; days?: number }) => {
    const response = await progressAPI.getAnalytics(userId, days);
    return response.data;
  }
);

export const fetchBadges = createAsyncThunk(
  'progress/fetchBadges',
  async (userId: number) => {
    const response = await progressAPI.getBadges(userId);
    return response.data;
  }
);

const progressSlice = createSlice({
  name: 'progress',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserProgress.fulfilled, (state, action) => {
        state.analytics = action.payload;
      })
      .addCase(fetchAnalytics.fulfilled, (state, action) => {
        state.analytics = action.payload;
      })
      .addCase(fetchBadges.fulfilled, (state, action) => {
        state.badges = action.payload;
      });
  },
});

export const { clearError } = progressSlice.actions;
export default progressSlice.reducer;

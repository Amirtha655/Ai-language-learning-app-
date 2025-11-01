import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { rlAPI } from '../../services/api';

export interface RLState {
  currentDifficulty: number;
  recentAccuracy: number;
  responseTimeAvg: number;
  streakCount: number;
  mistakePattern: Record<string, number>;
  sessionProgress: number;
  fatigueLevel: number;
  lastFeedback: any;
  isProcessing: boolean;
  error: string | null;
}

const initialState: RLState = {
  currentDifficulty: 0.5,
  recentAccuracy: 0,
  responseTimeAvg: 0,
  streakCount: 0,
  mistakePattern: {},
  sessionProgress: 0,
  fatigueLevel: 0,
  lastFeedback: null,
  isProcessing: false,
  error: null,
};

// Async thunks
export const processUserResponse = createAsyncThunk(
  'rl/processResponse',
  async (responseData: any) => {
    const response = await rlAPI.processResponse(responseData);
    return response.data;
  }
);

export const getUserState = createAsyncThunk(
  'rl/getUserState',
  async (userId: number) => {
    const response = await rlAPI.getUserState(userId);
    return response.data;
  }
);

export const startSession = createAsyncThunk(
  'rl/startSession',
  async (userId: number) => {
    const response = await rlAPI.startSession(userId);
    return response.data;
  }
);

const rlSlice = createSlice({
  name: 'rl',
  initialState,
  reducers: {
    updateDifficulty: (state, action: PayloadAction<number>) => {
      state.currentDifficulty = action.payload;
    },
    updateStreakCount: (state, action: PayloadAction<number>) => {
      state.streakCount = action.payload;
    },
    setFeedback: (state, action: PayloadAction<any>) => {
      state.lastFeedback = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateSessionProgress: (state, action: PayloadAction<number>) => {
      state.sessionProgress = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(processUserResponse.pending, (state) => {
        state.isProcessing = true;
        state.error = null;
      })
      .addCase(processUserResponse.fulfilled, (state, action) => {
        state.isProcessing = false;
        state.currentDifficulty = action.payload.new_difficulty;
        state.lastFeedback = action.payload.feedback;
      })
      .addCase(processUserResponse.rejected, (state, action) => {
        state.isProcessing = false;
        state.error = action.error.message || 'Failed to process response';
      })
      .addCase(getUserState.fulfilled, (state, action) => {
        const data = action.payload;
        state.currentDifficulty = data.current_difficulty;
        state.recentAccuracy = data.recent_accuracy;
        state.responseTimeAvg = data.response_time_avg;
        state.streakCount = data.streak_count;
        state.mistakePattern = data.mistake_pattern;
        state.sessionProgress = data.session_progress;
        state.fatigueLevel = data.fatigue_level;
      });
  },
});

export const {
  updateDifficulty,
  updateStreakCount,
  setFeedback,
  clearError,
  updateSessionProgress,
} = rlSlice.actions;

export default rlSlice.reducer;

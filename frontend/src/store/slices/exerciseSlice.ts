import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { exercisesAPI } from '../../services/api';

export interface ExerciseState {
  exercises: any[];
  currentExercise: any | null;
  isLoading: boolean;
  error: string | null;
  sessionId: number | null;
}

const initialState: ExerciseState = {
  exercises: [],
  currentExercise: null,
  isLoading: false,
  error: null,
  sessionId: null,
};

export const fetchExercises = createAsyncThunk(
  'exercise/fetchExercises',
  async (params: { language: string; difficulty?: number; type?: string }) => {
    const response = await exercisesAPI.getExercises(params);
    return response.data;
  }
);

export const fetchExercise = createAsyncThunk(
  'exercise/fetchExercise',
  async (id: number) => {
    const response = await exercisesAPI.getExercise(id);
    return response.data;
  }
);

const exerciseSlice = createSlice({
  name: 'exercise',
  initialState,
  reducers: {
    setCurrentExercise: (state, action: PayloadAction<any>) => {
      state.currentExercise = action.payload;
    },
    setSessionId: (state, action: PayloadAction<number>) => {
      state.sessionId = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExercises.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchExercises.fulfilled, (state, action) => {
        state.isLoading = false;
        state.exercises = action.payload;
      })
      .addCase(fetchExercises.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch exercises';
      })
      .addCase(fetchExercise.fulfilled, (state, action) => {
        state.currentExercise = action.payload;
      });
  },
});

export const { setCurrentExercise, setSessionId, clearError } = exerciseSlice.actions;
export default exerciseSlice.reducer;

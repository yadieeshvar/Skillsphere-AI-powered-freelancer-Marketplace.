import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import jobService from '../services/jobService.js';

// Async Thunks
export const fetchJobs = createAsyncThunk(
  'jobs/fetchJobs',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const data = await jobService.getJobs(filters);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch jobs');
    }
  }
);

export const fetchJobById = createAsyncThunk(
  'jobs/fetchJobById',
  async (id, { rejectWithValue }) => {
    try {
      const data = await jobService.getJob(id);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch job');
    }
  }
);

export const createJob = createAsyncThunk(
  'jobs/createJob',
  async (jobData, { rejectWithValue }) => {
    try {
      const data = await jobService.createJob(jobData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create job');
    }
  }
);

export const updateJob = createAsyncThunk(
  'jobs/updateJob',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const result = await jobService.updateJob(id, data);
      return result;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update job');
    }
  }
);

export const deleteJob = createAsyncThunk(
  'jobs/deleteJob',
  async (id, { rejectWithValue }) => {
    try {
      await jobService.deleteJob(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete job');
    }
  }
);

export const saveJob = createAsyncThunk(
  'jobs/saveJob',
  async (id, { rejectWithValue }) => {
    try {
      const data = await jobService.saveJob(id);
      return { id, saved: data.saved };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to save job');
    }
  }
);

export const fetchSavedJobs = createAsyncThunk(
  'jobs/fetchSavedJobs',
  async (_, { rejectWithValue }) => {
    try {
      const data = await jobService.getSavedJobs();
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch saved jobs');
    }
  }
);

const initialState = {
  jobs: [],
  currentJob: null,
  savedJobs: [],
  filters: {
    search: '',
    category: '',
    minBudget: 0,
    maxBudget: 100000,
    skills: [],
    location: '',
    experienceLevel: '',
    remote: false,
    sortBy: 'newest',
  },
  pagination: {
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
  },
  loading: false,
  currentJobLoading: false,
  error: null,
};

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
      state.pagination.page = 1;
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
      state.pagination.page = 1;
    },
    setPage: (state, action) => {
      state.pagination.page = action.payload;
    },
    clearCurrentJob: (state) => {
      state.currentJob = null;
    },
    appendJobs: (state, action) => {
      state.jobs = [...state.jobs, ...action.payload.jobs];
      state.pagination = action.payload.pagination;
    },
  },
  extraReducers: (builder) => {
    // Fetch Jobs
    builder
      .addCase(fetchJobs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchJobs.fulfilled, (state, action) => {
        state.loading = false;
        state.jobs = action.payload.jobs || action.payload;
        if (action.payload.pagination) {
          state.pagination = action.payload.pagination;
        }
      })
      .addCase(fetchJobs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Fetch Job By Id
    builder
      .addCase(fetchJobById.pending, (state) => {
        state.currentJobLoading = true;
        state.error = null;
      })
      .addCase(fetchJobById.fulfilled, (state, action) => {
        state.currentJobLoading = false;
        state.currentJob = action.payload;
      })
      .addCase(fetchJobById.rejected, (state, action) => {
        state.currentJobLoading = false;
        state.error = action.payload;
      });

    // Create Job
    builder
      .addCase(createJob.pending, (state) => {
        state.loading = true;
      })
      .addCase(createJob.fulfilled, (state, action) => {
        state.loading = false;
        state.jobs.unshift(action.payload);
      })
      .addCase(createJob.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Update Job
    builder
      .addCase(updateJob.fulfilled, (state, action) => {
        const idx = state.jobs.findIndex((j) => j._id === action.payload._id);
        if (idx !== -1) state.jobs[idx] = action.payload;
        if (state.currentJob?._id === action.payload._id) {
          state.currentJob = action.payload;
        }
      });

    // Delete Job
    builder
      .addCase(deleteJob.fulfilled, (state, action) => {
        state.jobs = state.jobs.filter((j) => j._id !== action.payload);
        if (state.currentJob?._id === action.payload) {
          state.currentJob = null;
        }
      });

    // Save Job
    builder
      .addCase(saveJob.fulfilled, (state, action) => {
        const { id, saved } = action.payload;
        const job = state.jobs.find((j) => j._id === id);
        if (job) job.isSaved = saved;
        if (state.currentJob?._id === id) {
          state.currentJob.isSaved = saved;
        }
      });

    // Fetch Saved Jobs
    builder
      .addCase(fetchSavedJobs.fulfilled, (state, action) => {
        state.savedJobs = action.payload;
      });
  },
});

export const { setFilters, clearFilters, setPage, clearCurrentJob, appendJobs } = jobsSlice.actions;
export default jobsSlice.reducer;

import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice.js';
import jobsReducer from './jobsSlice.js';
import chatReducer from './chatSlice.js';
import notificationsReducer from './notificationsSlice.js';
import uiReducer from './uiSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    jobs: jobsReducer,
    chat: chatReducer,
    notifications: notificationsReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['auth/setCredentials'],
      },
    }),
});

export default store;

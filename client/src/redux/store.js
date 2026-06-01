import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import syllabusReducer from "./slices/syllabusSlice";
import uiReducer from "./slices/uiSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    syllabus: syllabusReducer,
    ui: uiReducer
  }
});

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../services/api";

export const fetchSyllabi = createAsyncThunk("syllabus/list", async () => {
  const { data } = await api.get("/syllabus");
  return data.syllabi;
});

export const uploadSyllabus = createAsyncThunk("syllabus/upload", async ({ file, onUploadProgress }, { rejectWithValue }) => {
  try {
    const form = new FormData();
    form.append("syllabus", file);
    const { data } = await api.post("/syllabus/upload", form, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress
    });
    return data.syllabus;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Upload failed");
  }
});

const syllabusSlice = createSlice({
  name: "syllabus",
  initialState: { items: [], active: null, loading: false, error: "" },
  reducers: {
    setActiveSyllabus(state, action) {
      state.active = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSyllabi.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSyllabi.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(uploadSyllabus.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
        state.active = action.payload;
      })
      .addCase(uploadSyllabus.rejected, (state, action) => {
        state.error = action.payload;
      });
  }
});

export const { setActiveSyllabus } = syllabusSlice.actions;
export default syllabusSlice.reducer;

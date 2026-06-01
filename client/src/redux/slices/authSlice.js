import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../services/api";

const token = localStorage.getItem("studyai_token");

function getAuthError(error, fallback) {
  const data = error.response?.data;
  if (data?.errors?.length) return data.errors.map((item) => item.msg).join(", ");
  return data?.message || error.message || fallback;
}

export const login = createAsyncThunk("auth/login", async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/auth/login", payload);
    localStorage.setItem("studyai_token", data.token);
    return data.user;
  } catch (error) {
    return rejectWithValue(getAuthError(error, "Login failed"));
  }
});

export const signup = createAsyncThunk("auth/signup", async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/auth/signup", payload);
    localStorage.setItem("studyai_token", data.token);
    return data.user;
  } catch (error) {
    return rejectWithValue(getAuthError(error, "Signup failed"));
  }
});

export const googleLogin = createAsyncThunk("auth/google", async (credential, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/auth/google", { credential });
    localStorage.setItem("studyai_token", data.token);
    return data.user;
  } catch (error) {
    return rejectWithValue(getAuthError(error, "Google login failed"));
  }
});

export const fetchMe = createAsyncThunk("auth/me", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get("/auth/me");
    return data.user;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Session expired");
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState: { user: null, token, loading: false, error: "" },
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      localStorage.removeItem("studyai_token");
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.token = localStorage.getItem("studyai_token");
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(signup.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(signup.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.token = localStorage.getItem("studyai_token");
      })
      .addCase(signup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(googleLogin.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(googleLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.token = localStorage.getItem("studyai_token");
      })
      .addCase(googleLogin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
      });
  }
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;

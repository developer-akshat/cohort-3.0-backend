import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  currentUserRequest,
  getApiErrorMessage,
  loginRequest,
  logoutRequest,
  refreshRequest,
  registerRequest,
} from "../api/authApi.js";

export const login = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      return await loginRequest(credentials);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

export const register = createAsyncThunk(
  "auth/register",
  async (credentials, { rejectWithValue }) => {
    try {
      return await registerRequest(credentials);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

export const initializeSession = createAsyncThunk(
  "auth/initialize",
  async (_, { rejectWithValue }) => {
    try {
      const { accessToken } = await refreshRequest();
      const user = await currentUserRequest(accessToken);
      return { accessToken, user };
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

export const logout = createAsyncThunk("auth/logout", async (_, { rejectWithValue }) => {
  try {
    return await logoutRequest();
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

const initialState = {
  user: null,
  accessToken: null,
  status: "idle",
  initialized: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = "idle";
        state.accessToken = action.payload.accessToken;
        state.user = action.payload.user;
        state.initialized = true;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = "idle";
        state.error = action.payload || "Unable to sign in.";
      })
      .addCase(register.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.status = "idle";
        state.accessToken = action.payload.accessToken;
        state.user = action.payload.user;
        state.initialized = true;
      })
      .addCase(register.rejected, (state, action) => {
        state.status = "idle";
        state.error = action.payload || "Unable to create your account.";
      })
      .addCase(initializeSession.pending, (state) => {
        state.status = "loading";
      })
      .addCase(initializeSession.fulfilled, (state, action) => {
        state.status = "idle";
        state.accessToken = action.payload.accessToken;
        state.user = action.payload.user;
        state.initialized = true;
      })
      .addCase(initializeSession.rejected, (state) => {
        state.status = "idle";
        state.initialized = true;
        state.accessToken = null;
        state.user = null;
      })
      .addCase(logout.fulfilled, (state) => {
        state.status = "idle";
        state.accessToken = null;
        state.user = null;
        state.error = null;
      })
      .addCase(logout.rejected, (state, action) => {
        state.status = "idle";
        state.error = action.payload || "Unable to sign out.";
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;

import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import * as api from '../api';

const loadProfile = () => {
    try {
        return JSON.parse(localStorage.getItem('profile'));
    } catch {
        return null;
    }
};

// Calls the API, stores the profile and returns it. On failure the HTTP status
// and server message are handed to the component so it can show field errors.
const authenticate = (call) => async (userObject, { rejectWithValue }) => {
    try {
        const { data } = await call(userObject);
        localStorage.setItem('profile', JSON.stringify(data));
        return data;
    } catch (error) {
        return rejectWithValue({
            status: error.response?.status ?? null,
            message: error.response?.data?.message ?? error.message,
        });
    }
};

export const signin = createAsyncThunk('auth/signin', authenticate(api.signin));
export const signup = createAsyncThunk('auth/signup', authenticate(api.signup));

const authSlice = createSlice({
    name: 'auth',
    initialState: { user: loadProfile() },
    reducers: {
        loggedOut: (state) => {
            state.user = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(signin.fulfilled, (state, { payload }) => { state.user = payload; })
            .addCase(signup.fulfilled, (state, { payload }) => { state.user = payload; });
    },
});

export const logout = () => (dispatch) => {
    localStorage.removeItem('profile');
    dispatch(authSlice.actions.loggedOut());
};

export default authSlice.reducer;

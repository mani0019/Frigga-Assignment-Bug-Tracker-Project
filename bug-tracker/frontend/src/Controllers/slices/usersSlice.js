import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import * as api from '../api';

export const getDevs = createAsyncThunk('users/getDevs', async () => {
    const { data } = await api.fetchDevs();
    return data;
});

const usersSlice = createSlice({
    name: 'users',
    initialState: [],
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getDevs.fulfilled, (_, { payload }) => payload)
            .addCase(getDevs.rejected, (_, action) => { console.error(action.error.message); });
    },
});

export default usersSlice.reducer;

import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import * as api from '../api';

export const getBugs = createAsyncThunk('bugs/getBugs', async () => {
    const { data } = await api.fetchBugs();
    return data;
});

export const createBug = createAsyncThunk('bugs/createBug', async (bug) => {
    const { data } = await api.createBug(bug);
    return data;
});

export const updateBug = createAsyncThunk('bugs/updateBug', async ({ id, bug }) => {
    const { data } = await api.updateBug(id, bug);
    return data;
});

export const deleteBug = createAsyncThunk('bugs/deleteBug', async (id) => {
    await api.deleteBug(id);
    return id;
});

export const resolveBug = createAsyncThunk('bugs/resolveBug', async (id) => {
    const { data } = await api.resolveBug(id);
    return data;
});

export const devRespond = createAsyncThunk('bugs/devRespond', async ({ id, devResponse }) => {
    const { data } = await api.devRespond(id, { devResponse });
    return data;
});

const replaceBug = (state, { payload }) => state.map((bug) => (bug._id === payload._id ? payload : bug));

const bugsSlice = createSlice({
    name: 'bugs',
    initialState: [],
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getBugs.fulfilled, (_, { payload }) => payload)
            .addCase(createBug.fulfilled, (state, { payload }) => { state.push(payload); })
            .addCase(updateBug.fulfilled, replaceBug)
            .addCase(resolveBug.fulfilled, replaceBug)
            .addCase(devRespond.fulfilled, replaceBug)
            .addCase(deleteBug.fulfilled, (state, { payload }) => state.filter((bug) => bug._id !== payload))
            .addMatcher(
                (action) => action.type.startsWith('bugs/') && action.type.endsWith('/rejected'),
                (_, action) => { console.error(action.error.message); }
            );
    },
});

export default bugsSlice.reducer;

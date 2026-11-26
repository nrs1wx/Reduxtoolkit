import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { workspaceApi } from '../../services/workspaceApi'

export const fetchProjects = createAsyncThunk('projects/fetchList', async (_, { rejectWithValue }) => {
  try { return await workspaceApi.listProjects() } catch (error) { return rejectWithValue(error.message) }
}, { condition: (_, { getState }) => !['loading', 'succeeded'].includes(getState().projects.status) })
export const createProject = createAsyncThunk('projects/create', async (project, { rejectWithValue }) => {
  try { return await workspaceApi.addProject(project) } catch (error) { return rejectWithValue(error.message) }
})
const projectsSlice = createSlice({
  name: 'projects', initialState: { items: [], status: 'idle', error: null },
  reducers: {},
  extraReducers: builder => builder
    .addCase(fetchProjects.pending, state => { state.status = 'loading'; state.error = null })
    .addCase(fetchProjects.fulfilled, (state, action) => { state.items = action.payload; state.status = 'succeeded' })
    .addCase(fetchProjects.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload || action.error.message })
    .addCase(createProject.fulfilled, (state, action) => { state.items.unshift(action.payload) })
    .addCase(createProject.rejected, (state, action) => { state.error = action.payload || action.error.message }),
})
export default projectsSlice.reducer

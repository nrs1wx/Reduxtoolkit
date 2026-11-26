import { createAsyncThunk, createSlice, createSelector } from '@reduxjs/toolkit'
import { workspaceApi } from '../../services/workspaceApi'
import { toDateInputValue } from '../../utils/dates'

export const fetchTasks = createAsyncThunk('tasks/fetchList', async (_, { rejectWithValue }) => {
  try { return await workspaceApi.listTasks() } catch (error) { return rejectWithValue(error.message) }
}, { condition: (_, { getState }) => { const state = getState().tasks; return state.listStatus !== 'loading' && !(state.listStatus === 'succeeded' && Date.now() - state.lastFetched < 60000) } })
export const fetchTaskDetails = createAsyncThunk('tasks/fetchDetails', async (id, { rejectWithValue }) => {
  try { return await workspaceApi.getTask(id) } catch (error) { return rejectWithValue(error.message) }
})
export const saveTask = createAsyncThunk('tasks/save', async (task, { rejectWithValue }) => {
  try { return await workspaceApi.saveTask(task) } catch (error) { return rejectWithValue(error.message) }
})
export const removeTask = createAsyncThunk('tasks/remove', async (id, { rejectWithValue }) => {
  try { return await workspaceApi.deleteTask(id) } catch (error) { return rejectWithValue(error.message) }
})

const initialState = { items: [], selected: null, listStatus: 'idle', detailStatus: 'idle', mutationStatus: 'idle', error: null, detailError: null, lastFetched: null }
const tasksSlice = createSlice({
  name: 'tasks', initialState,
  reducers: { clearTaskError(state) { state.error = null; state.detailError = null } },
  extraReducers: builder => {
    builder
      .addCase(fetchTasks.pending, state => { state.listStatus = 'loading'; state.error = null })
      .addCase(fetchTasks.fulfilled, (state, action) => { state.listStatus = 'succeeded'; state.items = action.payload; state.lastFetched = Date.now() })
      .addCase(fetchTasks.rejected, (state, action) => { state.listStatus = 'failed'; state.error = action.payload || action.error.message })
      .addCase(fetchTaskDetails.pending, (state, action) => { state.detailStatus = 'loading'; state.detailError = null; state.detailRequestId = action.meta.requestId })
      .addCase(fetchTaskDetails.fulfilled, (state, action) => { if (state.detailRequestId !== action.meta.requestId) return; state.detailStatus = 'succeeded'; state.selected = action.payload })
      .addCase(fetchTaskDetails.rejected, (state, action) => { if (state.detailRequestId !== action.meta.requestId) return; state.detailStatus = 'failed'; state.detailError = action.payload || action.error.message })
      .addCase(saveTask.pending, state => { state.mutationStatus = 'saving'; state.error = null })
      .addCase(saveTask.fulfilled, (state, action) => { state.mutationStatus = 'idle'; const index = state.items.findIndex(item => item.id === action.payload.id); if (index < 0) state.items.unshift(action.payload); else state.items[index] = action.payload; state.selected = action.payload; state.lastFetched = Date.now() })
      .addCase(saveTask.rejected, (state, action) => { state.mutationStatus = 'idle'; state.error = action.payload || action.error.message })
      .addCase(removeTask.fulfilled, (state, action) => { state.items = state.items.filter(item => item.id !== action.payload); if (state.selected?.id === action.payload) state.selected = null; state.lastFetched = Date.now() })
      .addCase(removeTask.rejected, (state, action) => { state.error = action.payload || action.error.message })
  },
})
export const { clearTaskError } = tasksSlice.actions
export default tasksSlice.reducer

export const selectAllTasks = state => state.tasks.items
export const selectTaskById = (state, id) => state.tasks.items.find(task => task.id === id) || null
export const selectOpenTasks = createSelector([selectAllTasks], tasks => tasks.filter(task => !task.completed))
export const selectTaskCounts = createSelector([selectAllTasks], tasks => ({ total: tasks.length, done: tasks.filter(task => task.completed).length, open: tasks.filter(task => !task.completed).length }))
export const selectVisibleTasks = createSelector(
  [selectAllTasks, state => state.taskView.filters, state => state.taskView.search],
  (tasks, filters, search) => {
    const query = search.trim().toLowerCase()
    return tasks.filter(task => {
      const matchesSearch = !query || task.title.toLowerCase().includes(query) || (task.notes || '').toLowerCase().includes(query)
      const matchesStatus = filters.status === 'all' || (filters.status === 'open' ? !task.completed : task.completed)
      const matchesProject = filters.projectId === 'all' || task.projectId === filters.projectId
      const matchesPriority = filters.priority === 'all' || task.priority === filters.priority
      const currentDate = toDateInputValue()
      const matchesDate = filters.date === 'all' || (filters.date === 'today' ? task.dueDate === currentDate : task.dueDate < currentDate)
      return matchesSearch && matchesStatus && matchesProject && matchesPriority && matchesDate
    }).sort((a, b) => filters.sort === 'date'
      ? (a.dueDate || '').localeCompare(b.dueDate || '') || b.createdAt - a.createdAt
      : ({ high: 0, medium: 1, low: 2 }[a.priority] - ({ high: 0, medium: 1, low: 2 }[b.priority]) || (a.dueDate || '').localeCompare(b.dueDate || '') || b.createdAt - a.createdAt))
  },
)

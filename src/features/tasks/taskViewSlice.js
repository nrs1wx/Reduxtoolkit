import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  filters: { status: 'all', projectId: 'all', priority: 'all', date: 'all', sort: 'priority' },
  search: '', page: 1, pageSize: 8,
}
const taskViewSlice = createSlice({
  name: 'taskView', initialState,
  reducers: {
    setSearch(state, action) { state.search = action.payload; state.page = 1 },
    setFilter(state, action) { state.filters[action.payload.key] = action.payload.value; state.page = 1 },
    setPage(state, action) { state.page = Math.max(1, action.payload) },
    clearFilters(state) { state.filters = initialState.filters; state.search = ''; state.page = 1 },
    hydrateView(state, action) { Object.assign(state, action.payload) },
  },
})
export const { setSearch, setFilter, setPage, clearFilters, hydrateView } = taskViewSlice.actions
export default taskViewSlice.reducer

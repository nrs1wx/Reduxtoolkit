import { createSlice } from '@reduxjs/toolkit'

const workspaceSlice = createSlice({
  name: 'workspace',
  initialState: { sidebarOpen: true, installPrompt: null, online: typeof navigator === 'undefined' ? true : navigator.onLine, toast: null },
  reducers: {
    toggleSidebar(state) { state.sidebarOpen = !state.sidebarOpen },
    setOnline(state, action) { state.online = action.payload },
    setInstallPrompt(state, action) { state.installPrompt = action.payload },
    setToast(state, action) { state.toast = action.payload },
    clearToast(state) { state.toast = null },
  },
})
export const { toggleSidebar, setOnline, setInstallPrompt, setToast, clearToast } = workspaceSlice.actions
export default workspaceSlice.reducer

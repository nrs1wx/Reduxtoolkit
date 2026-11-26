import { configureStore } from '@reduxjs/toolkit'
import tasksReducer from '../features/tasks/tasksSlice'
import taskViewReducer from '../features/tasks/taskViewSlice'
import projectsReducer from '../features/projects/projectsSlice'
import workspaceReducer from '../features/workspace/workspaceSlice'

export const store = configureStore({
  reducer: { tasks: tasksReducer, taskView: taskViewReducer, projects: projectsReducer, workspace: workspaceReducer },
})

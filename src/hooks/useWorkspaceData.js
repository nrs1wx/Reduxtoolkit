import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchTasks } from '../features/tasks/tasksSlice'
import { fetchProjects } from '../features/projects/projectsSlice'

export function useWorkspaceData() {
  const dispatch = useDispatch()
  const taskStatus = useSelector(state => state.tasks.listStatus)
  const taskFetched = useSelector(state => state.tasks.lastFetched)
  const projectStatus = useSelector(state => state.projects.status)
  useEffect(() => {
    if (taskStatus === 'idle' || (taskStatus === 'succeeded' && Date.now() - taskFetched > 60000)) dispatch(fetchTasks())
    if (projectStatus === 'idle') dispatch(fetchProjects())
  }, [dispatch, taskStatus, taskFetched, projectStatus])
}

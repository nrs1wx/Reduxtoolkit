import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { X } from 'lucide-react'
import { saveTask } from '../features/tasks/tasksSlice'
import { setToast } from '../features/workspace/workspaceSlice'
import { toDateInputValue } from '../utils/dates'

const today = toDateInputValue()
export default function TaskDialog({ task, onClose }) {
  const dispatch = useDispatch()
  const projects = useSelector(state => state.projects.items)
  const saving = useSelector(state => state.tasks.mutationStatus === 'saving')
  const error = useSelector(state => state.tasks.error)
  const [form, setForm] = useState({ title: task?.title || '', projectId: task?.projectId || projects[0]?.id || '', dueDate: task?.dueDate || today, priority: task?.priority || 'medium', notes: task?.notes || '', completed: task?.completed || false })
  useEffect(() => { if (!form.projectId && projects[0]) setForm(current => ({ ...current, projectId: projects[0].id })) }, [projects, form.projectId])
  const change = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }))
  const submit = async event => {
    event.preventDefault()
    if (!form.title.trim()) return
    const result = await dispatch(saveTask({ ...task, ...form, title: form.title.trim() }))
    if (saveTask.fulfilled.match(result)) { dispatch(setToast({ type: 'success', text: task ? 'Task updated' : 'Task added to your list' })); onClose() }
  }
  return <div className="overlay" onMouseDown={event => event.target === event.currentTarget && onClose()}><form className="dialog" onSubmit={submit}>
    <header className="dialog-head"><div><span className="eyebrow">{task ? 'MAKE AN EDIT' : 'A NEW BEGINNING'}</span><h2>{task ? 'Edit task' : 'Create a task'}</h2></div><button className="icon-button" type="button" aria-label="Close" onClick={onClose}><X size={18}/></button></header>
    <label className="field-label">What needs to get done?<input autoFocus name="title" value={form.title} onChange={change} placeholder="e.g. Sketch out the new landing page" required maxLength={120}/></label>
    <div className="form-row"><label className="field-label">Project<select name="projectId" value={form.projectId} onChange={change}>{projects.map(project => <option key={project.id} value={project.id}>{project.name}</option>)}</select></label><label className="field-label">Due date<input name="dueDate" type="date" value={form.dueDate} onChange={change}/></label></div>
    <div className="form-row"><label className="field-label">Priority<select name="priority" value={form.priority} onChange={change}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label><label className="field-label">Notes<input name="notes" value={form.notes} onChange={change} placeholder="Add a little context" maxLength={300}/></label></div>
    {error && <p className="inline-error">{error}</p>}<footer className="dialog-actions"><button className="button button-quiet" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={saving || !form.title.trim()}>{saving ? 'Saving…' : task ? 'Save changes' : 'Add task'}</button></footer>
  </form></div>
}

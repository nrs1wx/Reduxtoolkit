import { toDateInputValue } from '../utils/dates'

const TASKS_KEY = 'daymark.tasks.v1'
const PROJECTS_KEY = 'daymark.projects.v1'

const starterProjects = [
  { id: 'p-product', name: 'Product launch', color: '#6658e8', icon: '◈', description: 'Bring the next release to life' },
  { id: 'p-personal', name: 'Personal', color: '#f2a65a', icon: '✳', description: 'The things that matter outside work' },
  { id: 'p-growth', name: 'Growth & learning', color: '#45a995', icon: '↗', description: 'Invest in the next version of you' },
]
const today = new Date()
const date = (offset = 0) => { const value = new Date(today); value.setDate(value.getDate() + offset); return toDateInputValue(value) }
const starterTasks = [
  { id: 't-1', title: 'Review launch page with the team', projectId: 'p-product', dueDate: date(), priority: 'high', completed: false, notes: 'Check the mobile layout and final copy.', createdAt: Date.now() - 900000 },
  { id: 't-2', title: 'Send the updated project brief', projectId: 'p-product', dueDate: date(), priority: 'medium', completed: false, notes: '', createdAt: Date.now() - 700000 },
  { id: 't-3', title: 'Book a table for Saturday', projectId: 'p-personal', dueDate: date(), priority: 'low', completed: false, notes: '', createdAt: Date.now() - 500000 },
  { id: 't-4', title: 'Read the first chapter', projectId: 'p-growth', dueDate: date(1), priority: 'low', completed: false, notes: 'Twenty pages is enough.', createdAt: Date.now() - 400000 },
  { id: 't-5', title: 'Outline the onboarding flow', projectId: 'p-product', dueDate: date(-1), priority: 'medium', completed: true, notes: '', createdAt: Date.now() - 300000 },
  { id: 't-6', title: 'Take a proper lunch break', projectId: 'p-personal', dueDate: date(), priority: 'low', completed: true, notes: '', createdAt: Date.now() - 200000 },
]
const delay = (ms = 220) => new Promise(resolve => setTimeout(resolve, ms))
function read(key, fallback) {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback }
  catch { return fallback }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)) }
  catch { throw new Error('Your browser could not save this change. Check available storage and try again.') }
}

export const workspaceApi = {
  async listTasks() { await delay(); const saved = read(TASKS_KEY, null); if (!saved) write(TASKS_KEY, starterTasks); return read(TASKS_KEY, starterTasks) },
  async getTask(id) { await delay(120); const task = (await this.listTasks()).find(item => item.id === id); if (!task) throw new Error('This task may have been removed. Refresh your list to see the latest changes.'); return task },
  async saveTask(task) {
    await delay(180)
    const tasks = await this.listTasks()
    const next = task.id ? tasks.map(item => item.id === task.id ? { ...item, ...task } : item) : [{ ...task, id: `t-${crypto.randomUUID()}`, createdAt: Date.now() }, ...tasks]
    write(TASKS_KEY, next)
    return next.find(item => item.id === (task.id || next[0].id))
  },
  async deleteTask(id) { await delay(150); const next = (await this.listTasks()).filter(item => item.id !== id); write(TASKS_KEY, next); return id },
  async listProjects() { await delay(160); const saved = read(PROJECTS_KEY, null); if (!saved) write(PROJECTS_KEY, starterProjects); return read(PROJECTS_KEY, starterProjects) },
  async addProject(project) { const projects = await this.listProjects(); const next = [{ ...project, id: `p-${crypto.randomUUID()}` }, ...projects]; write(PROJECTS_KEY, next); return next[0] },
}


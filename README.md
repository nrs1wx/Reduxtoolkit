# Daymark

A responsive personal task workspace built with React, Redux Toolkit, and Vite. It includes task and project CRUD, protected routes, URL-backed search and filters, pagination, local persistence, and a small offline-capable PWA shell.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with `npm run build`, then preview it with `npm run preview`. The service worker requires a secure context (HTTPS or `localhost`) and is registered by the app at runtime.

## Redux architecture

The store is configured in `src/app/store.js` with `configureStore` and mounted with React Redux's `Provider` in `src/main.jsx`.

### Feature slices

- **`tasks`** (`src/features/tasks/tasksSlice.js`) owns the canonical task list, the selected task, request states, and errors. The async thunks `fetchTasks`, `fetchTaskDetails`, `saveTask`, and `removeTask` call the task service. `extraReducers` handle pending, fulfilled, and rejected states. A request ID check prevents an older detail response from replacing a newer selection, and an in-flight/freshness condition avoids duplicate list requests.
- **`taskView`** (`src/features/tasks/taskViewSlice.js`) owns search, filters, sort choice, and pagination. This avoids copying task records into UI state. Search is debounced in the task page, and the view state is serialized into query parameters so filters and page can be shared or refreshed.
- **`projects`** (`src/features/projects/projectsSlice.js`) owns project records and project-list request state. `fetchProjects` and `createProject` are async thunks.
- **`workspace`** (`src/features/workspace/workspaceSlice.js`) owns cross-screen presentation state: sidebar visibility, connection status, install prompt, and transient notifications.

### Selectors

`selectAllTasks` and `selectTaskById` are reusable base selectors. `selectOpenTasks`, `selectTaskCounts`, and `selectVisibleTasks` use `createSelector` to memoize derived views, including filtered and sorted task results.

### Services, hooks, and auth

`src/services/workspaceApi.js` isolates asynchronous persistence behind an API-shaped service. For this standalone homework, records are stored in browser `localStorage`, so the sample app can run without a backend. `src/hooks/useWorkspaceData.js` loads the shared lists once and revalidates stale task data. Authentication is kept in `AuthContext`; `ProtectedRoute` guards the workspace. The sign-in screen is a local demo identity flow, not production authentication.

## Features

- Create, edit, complete, and delete tasks; create projects.
- Search task titles and notes, filter by status, project, priority, and due date, sort by priority or due date, and paginate results.
- Query parameters preserve the task view across reloads and can be shared.
- Empty, loading, and retry states; errors are shown near the affected content.
- Local data remains available offline. The service worker caches the app shell and same-origin resources; an offline banner explains the local-only behavior.
- Responsive layout, install prompt, task detail routes, and keyboard shortcuts (`⌘/Ctrl + K` for search, `N` for a new task).

## Deployment

This is a static Vite app. Deploy the repository to GitHub and import it into Vercel or Netlify with the build command `npm run build` and output directory `dist`. Configure SPA fallback/rewrite to `index.html` so routes such as `/task/:id` resolve when opened directly. Use the HTTPS deployment URL for PWA installation and offline support. Add that URL and the GitHub repository URL to the assignment submission.

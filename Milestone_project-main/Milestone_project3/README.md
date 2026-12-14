# Task Management System API

## Open the task manager website

Start the server with `npm run dev`, then visit `http://localhost:5000/app/` in your browser. The page lets you create, search, filter, sort, update, complete, and delete tasks through the API. The API health message remains at `http://localhost:5000/`.

A REST API for creating and managing tasks. It uses Node.js, Express, Mongoose and MongoDB. This is a backend-only project; authentication and a frontend are outside the milestone's core requirements.

## Features

- Create, list, view, update and delete tasks
- Filter by status and priority
- Search titles without case sensitivity
- Sort by latest, oldest or due date
- See total, pending, in-progress and completed counts
- Validate request fields and return useful HTTP errors

## Requirements

- Node.js 18 or newer
- A MongoDB Atlas database or a local MongoDB server
- Postman for API requests

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`.
3. Replace `MONGODB_URI` in `.env` with your MongoDB connection string. Keep the username and password private.
4. Start development mode with `npm run dev` (or `npm start` for normal mode).
5. Open `http://localhost:5000/` to confirm the server is running.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `PORT` | Server port; defaults to `5000` |
| `MONGODB_URI` | MongoDB connection string; required |
| `CLIENT_ORIGIN` | Allowed browser origin; defaults to `*` for this API-only milestone |

## Task fields

- `title` (required string)
- `description` (optional string)
- `status`: `Pending`, `In Progress` or `Completed` (defaults to `Pending`)
- `priority`: `Low`, `Medium` or `High` (defaults to `Medium`)
- `dueDate` (optional date)
- `createdAt` and `updatedAt` (managed automatically)

## API endpoints

| Method | URL | Purpose |
| --- | --- | --- |
| GET | `/` | Check server status |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | List tasks |
| GET | `/api/tasks/:id` | Get one task |
| PATCH | `/api/tasks/:id` | Update supplied task fields |
| DELETE | `/api/tasks/:id` | Delete one task |
| GET | `/api/tasks/stats` | Get task counts |

List query parameters can be combined: `status=Pending`, `priority=High`, `search=assignment`, and `sort=latest`, `sort=oldest` or `sort=dueDate`.

### Example create request

`POST /api/tasks`

```json
{
  "title": "Complete Node.js assignment",
  "description": "Build a REST API using Express",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2026-12-20"
}
```

## Postman checklist

Set `baseUrl` to `http://localhost:5000` and try each endpoint. For POST and PATCH requests, select **Body → raw → JSON**. Check successful create (201), invalid input (400), unknown task ID (404), filters, search, sorting, stats and delete. Export the collection and capture screenshots of successful CRUD requests and error responses for submission.

## Postman evidence

The screenshots below show successful local requests and validation feedback. They are saved in the `screenshots/` folder.

- [Health check](screenshots/health-check.png)
- [Create task](screenshots/create-task.png)
- [List tasks](screenshots/list-tasks.png)
- [Update task](screenshots/update-task.png)
- [Get task by ID](screenshots/get-task-by-id.png)
- [Delete task](screenshots/delete-task.png)
- [Task summary](screenshots/task-summary.png)
- [Filter by status](screenshots/filter-by-status.png)
- [Filter by priority](screenshots/filter-by-priority.png)
- [Search tasks](screenshots/search-tasks.png)
- [Sort tasks](screenshots/sort-tasks.png)
- [Validation error](screenshots/validation-error.png)

## Deployment checklist

1. Create a public GitHub repository and commit the source in small, meaningful steps.
2. Create a MongoDB Atlas database and allow the deployment host to connect. Avoid putting database credentials in source control.
3. Deploy the repository to Render, Railway or a comparable Node.js host.
4. Set `MONGODB_URI` and (if needed) `PORT` in the host's environment settings. Do not upload `.env`.
5. Put the deployed API URL in this README and verify the endpoints in Postman.

## AI usage note

AI assistance was used to scaffold the initial project structure and explain implementation choices. Review and understand every file, make changes you can explain, and update this note to accurately describe any further AI assistance before submission.

## Suggested learning walkthrough

Start with `server.js`, then follow the `/api/tasks` route into `routes/taskRoutes.js`, the request logic in `controllers/taskController.js`, and the schema in `models/taskModel.js`. The database connection lives in `config/db.js`; shared error responses are in `middleware/errorMiddleware.js`.

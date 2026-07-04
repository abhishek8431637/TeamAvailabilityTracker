# Team Availability Tracker

A simple full-stack internship project that displays team members and lets users toggle their availability. The frontend updates immediately, and the backend saves each boolean value in `data/users.json`.

## Features

- Team availability dashboard
- Available and busy status badges
- Toggle button for each team member
- Search by name, role, or department
- Filter by all, available, or busy
- Backend API that reads and updates stored user data
- No external packages required

## Tech Stack

- HTML
- CSS
- JavaScript
- Node.js built-in HTTP server
- JSON file used as a simple database

## Run Locally

```bash
npm start
```

If PowerShell blocks `npm`, run this instead:

```bash
node server.js
```

If port `3000` is already busy on Windows PowerShell, run:

```powershell
$env:PORT=3001; node server.js
```

Then open:

```text
http://localhost:3000
```

If you used port `3001`, open:

```text
http://localhost:3001
```

## API Endpoints

```text
GET /api/users
```

Returns all team members.

```text
PATCH /api/users/:id
```

Updates a user's availability.

Example body:

```json
{
  "available": true
}
```

## Project Structure

```text
TeamAvailabilityTracker/
  data/
    users.json
  public/
    app.js
    index.html
    styles.css
  server.js
  package.json
  README.md
```

## GitHub Upload Commands

Run these commands inside the project folder:

```bash
git init
git add .
git commit -m "Initial team availability tracker project"
git branch -M main
git remote add origin https://github.com/abhishek8431637/TeamAvailabilityTracker.git
git push -u origin main
```

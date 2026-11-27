# FUTURE_FS_02 — Client Lead Management System (Mini CRM)

Future Interns — Full Stack Web Development Internship, Task 2 (2026)

A simple yet functional CRM for a business owner or admin to store leads from website contact forms, track their status, add follow-up notes, and convert them into clients.

## Who I am

**Prince Kushwaha**
- B.Tech — Electronics and Communication Engineering
- Oriental Institute of Science & Technology (OIST), Bhopal
- Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV)
- Expected graduation: 2029
- Email: princekushwah140@gmail.com
- Focus: backend development and AI automation — building REST APIs with Java and Spring Boot, connecting applications through APIs, and developing AI-powered workflows using n8n.

## What this does

When someone fills a contact form on a website, a business needs a way to store that lead, track its status, follow up, and convert it into a client. This system does exactly that:

- View leads coming from website contact forms
- Update lead status (new → contacted → converted)
- Add follow-up notes for each lead
- Manage leads from a secure admin panel

## Features

- **Lead listing** — name, email, phone, company, source, status, created and updated dates
- **Add / edit / delete leads** — full CRUD
- **Status updates** — one-tap moves: New → Contacted → Converted, plus a board view grouped by status
- **Notes and follow-ups** — a notes timeline for each lead, and follow-ups with due dates. Overdue follow-ups are highlighted in red, due-today ones in yellow
- **Secure admin access** — on first open you set your own admin password (no default password is shown anywhere). The password is required to open the CRM, and it can be changed from inside the app. Forgot-password reset clears the password and the leads saved in that browser
- **Search & filter** — search by name, email or company; filter by status and by source
- **Timestamp tracking** — every lead shows when it was created and last updated; every note is timestamped
- **Simple analytics** — total leads, new / contacted / converted counts, and conversion rate on the dashboard
- **CSV export** — export the filtered lead list as a CSV file
- **Sample leads** — a button loads 3 sample leads so the dashboard can be tried out; they can be deleted at any time

## Tech stack

- **Frontend:** HTML / CSS / JavaScript (single-page dashboard, no build step)
- **Backend (example):** Node.js + Express.js — REST APIs in `server.js`
- **Storage:** localStorage in the static demo; in-memory storage in the `server.js` example, with comments explaining how to swap in MongoDB or MySQL
- **Tools:** VS Code, Git, GitHub

## Project structure

```
FUTURE_FS_02/
├── index.html      # Complete working CRM dashboard (open it in a browser)
├── server.js       # Node.js / Express backend with REST APIs for leads
├── package.json    # Backend dependencies and scripts
└── README.md       # This file
```

## Setup — option 1: static demo (no server needed)

This is the fastest way to try the CRM:

1. Clone this repository:
   ```bash
   git clone https://github.com/princekushwah140-coder/FUTURE_FS_02.git
   cd FUTURE_FS_02
   ```
2. Open `index.html` in a browser (double-click it, or serve it):
   ```bash
   python3 -m http.server 8000
   # then open http://localhost:8000
   ```
3. On first open, create your admin password. There is no default password.
4. Click **+ Add lead** to add your first lead, or **Load sample leads** to try it with sample data.

Leads are saved in the browser (localStorage), so they stay after you close the tab. Each browser has its own copy of the data.

## Setup — option 2: Node.js backend

1. Install Node.js (version 18 or newer) from https://nodejs.org/
2. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/princekushwah140-coder/FUTURE_FS_02.git
   cd FUTURE_FS_02
   npm install
   ```
3. Start the server:
   ```bash
   node server.js
   # or: npm start
   ```
4. Open http://localhost:3000 — the dashboard is served from the same folder, and the API is under `/api/leads`.

The server stores leads in memory, so data resets when the server restarts. That is intentional for this example. See the comments at the top of `server.js` for how to swap in MongoDB or MySQL — the route handlers and response shapes stay the same, only the storage helpers change.

## API reference

Base URL: `http://localhost:3000/api`

| Method | Route | What it does |
| --- | --- | --- |
| GET | `/leads` | List leads — supports `?search=`, `?status=`, `?source=` |
| GET | `/leads/:id` | One lead, with notes and follow-ups |
| POST | `/leads` | Create a lead — `{ name, email, phone?, company?, source?, status? }` |
| PUT | `/leads/:id` | Update a lead |
| PATCH | `/leads/:id/status` | Update only the status — `{ status: "new" \| "contacted" \| "converted" }` |
| DELETE | `/leads/:id` | Delete a lead |
| POST | `/leads/:id/notes` | Add a note — `{ text }` |
| POST | `/leads/:id/followups` | Add a follow-up — `{ text, due }` |
| PATCH | `/leads/:id/followups/:index` | Mark a follow-up done — `{ done: true }` |
| GET | `/stats` | Totals and conversion rate |
| GET | `/health` | Health check |

Example — create a lead:

```bash
curl -X POST http://localhost:3000/api/leads \
  -H "Content-Type: application/json" \
  -d '{"name":"Aarav Sharma","email":"aarav@sharmabakery.in","company":"Sharma Bakery","source":"Website","status":"new"}'
```

## How I use it as a business owner

- How quickly can I see new leads? They appear at the top of the list and in the New column of the board, with the dashboard count.
- Can I track follow-ups easily? Each lead has a follow-up list with due dates, and overdue ones stand out.
- Can I see which leads converted? The Converted count and conversion rate on the dashboard, plus the Converted column on the board.

## Internship

- Organisation: Future Interns
- Domain: Full Stack Web Development
- Task: Task 2 — Client Lead Management System (Mini CRM)
- Track code: FS
- Repository name format: FUTURE_FS_02

Related task: Task 1 — Personal Professional Portfolio Website — is in the repository `FUTURE_FS_01`.

## Contact

- Email: princekushwah140@gmail.com

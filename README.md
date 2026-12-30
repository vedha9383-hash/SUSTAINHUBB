# SustainHub – updated deployment-ready project

A Flask + SQLite web application for sharing, exchanging, selling, and donating unused items, including direct donation requests to approved NGOs.

## What was updated

- Replaced the emoji-only plant on the home page with a custom SustainHub illustration showing books, clothing, electronics, toys, bags, household goods, and a recycling box; no large plant is used.
- Updated the Share an Item page message to: **“What you no longer need can become someone else’s new beginning.”**
- Added the supporting line: **“A small act of sharing can make a big difference.”**
- Kept the existing role-based User, NGO, and Admin flows and the direct-to-NGO donation workflow.
- Added Gunicorn and a `Procfile` for production hosting.
- Made the app initialize/migrate its SQLite schema when imported by a production WSGI server (the earlier script-only initialization can cause deployment failures).
- Added configurable persistent database and upload paths using environment variables.
- Added a Render deployment blueprint (`render.yaml`) with a persistent disk.

## Run locally on Windows

1. Extract the ZIP.
2. Open the folder where you extracted this ZIP in VS Code (it contains `app.py` and `requirements.txt`).
3. Open Terminal in that folder and run:

```powershell
py -m venv venv
.\venv\Scripts\Activate.ps1
py -m pip install -r requirements.txt
py app.py
```

4. Open `http://127.0.0.1:5000`.

If PowerShell blocks activation, run this once in the current terminal and activate again:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
```

## Admin account

The ZIP includes the project's SQLite database. If it already contains an admin account, use that account. Otherwise create an admin once:

```powershell
py app.py --create-admin
```

Then start the app with `py app.py`.

## Deploy on Render

1. Upload the extracted project folder to a GitHub repository.
2. In Render, choose **New → Blueprint** and connect that repository. Render reads `render.yaml`.
3. Wait for the build and deployment to finish.
4. Open the generated public URL and test registration, login, browsing, and item sharing.

The blueprint configures a persistent disk at `/var/data`, stores the SQLite database there, and stores NGO certificate uploads there. On first boot, the app copies the included `sustainhub.db` to the persistent disk if the disk database does not exist.

**Important:** SQLite data and uploaded certificates need persistent storage. If deploying to another platform, configure:
- `SUSTAINHUB_SECRET_KEY` to a long random secret value.
- `SUSTAINHUB_DATABASE` to a writable persistent file path.
- `SUSTAINHUB_UPLOAD_DIR` to a writable persistent directory.
- A start command of `gunicorn app:app --bind 0.0.0.0:$PORT --workers 2 --timeout 120`.

Do not use an ephemeral filesystem for the database or uploads; they can disappear when the hosting service restarts or redeploys. Keep a backup of the original database before replacing the deployed copy.

## Main pages

- Home: `/`
- Browse items: `/browse`
- User registration: `/register`
- User login: `/login?role=user`
- NGO registration: `/ngo/register`
- NGO login: `/login?role=ngo`
- Admin login: `/login?role=admin`
- Share an item: `/share-item` (user login required)
- User dashboard: `/dashboard`
- NGO dashboard: `/ngo/dashboard`
- Admin dashboard: `/admin`

## Direct NGO donation test

1. Log in as Admin and approve an NGO application.
2. Log in as a User and open **Share an item**.
3. Choose **Donate directly to an NGO**, select an approved NGO, and publish the item.
4. Log in to the approved NGO account. The donation request appears in its dashboard.
5. The NGO can accept or reject the request. The donor can see the updated status in their dashboard.

## About deployment errors

The code has been updated to address common Flask deployment causes: missing production server configuration, missing database initialization under Gunicorn, and non-persistent SQLite/upload paths. A hosting provider's logs are still needed to diagnose any remaining provider-specific HTTP 500 error. Do not share passwords, secret keys, or private user data when sharing logs.

## Project files

- `app.py` – Flask routes, authentication, database setup, and business logic.
- `templates/` – HTML pages.
- `static/style.css` – responsive styling.
- `static/sustainhub-community.png` – new home-page illustration.
- `sustainhub.db` – existing project database, migrated automatically on startup.
- `Procfile` and `render.yaml` – deployment configuration.


## Chatbot (FAQ + optional AI)

The SustainHub Assistant is available on every page. It answers common platform questions locally using FAQs. For other SustainHub questions, it can use the OpenAI API if `OPENAI_API_KEY` is configured. Without that key, the FAQ chatbot still works and displays a safe fallback. The chatbot cannot perform account or donation actions.

Optional environment variables:
- `OPENAI_API_KEY` – secret API key for AI fallback.
- `OPENAI_MODEL` – optional model name (default `gpt-4o-mini`).

## Temporary demo accounts

Demo accounts are created and shown on the matching login page only when `SUSTAINHUB_DEMO_MODE=true`. This is OFF in the included Render blueprint because public demo admin credentials let visitors access admin functions. Enable it only for a private class/demo deployment, and turn it OFF before public use.

When enabled, defaults are:

| Login page | Email | Password |
|---|---|---|
| Admin | `admin.demo@sustainhub.test` | `AdminDemo@123` |
| User | `user.demo@sustainhub.test` | `UserDemo@123` |
| NGO | `ngo.demo@sustainhub.test` | `NgoDemo@123` |

You can override each value with `SUSTAINHUB_DEMO_ADMIN_EMAIL`, `SUSTAINHUB_DEMO_ADMIN_PASSWORD`, `SUSTAINHUB_DEMO_USER_EMAIL`, `SUSTAINHUB_DEMO_USER_PASSWORD`, `SUSTAINHUB_DEMO_NGO_EMAIL`, and `SUSTAINHUB_DEMO_NGO_PASSWORD`. Existing accounts are not overwritten. The demo NGO is automatically marked Approved.

## Admin email notifications (optional SMTP)

A new NGO registration triggers an admin notification if SMTP is configured. Email is optional: missing or incorrect SMTP settings are logged, but registration still succeeds and does not cause an HTTP 500.

Configure these environment variables in Render (use your email provider's current SMTP settings):
- `SMTP_HOST`
- `SMTP_PORT` (usually `587` for STARTTLS, or `465` for SSL)
- `SMTP_USERNAME`
- `SMTP_PASSWORD` (store as a secret)
- `SMTP_FROM_EMAIL` (optional; defaults to SMTP username)
- `ADMIN_NOTIFICATION_EMAIL`
- `SMTP_USE_TLS` (`true` for STARTTLS; default true)
- `SMTP_USE_SSL` (`true` only when using SSL; default false)

Do not put SMTP passwords, OpenAI keys, or the Flask secret in source files or GitHub.

## Health check

Open `/health` after deployment. A healthy app returns `{"status":"ok","database":"ok"}`. The app initializes its database when Gunicorn imports it and uses the configured persistent disk path.

## Render deployment checklist

1. Push the updated project folder to the GitHub repository connected to Render.
2. Confirm the Render service is using the included `render.yaml` blueprint and the persistent disk is mounted at `/var/data`.
3. In Render Environment, set a unique `SUSTAINHUB_SECRET_KEY`; add SMTP settings if admin email notifications are needed; add `OPENAI_API_KEY` only if AI fallback is wanted.
4. Keep `SUSTAINHUB_DEMO_MODE=false` for a public website.
5. Deploy and open `/health`, then test User/NGO/Admin login and the NGO registration flow.
6. If HTTP 500 remains, use Render → your service → Logs → Runtime Logs. The app now logs database, SMTP and AI errors; SMTP/AI failures are intentionally prevented from breaking normal page requests.

The source project database contains an existing admin email `vedha9383@gmail.com`, but the stored password is a one-way hash and cannot be recovered. Use the existing password or create/reset an admin through a controlled administrative process; do not assume the demo credentials are enabled on the public deployment.


## Chatbot (free college-project version)
The SustainHub Assistant uses built-in rule-based FAQ responses. It does not require an OpenAI API key, paid subscription, or AI environment variable. It answers common questions about registration, login, item sharing, donations, requests, NGO approval, and User/NGO/Admin dashboards. If a question is not recognised, it suggests supported topics.

Run locally:
```bash
py -m pip install -r requirements.txt
py app.py
```
Then open `http://127.0.0.1:5000/`. For Render, commit/push or upload this updated project and redeploy the service.

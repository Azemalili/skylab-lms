# SkyLab LMS

The React frontend lives in `lms-frontend`, the Express API in `lms-backend`, and the MySQL schema in `database`.

## Shared development database (Filess)

Install Node.js 22.13+ and Google Chrome. In PowerShell, Command Prompt or macOS Terminal, run this from the repository root:

```bash
npm run dev
```

The first run installs missing dependencies and prompts for the private MySQL URI. Get it directly from the project owner. Paste it at the hidden prompt and press Enter. The script checks the schema over TLS before saving the URI in the ignored file `lms-backend/.env.filess`. Future runs reuse it. Stop any existing local servers first. Chrome opens http://localhost:3000 once the API and frontend respond. Sign in with your test account. Press Ctrl+C to stop.

The shared database is already initialized. Do not run migrations, fixtures or workflow tests against it. Use synthetic data only. Never commit or post the URI.

Free capacity is 10 MB and five simultaneous connections total. Each backend uses one connection at a time. Close unused SQL clients. Stop the shared API and use `npm start --prefix lms-backend` to switch back to local MySQL.

## Optional local MySQL setup

Use Node.js 22.13 or newer, npm and MySQL 8. Use a fresh local MySQL instance. Import `database/lms_schema.sql` to create the lms database. Review the numbered migrations in `lms-backend/database` in order and apply any missing changes. The schema does not include user accounts.

From the repository root, run:

```sh
cp lms-backend/.env.example lms-backend/.env
cp lms-frontend/.env.example lms-frontend/.env
npm ci --prefix lms-backend
npm ci --prefix lms-frontend
```

Set your local database credentials in `lms-backend/.env`. MAMP commonly uses port 8889. Configure mail credentials there for email delivery. Keep local secrets out of Git.

Run `npm start --prefix lms-backend` and `npm run dev --prefix lms-frontend` in separate terminals. Open http://localhost:3000 and check the API at http://localhost:5050/health.

## Contributing

Branch from main, make focused commits and open a pull request. Run frontend tests with `npm test --prefix lms-frontend`. Use a disposable database for backend workflow tests because they write records.

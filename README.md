# SkyLab LMS

The React frontend lives in `lms-frontend`, the Express API in `lms-backend`, and the MySQL schema in `database`.

## Local development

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

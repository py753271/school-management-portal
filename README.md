# School Management Portal

An independent, mobile-first school management project by Pradeep Yadav. It is designed for Classes 1–12, with principal, teacher and student portals.

## Live presentation demo

[Open the School Management Portal demo](https://school-portal-presentation-demo.onrender.com/)

The hosted demo uses fictional school records for presentation only. Free hosting may take a moment to wake up; do not enter real student information.

## Download the blank-school edition

[Download blank-school v0.2.2 (ZIP)](https://github.com/py753271/school-management-portal/archive/refs/heads/blank-school-v0.2.2.zip) — original application server, schema and UI, with the blank-school launcher as default. No sample records or database are included; use your own school code, school name and principal password. Follow the setup instructions in the archive. The local synthetic demo and hosted presentation remain separate.

## Features

- Principal: manage school, teacher and student accounts, class assignments, timetables and notices.
- Teacher: mark attendance, publish assignments, record marks and review authorized class/student progress.
- Student: view their own attendance, assignments, results, timetable and notices.
- Responsive PWA, REST-style JSON API, Node.js 24 and built-in SQLite. No required external AI or paid API.
- Optional AI draft support for staff is separate from core academic operations.

## Run the local demo

Requirements: Node.js 24.x and npm.

```sh
npm ci
npm run demo
```

Open http://127.0.0.1:4173 in your browser. The terminal prints the three **fresh synthetic-demo credentials**; use school code `DEMO`. Every run seeds a separate temporary database. The local demo binds to loopback only. No actual student or teacher data is supplied.

## Blank-school development mode

For local development only, set a unique `SCHOOL_INITIAL_PASSWORD` (12+ characters), `SCHOOL_CODE` and `SCHOOL_NAME` in your environment, and run `npm run school`. The first run creates a blank school and one principal account; initial password is not embedded in source or printed to logs. Existing development records are kept in `data/`, ignored by Git.

Do not use the demo or SQLite free hosting for real student data. Before any real-school deployment, use approved hosting, verified HTTPS, secure cookies, safeguarding/privacy controls, backups and capacity/security testing; moving to a production database is recommended for larger schools. Non-loopback service requires `SCHOOL_ORIGIN` (HTTPS) and `SCHOOL_SECURE_COOKIE=1`.

## Scope and security

- This repository contains sanitized application source and synthetic demo generation, not the private hosting history, account credentials, real school records, or databases.
- Data and credentials must never be committed. Do not use public credentials with real data.
- The public presentation demo wrapper requires an HTTPS origin and explicit per-role demo passwords supplied as private environment variables. Optional AI is disabled in that demo.
- The public source is a demonstration, not a certified production school system. Additional production review is required for private student records.

## License

MIT — see [LICENSE](LICENSE).


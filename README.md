# School Management Portal — Blank-school edition v0.2.2

This downloadable edition uses the original v0.2.2 application server, schema and frontend under the MIT license, with a blank-school launcher as the default. No database, student or teacher records, sample academic data, or passwords are shipped. The first startup creates exactly one school and one principal account from values supplied by you. Teachers, students, classes, subjects, attendance, assignments, marks, timetables and notices are entered later through the user interface.

The optional fictional demonstration remains separate: [Live presentation demo](https://school-portal-presentation-demo.onrender.com/). Use it only to see populated examples; it is not the database delivered with this download.

## Local setup on Windows

Install Node.js 24.x, extract the ZIP and open PowerShell in the extracted folder.

```powershell
npm ci
$env:SCHOOL_CODE = Read-Host "Your unique school code"
$env:SCHOOL_NAME = Read-Host "Your school name"
$secure = Read-Host "Create principal password (at least 12 characters)" -AsSecureString
$env:SCHOOL_INITIAL_PASSWORD = [System.Net.NetworkCredential]::new('', $secure).Password
npm start
```

Open the local address printed in the terminal, normally http://127.0.0.1:4173. Sign in using your school code, username `principal`, and your own password. The password is not included or printed by the application. Keep the terminal running. On subsequent runs, use the same project folder and `npm start`; the existing database in the ignored `data/` folder is retained. Do not commit it to Git.

## Local setup on macOS or Linux

```sh
npm ci
read -r -p "School code: " SCHOOL_CODE
read -r -p "School name: " SCHOOL_NAME
read -r -s -p "Principal password (12+ characters): " SCHOOL_INITIAL_PASSWORD
echo
export SCHOOL_CODE SCHOOL_NAME SCHOOL_INITIAL_PASSWORD
npm start
```

## Important boundaries

For local development and demonstration only. Do not expose the local server or use it for real student records without approved hosting, HTTPS, secure cookies, safeguarding/privacy review, backups and security/capacity testing. The user-entered data stays in the local database. This archive is source code, not an APK or Windows installer.

MIT — see [LICENSE](LICENSE).

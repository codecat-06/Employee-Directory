# Employee directory: profile photos, confirmation emails and pink theme

## What's new
- **Profile photo.** The registration and edit forms have a photo picker with a preview. The browser crops the photo to a 256 x 256 square before uploading it, and the photo is stored in MySQL in the new `Employee_Photos` table. The directory shows it as a small round icon, or a placeholder for employees without a photo. On the edit page you can change or remove the photo. Deleting an employee also deletes their photo.
- **Registration email.** After someone registers, they automatically get a confirmation email with their employee ID, department, role, email and phone.
- **Deletion email.** When you delete a record, the employee first gets a heads-up email saying their profile is being permanently deleted, and then the record is deleted.
- **Dusty-rose (subtle pink) theme** for the whole app and the emails.
- **Simpler filters.** The directory filters are now only Search, Department and Role. The two registration-date filters are gone, and the Registered column is still shown.
- **Fixes:**
  - `MySQL_queries.txt` now runs on an empty database. It fixes the `Departmemnts` typo, adds the trigger that creates IDs like EMP00001, gives every sample employee a different phone number, and makes the address length 255.
  - Sales and Operations now have roles.
  - The browser tab title is "Employee Directory".
  - `npm run build` works again. The edit page used to stop the production build with a "blocking prerender" error.

## 1. Update the database (one time)
- **Existing database** (your current one): run `MySQL_migration_profile_photos.sql` in MySQL Workbench. It adds the photo table and the two new roles, and does not touch your employees.
- **New, empty database:** run `MySQL_queries.txt` instead. It creates everything.

## 2. Copy the files into your project
Replace or add these files:

```
backend/server.js                         (changed)
backend/employee-directory.js             (changed)
backend/mailer.js                         (new: builds and sends the emails)
backend/.env.example                      (new: lists all settings)
frontend/public/avatar-placeholder.svg    (new)
frontend/src/components/Avatar.tsx        (new)
frontend/src/components/EmployeeForm.tsx  (changed)
frontend/src/components/employee-api.ts   (changed)
frontend/src/app/layout.tsx               (changed)
frontend/src/app/employees/page.tsx       (changed)
frontend/src/app/employees/[id]/edit/page.tsx          (changed)
frontend/src/app/employees/[id]/edit/EditEmployee.tsx  (new: the old page code)
```

No new npm packages are needed.

## 3. Email settings
Add the SMTP lines from `backend/.env.example` to `backend/.env`, and optionally `COMPANY_NAME` and `APP_URL`. Then restart Express. For Gmail, use `smtp.gmail.com`, port 587, your Gmail address, and an App Password (not your normal password).
Without SMTP settings, everything still works and the page says the email was not sent.

## 4. Run
```
cd backend   &&  node --env-file=.env server.js
cd frontend  &&  npm run dev
```

## How it was tested
Everything was tested on MySQL 8.0, with Express and `next dev`, in headless Chrome, using a local test mail server:
- Registered an employee with a photo, and the registration email arrived.
- Checked that the directory shows the round photo for that employee and the placeholder for everyone else.
- Edited the employee and removed the photo.
- Deleted the employee. The heads-up email arrived, and both the employee row and the photo row were gone.
- The server refuses fake images, files over 2 MB, and uploads for employees that don't exist.

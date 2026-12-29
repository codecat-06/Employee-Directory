"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useState, type ChangeEvent, type SubmitEvent } from "react";
import Avatar from "./Avatar";
import {
  api, errorText, prepareProfilePhoto, removePhoto, uploadPhoto,
  type Employee, type Department, type Role,
} from "./employee-api";

const field = "mt-2 block w-full rounded-lg border border-[#e6d5da] bg-white px-3.5 py-3 text-base text-stone-900 outline-none focus:border-[#8e5466] focus:ring-2 focus:ring-[#8e5466]/15 disabled:bg-[#f3e9ec]";
const label = "block text-sm font-medium";

export default function EmployeeForm({ employee }: { employee?: Employee }) {
  const router = useRouter();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [department, setDepartment] = useState(employee ? String(employee.departmentId) : "");
  const [role, setRole] = useState(employee ? String(employee.roleId) : "");
  const [roleList, setRoleList] = useState<{ department: string; rows: Role[] }>({ department: "", rows: [] });
  const [departmentError, setDepartmentError] = useState("");
  const [roleError, setRoleError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  // Next.js keeps a page's state when you navigate away and come back.
  // Clear the success and error messages when leaving, so they don't reappear later.
  useLayoutEffect(() => () => { setSuccess(""); setError(""); }, []);
  // Profile photo: a new photo waiting to be uploaded, or a request to remove the current one.
  const [photo, setPhoto] = useState<{ blob: Blob; preview: string } | null>(null);
  const [dropPhoto, setDropPhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.preview); }, [photo]);
  const shownPhoto = photo?.preview ?? (dropPhoto ? null : employee?.photoUrl);

  async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setPhotoError("");
    try {
      const blob = await prepareProfilePhoto(file);
      setPhoto({ blob, preview: URL.createObjectURL(blob) });
      setDropPhoto(false);
    } catch (err) { setPhotoError(errorText(err)); }
  }
  function clearPhoto() {
    setPhoto(null);
    setDropPhoto(Boolean(employee?.photoUrl));
    setPhotoError("");
  }

  useEffect(() => {
    const controller = new AbortController();
    api<Department[]>("/api/departments", { signal: controller.signal })
      .then(rows => { if (!controller.signal.aborted) setDepartments(rows); })
      .catch(err => { if (!controller.signal.aborted) setDepartmentError(errorText(err)); });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (!department) return;
    const controller = new AbortController();
    api<Role[]>("/api/departments/" + department + "/roles", { signal: controller.signal })
      .then(rows => { if (!controller.signal.aborted) setRoleList({ department, rows }); })
      .catch(err => { if (!controller.signal.aborted) setRoleError(errorText(err)); });
    return () => controller.abort();
  }, [department]);

  const ready = roleList.department === department;
  const roles = ready ? roleList.rows : [];
  function changeDepartment(value: string) {
    setDepartment(value);
    setRole("");
    setRoleError("");
    setRoleList({ department: "", rows: [] });
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const result = await api<{ employeeId: string; emailStatus?: string }>(
        employee ? "/api/employees/" + encodeURIComponent(employee.id) : "/api/employees",
        {
          method: employee ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: values.get("name"), email: values.get("email"), phone: values.get("phone"),
            address: values.get("address"), departmentId: Number(department), roleId: Number(role),
          }),
        }
      );
      // The employee is saved. Now save or remove the photo.
      let photoProblem = "";
      try {
        if (photo) await uploadPhoto(result.employeeId, photo.blob);
        else if (dropPhoto) await removePhoto(result.employeeId);
      } catch (err) { photoProblem = " The photo was not saved: " + errorText(err); }
      if (employee && !photoProblem) {
        router.push("/employees");
      } else if (employee) {
        setError("Your changes were saved." + photoProblem);
      } else {
        setSuccess(values.get("name") + " was registered successfully. Employee ID: " + result.employeeId + "."
          + (result.emailStatus ? " " + result.emailStatus : "") + photoProblem);
        form.reset();
        changeDepartment("");
        setPhoto(null);
        setDropPhoto(false);
      }
    } catch (err) { setError(errorText(err)); }
    finally { setSaving(false); }
  }

  return (
    <main className="min-h-screen bg-[#f8f4f5] px-4 py-8 text-stone-900 sm:py-14">
      <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-[#f3e9ec] bg-white shadow-sm">
        <header className="flex flex-wrap items-center justify-between gap-4 bg-[#8e5466] px-6 py-8 text-white sm:px-10">
          <div><h1 className="font-serif text-3xl">{employee ? "Edit employee" : "Employee registration"}</h1>
            {employee && <p className="mt-2 text-sm">{employee.id}</p>}
          </div>
          <Link href="/employees" className="rounded-lg border border-white/60 px-4 py-2 text-sm hover:bg-white/10">View employee records</Link>
        </header>
        <form onSubmit={submit} className="space-y-7 p-6 sm:p-10">
          {success && <p role="status" className="rounded-lg border border-green-200 bg-green-50 p-4 text-green-900">{success}</p>}
          <fieldset disabled={saving}>
            <legend className="mb-4 font-serif text-xl">Personal details</legend>
            <div className="mb-6 flex flex-wrap items-center gap-5">
              <Avatar src={shownPhoto} size={88} />
              <div>
                <p className={label}>Profile photo (optional)</p>
                <div className="mt-2 flex flex-wrap gap-3">
                  <label className="cursor-pointer rounded-lg border border-[#e6d5da] px-4 py-2 text-sm font-medium hover:bg-[#fbf7f8] focus-within:ring-2 focus-within:ring-[#8e5466]/30">
                    {shownPhoto ? "Change photo" : "Upload photo"}
                    <input type="file" accept=".jpg,.jpeg,image/jpeg" onChange={choosePhoto} className="sr-only" />
                  </label>
                  {shownPhoto && <button type="button" onClick={clearPhoto} className="rounded-lg px-4 py-2 text-sm text-red-800 underline">Remove photo</button>}
                </div>

                {photoError && <p role="alert" className="mt-1 text-sm text-red-800">{photoError}</p>}
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className={label + " sm:col-span-2"}>Full name<input name="name" defaultValue={employee?.name} maxLength={100} autoComplete="name" required className={field} /></label>
              <label className={label}>Email address<input name="email" type="email" defaultValue={employee?.email} maxLength={254} autoComplete="email" required className={field} /></label>
              <label className={label}>Phone number<input name="phone" type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} placeholder="10-digit number" autoComplete="tel-national" defaultValue={employee?.phone} required className={field} /></label>
              <label className={label + " sm:col-span-2"}>Address (optional)<textarea name="address" rows={2} maxLength={255} defaultValue={employee?.address ?? ""} autoComplete="street-address" className={field} /></label>
            </div>
          </fieldset>
          <fieldset disabled={saving}>
            <legend className="mb-4 font-serif text-xl">Work assignment</legend>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className={label}>Department
                <select value={department} required disabled={!departments.length} onChange={e => changeDepartment(e.target.value)} className={field}>
                  <option value="">Select a department</option>
                  {departments.map(d => <option key={d.Dept_ID} value={d.Dept_ID}>{d.Dept_Name}</option>)}
                </select>
              </label>
              <label className={label}>Role
                <select value={role} required disabled={!roles.length} onChange={e => setRole(e.target.value)} className={field}>
                  <option value="">{!department ? "Select a department first" : !ready ? "Loading roles…" : roles.length ? "Select a role" : "No roles available"}</option>
                  {roles.map(r => <option key={r.Role_ID} value={r.Role_ID}>{r.Role_Name}</option>)}
                </select>
              </label>
            </div>
          </fieldset>
          {(error || roleError || departmentError) && <p role="alert" className="text-red-800">{error || roleError || departmentError}</p>}
          <button disabled={saving || !departments.length || !roles.some(r => String(r.Role_ID) === role)}
            className="rounded-lg bg-[#8e5466] px-6 py-3 font-medium text-white disabled:opacity-50">
            {saving ? "Saving…" : employee ? "Save changes" : "Register employee"}
          </button>
        </form>
      </div>
    </main>
  );
}

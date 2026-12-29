"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useState } from "react";
import Avatar from "../../components/Avatar";
import { api, errorText, type Department, type Employee } from "../../components/employee-api";

const input = "mt-1 w-full rounded-md border border-[#e6d5da] bg-white px-3 py-2 text-sm";
const cell = "px-4 py-3 align-top";

export default function EmployeeRecordsPage() {
  const [rows, setRows] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("");
  const [role, setRole] = useState("");
  const [busy, setBusy] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  // Clear the "was deleted" message when leaving this page, so it doesn't reappear later.
  useLayoutEffect(() => () => setNotice(""), []);

  useEffect(() => {
    const controller = new AbortController();
    const opts = { signal: controller.signal };
    Promise.all([api<Employee[]>("/api/employees", opts), api<Department[]>("/api/departments", opts)])
      .then(([employees, depts]) => {
        if (controller.signal.aborted) return;
        setRows(employees);
        setDepartments(depts);
      })
      .catch(err => { if (!controller.signal.aborted) setError(errorText(err)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const inDepartment = rows.filter(e => !dept || String(e.departmentId) === dept);
  const roleNames = [...new Set(inDepartment.map(e => e.role))].sort();
  const query = search.trim().toLowerCase();
  const visible = inDepartment.filter(e => {
    return (!role || e.role === role)
      && [e.id, e.name, e.email].some(value => value.toLowerCase().includes(query));
  });

  async function remove(employee: Employee) {
    if (busy || !window.confirm("Permanently delete " + employee.name + " (" + employee.id + ")?\n\nThey will get an email saying their profile is being deleted. This cannot be undone.")) return;
    setBusy(employee.id);
    setNotice("");
    setError("");
    try {
      const result = await api<{ message: string }>("/api/employees/" + encodeURIComponent(employee.id), { method: "DELETE" });
      setRows(current => current.filter(e => e.id !== employee.id));
      setNotice(result.message);
    } catch (err) { setError(errorText(err)); }
    finally { setBusy(""); }
  }

  return (
    <main className="min-h-screen bg-[#f8f4f5] px-4 py-8 text-stone-900 sm:px-8">
      <section className="mx-auto max-w-7xl overflow-hidden rounded-2xl border border-[#f3e9ec] bg-white shadow-sm">
        <header className="flex flex-wrap items-center justify-between gap-4 bg-[#8e5466] px-6 py-7 text-white">
          <h1 className="font-serif text-3xl">Employee records</h1>
          <Link href="/" className="rounded-lg border border-white/60 px-4 py-2 hover:bg-white/10">Register employee</Link>
        </header>
        <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
          <label>Search<input value={search} onChange={e => setSearch(e.target.value)} placeholder="Name, ID or email" type="search" className={input} /></label>
          <label>Department<select value={dept} onChange={e => { setDept(e.target.value); setRole(""); }} className={input}>
            <option value="">All departments</option>
            {departments.map(d => <option key={d.Dept_ID} value={d.Dept_ID}>{d.Dept_Name}</option>)}
          </select></label>
          <label>Role<select value={role} onChange={e => setRole(e.target.value)} className={input}>
            <option value="">All roles</option>
            {roleNames.map(name => <option key={name}>{name}</option>)}
          </select></label>
        </div>
        <div className="flex items-center justify-between px-6 pb-4 text-sm">
          <p role="status">{loading ? "Loading employees…" : visible.length + " of " + rows.length + " employees"}</p>
          <button className="underline" onClick={() => { setSearch(""); setDept(""); setRole(""); }}>Clear filters</button>
        </div>
        {error && <p role="alert" className="bg-red-50 px-6 py-3 text-red-800">{error}</p>}
        {notice && <p role="status" className="border-y border-red-200 bg-red-50 px-6 py-3 text-red-800">{notice}</p>}
        <div className="overflow-x-auto">
          <table aria-label="Employee records" className="w-full text-left text-sm">
            <thead className="bg-[#f3e9ec]"><tr>{["Employee", "Department", "Role", "Email", "Phone", "Address", "Registered", "Actions"].map(h => <th key={h} scope="col" className={cell}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-[#f3e9ec]">
              {visible.map(e => (
                <tr key={e.id} className="hover:bg-[#fbf7f8]">
                  <td className={cell}><div className="flex items-center gap-3">
                    <Avatar src={e.photoUrl} size={40} />
                    <div><strong>{e.name}</strong><span className="block whitespace-nowrap text-stone-600">{e.id}</span></div>
                  </div></td>
                  <td className={cell}>{e.department}</td><td className={cell}>{e.role}</td>
                  <td className={cell}>{e.email}</td><td className={cell}>{e.phone}</td>
                  <td className={cell}>{e.address || "—"}</td><td className={cell + " whitespace-nowrap"}>{e.registeredAt ? new Date(e.registeredAt).toLocaleDateString("en-GB") : "—"}</td>
                  <td className={cell}><div className="flex gap-4">
                    <Link className="font-medium text-[#6e3f4d] underline" href={"/employees/" + encodeURIComponent(e.id) + "/edit"} aria-label={"Edit " + e.name}>Edit</Link>
                    <button disabled={Boolean(busy)} onClick={() => remove(e)} className="text-red-800 underline disabled:opacity-50" aria-label={"Delete " + e.name}>{busy === e.id ? "Deleting…" : "Delete"}</button>
                  </div></td>
                </tr>
              ))}
              {!loading && !error && !visible.length && <tr><td colSpan={8} className="p-6 text-center">No employees match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

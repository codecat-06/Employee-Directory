"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import EmployeeForm from "../../../../components/EmployeeForm";
import { api, errorText, type Employee } from "../../../../components/employee-api";

export default function EditEmployee() {
  const { id } = useParams<{ id: string }>();
  const [record, setRecord] = useState<Employee | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    setError("");
    api<Employee>("/api/employees/" + encodeURIComponent(id), { signal: controller.signal })
      .then(row => { if (!controller.signal.aborted) setRecord(row); })
      .catch(err => { if (!controller.signal.aborted) setError(errorText(err)); });
    return () => controller.abort();
  }, [id]);
  if (error || !record || record.id !== id) return (
    <main className="mx-auto max-w-3xl p-8">
      <Link href="/employees" className="underline">Employee records</Link>
      <p className="mt-4" role="status">{error || "Loading employee…"}</p>
    </main>
  );
  return <EmployeeForm key={id} employee={record} />;
}

import { Suspense } from "react";
import EditEmployee from "./EditEmployee";

// useParams() only has a value at request time, so the client part is wrapped in
// Suspense. Without this, `next build` stops with a "blocking prerender" error.
export default function EditPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-3xl p-8"><p role="status">Loading employee…</p></main>}>
      <EditEmployee />
    </Suspense>
  );
}

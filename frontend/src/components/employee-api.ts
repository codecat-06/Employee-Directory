export type Employee = {
  id: string; name: string; email: string; phone: string; address: string | null;
  departmentId: number; department: string; roleId: number; role: string;
  registeredAt: string | null;
  photoUrl: string | null;
};
export type Department = { Dept_ID: number; Dept_Name: string };
export type Role = { Role_ID: number; Role_Name: string };

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(path, { cache: "no-store", ...options });
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new Error(data?.error || "Could not reach the employee API. Check that Express is running.");
  }
  return data as T;
}
export const errorText = (error: unknown) =>
  error instanceof Error ? error.message : "Request failed. Please try again.";

// Crops the chosen image to a centred square and shrinks it to 256 x 256 JPEG, so a large phone photo becomes roughly 20-40 KB before it is stored in the database.
export async function prepareProfilePhoto(file: File): Promise<Blob> {
  if (!/\.jpe?g$/i.test(file.name) || (file.type && file.type !== "image/jpeg")) {
    throw new Error("Choose a JPG or JPEG image.");
  }
  if (file.size > 15 * 1024 * 1024) throw new Error("Choose an image smaller than 15 MB.");
  const header = new Uint8Array(await file.slice(0, 3).arrayBuffer());
  if (header[0] !== 0xff || header[1] !== 0xd8 || header[2] !== 0xff) {
    throw new Error("Choose a valid JPG or JPEG image.");
  }
  let bitmap: ImageBitmap;
  try { bitmap = await createImageBitmap(file); }
  catch { throw new Error("That image could not be read. Try a JPG or JPEG."); }
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, 256, 256);
  context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 256, 256);
  bitmap.close();
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("That image could not be processed.");
  return blob;
}

export function uploadPhoto(employeeId: string, photo: Blob) {
  return api<{ message: string }>("/api/employees/" + encodeURIComponent(employeeId) + "/photo", {
    method: "PUT", headers: { "Content-Type": photo.type || "image/jpeg" }, body: photo,
  });
}

export function removePhoto(employeeId: string) {
  return api<{ message: string }>("/api/employees/" + encodeURIComponent(employeeId) + "/photo", { method: "DELETE" });
}

import type { CreatePrescriptionPayload } from "./prescription";

function authHeaders(): HeadersInit {
  const token = localStorage.getItem("doctorToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function createPrescription(payload: CreatePrescriptionPayload) {
  const res = await fetch("/api/prescriptions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Failed to create prescription (${res.status})`);
  }
  return await res.json(); // returns PrescriptionItem (id, text, etc.)
}
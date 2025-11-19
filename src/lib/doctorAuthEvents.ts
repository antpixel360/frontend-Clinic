// Doctor auth event bus

export const DOCTOR_AUTH_EVENT = "doctor-auth-change";

export type DoctorAuthAction = "login" | "logout";

export interface DoctorAuthChangeDetail {
  token: string | null;
  action: DoctorAuthAction;
}

/**
 * Dispatch a global event announcing a doctor auth state change.
 */
export function dispatchDoctorAuthChange(detail: DoctorAuthChangeDetail): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<DoctorAuthChangeDetail>(DOCTOR_AUTH_EVENT, { detail }));
}

/**
 * Subscribe to doctor auth state changes.
 * Returns an unsubscribe function.
 */
export function subscribeDoctorAuthChange(
  listener: (detail: DoctorAuthChangeDetail) => void
): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<DoctorAuthChangeDetail>;
    listener(custom.detail);
  };
  window.addEventListener(DOCTOR_AUTH_EVENT, handler);
  return () => window.removeEventListener(DOCTOR_AUTH_EVENT, handler);
}
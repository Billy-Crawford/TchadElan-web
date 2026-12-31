import { ApiError, apiRequest, type PaginatedResponse } from "./api";

export const ADMIN_ALLOWED_ROLES = new Set([
  "content_editor",
  "admin",
  "super_admin",
]);

export interface AdminSessionUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
}

export interface AdminSession {
  access: string;
  refresh: string;
  user: AdminSessionUser;
}

export interface OverviewStats {
  students_registered: number;
  students_email_verified: number;
  students_completed_orientation_test: number;
  orientation_completion_rate_percent: number;
  orientation_sessions_total: number;
  published_programs_count: number;
  published_careers_count: number;
  published_schools_count: number;
  partner_schools_count: number;
  stale_programs_count: number;
  contact_requests_total: number;
  contact_requests_transmitted: number;
  contact_requests_by_status: Record<string, number>;
  pending_school_submissions: number;
  chat_questions_total: number;
  chat_refusals_total: number;
  unanswered_questions_open: number;
  chat_estimated_cost_usd_total: string;
}

export interface AdminProgram {
  id: string;
  slug: string;
  title: string;
  level: string;
  duration_years: number | null;
  summary: string;
  status: string;
  confidence_level: string;
  verified_at: string | null;
  is_stale_warning: boolean;
}

export interface AdminCareer {
  id: string;
  slug: string;
  title: string;
  description: string;
  status: string;
  confidence_level: string;
  verified_at: string | null;
}

export interface AdminSchool {
  id: string;
  slug: string;
  name: string;
  country: string;
  city: string;
  zone: string;
  is_partner: boolean;
  status: string;
  confidence_level: string;
  verified_at: string | null;
}

export interface UnansweredQuestion {
  id: string;
  question_text: string;
  anonymous_profile_context: Record<string, unknown>;
  max_similarity: number | null;
  status: "open" | "in_progress" | "resolved";
  resolution_note: string;
  created_at: string;
  resolved_at: string | null;
}

export interface AdminContactRequest {
  id: string;
  school: string;
  school_name: string;
  program: string | null;
  program_title: string | null;
  motivation_message: string;
  status: string;
  student_email: string;
  student_full_name: string;
  student_consent_at: string | null;
  parental_consent: {
    id: string;
    parent_name: string;
    parent_email: string;
    status: string;
    granted_at: string | null;
  } | null;
  transmitted_at: string | null;
  is_double_confirmed_enrolled: boolean;
  admin_notes: string;
  created_at: string;
}

export interface AdminUserSummary {
  id: string;
  email: string;
  phone_e164: string;
  first_name: string;
  last_name: string;
  role: string;
  is_active: boolean;
  is_email_verified: boolean;
  created_at: string;
}

export interface AuditLogEntry {
  id: string;
  actor_email: string | null;
  action: string;
  target_type: string;
  target_id: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface ReindexResult {
  indexed_chunks: number;
  deactivated_chunks: number;
}

const LEGACY_SESSION_KEY = "tchadelan_admin_session";

/**
 * Purge toute trace résiduelle d'ancienne session dans les stockages navigateur.
 * Les jetons admin ne doivent JAMAIS être persistés (mémoire RAM volatile uniquement).
 */
export function purgeLegacyBrowserStorage(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(LEGACY_SESSION_KEY);
    localStorage.removeItem(LEGACY_SESSION_KEY);
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

function authHeaders(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

function unwrap<T>(data: PaginatedResponse<T> | T[]): T[] {
  return Array.isArray(data) ? data : data.results ?? [];
}

export interface AdminLoginChallenge {
  challenge_id: string;
  requires_2fa: boolean;
  expires_in_seconds: number;
  detail: string;
}

export async function adminLoginStep1(
  identifier: string,
  password: string,
): Promise<AdminLoginChallenge> {
  purgeLegacyBrowserStorage();

  return apiRequest<AdminLoginChallenge>("/api/v1/auth/admin/login/", {
    method: "POST",
    body: JSON.stringify({
      identifier: identifier.trim(),
      password,
    }),
    cache: "no-store",
  });
}

export async function adminVerify2FA(
  challengeId: string,
  code: string,
): Promise<AdminSession> {
  purgeLegacyBrowserStorage();

  const data = await apiRequest<AdminSession>("/api/v1/auth/admin/verify-2fa/", {
    method: "POST",
    body: JSON.stringify({
      challenge_id: challengeId,
      code: code.trim(),
    }),
    cache: "no-store",
  });

  if (!ADMIN_ALLOWED_ROLES.has(data.user.role)) {
    await adminLogout(data);
    throw new ApiError(
      "Identifiants invalides ou privilèges insuffisants.",
      403,
      "forbidden_role",
    );
  }

  return data;
}

export async function adminLogout(session: AdminSession): Promise<void> {
  purgeLegacyBrowserStorage();
  try {
    await apiRequest<void>("/api/v1/auth/logout/", {
      method: "POST",
      headers: authHeaders(session.access),
      body: JSON.stringify({ refresh: session.refresh }),
      cache: "no-store",
    });
  } catch {
    // Toujours nettoyer la mémoire même si le token est déjà expiré.
  }
}

export function requestPasswordReset(email: string): Promise<{ detail: string }> {
  return apiRequest<{ detail: string }>("/api/v1/auth/password-reset/request/", {
    method: "POST",
    body: JSON.stringify({ email: email.trim() }),
    cache: "no-store",
  });
}

export function confirmPasswordReset(
  email: string,
  code: string,
  newPassword: string,
): Promise<{ detail: string }> {
  return apiRequest<{ detail: string }>("/api/v1/auth/password-reset/confirm/", {
    method: "POST",
    body: JSON.stringify({
      email: email.trim(),
      code: code.trim(),
      new_password: newPassword,
    }),
    cache: "no-store",
  });
}

export function fetchOverviewStats(token: string): Promise<OverviewStats> {
  return apiRequest<OverviewStats>("/api/v1/admin/stats/overview/", {
    headers: authHeaders(token),
    cache: "no-store",
  });
}

export function triggerKnowledgeReindex(token: string): Promise<ReindexResult> {
  return apiRequest<ReindexResult>("/api/v1/admin/chat/reindex/", {
    method: "POST",
    headers: authHeaders(token),
    cache: "no-store",
    timeoutMs: 90000,
  });
}

export async function fetchAdminPrograms(token: string): Promise<AdminProgram[]> {
  const data = await apiRequest<PaginatedResponse<AdminProgram> | AdminProgram[]>(
    "/api/v1/admin/programs/",
    { headers: authHeaders(token), cache: "no-store" },
  );
  return unwrap(data);
}

export async function fetchAdminCareers(token: string): Promise<AdminCareer[]> {
  const data = await apiRequest<PaginatedResponse<AdminCareer> | AdminCareer[]>(
    "/api/v1/admin/careers/",
    { headers: authHeaders(token), cache: "no-store" },
  );
  return unwrap(data);
}

export async function fetchAdminSchools(token: string): Promise<AdminSchool[]> {
  const data = await apiRequest<PaginatedResponse<AdminSchool> | AdminSchool[]>(
    "/api/v1/admin/schools/",
    { headers: authHeaders(token), cache: "no-store" },
  );
  return unwrap(data);
}

export function createEditorialItem(
  token: string,
  resource: "programs" | "careers" | "schools",
  payload: Record<string, unknown>,
): Promise<unknown> {
  return apiRequest<unknown>(`/api/v1/admin/${resource}/`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
    cache: "no-store",
  });
}

export function runEditorialAction(
  token: string,
  resource: "programs" | "careers" | "schools",
  id: string,
  action: "verify" | "publish",
): Promise<unknown> {
  return apiRequest<unknown>(`/api/v1/admin/${resource}/${id}/${action}/`, {
    method: "POST",
    headers: authHeaders(token),
    cache: "no-store",
  });
}

export async function fetchUnansweredQuestions(
  token: string,
  statusFilter = "",
): Promise<UnansweredQuestion[]> {
  const suffix = statusFilter
    ? `?status=${encodeURIComponent(statusFilter)}`
    : "";
  const data = await apiRequest<
    PaginatedResponse<UnansweredQuestion> | UnansweredQuestion[]
  >(`/api/v1/admin/unanswered-questions/${suffix}`, {
    headers: authHeaders(token),
    cache: "no-store",
  });
  return unwrap(data);
}

export function updateUnansweredQuestion(
  token: string,
  id: string,
  payload: { status: "open" | "in_progress" | "resolved"; resolution_note: string },
): Promise<UnansweredQuestion> {
  return apiRequest<UnansweredQuestion>(
    `/api/v1/admin/unanswered-questions/${id}/`,
    {
      method: "PATCH",
      headers: authHeaders(token),
      body: JSON.stringify(payload),
      cache: "no-store",
    },
  );
}

export async function fetchAdminContacts(
  token: string,
  statusFilter = "",
): Promise<AdminContactRequest[]> {
  const suffix = statusFilter
    ? `?status=${encodeURIComponent(statusFilter)}`
    : "";
  const data = await apiRequest<
    PaginatedResponse<AdminContactRequest> | AdminContactRequest[]
  >(`/api/v1/admin/contacts/${suffix}`, {
    headers: authHeaders(token),
    cache: "no-store",
  });
  return unwrap(data);
}

export function transmitAdminContact(
  token: string,
  id: string,
  adminNotes = "",
): Promise<AdminContactRequest> {
  return apiRequest<AdminContactRequest>(
    `/api/v1/admin/contacts/${id}/transmit/`,
    {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify({ admin_notes: adminNotes }),
      cache: "no-store",
    },
  );
}

export function updateAdminContactStatus(
  token: string,
  id: string,
  payload: {
    status: "in_review" | "accepted" | "enrolled" | "rejected";
    admin_notes?: string;
    confirm_school_enrollment?: boolean;
  },
): Promise<AdminContactRequest> {
  return apiRequest<AdminContactRequest>(
    `/api/v1/admin/contacts/${id}/status/`,
    {
      method: "PATCH",
      headers: authHeaders(token),
      body: JSON.stringify(payload),
      cache: "no-store",
    },
  );
}

export async function fetchAdminUsers(
  token: string,
  roleFilter = "",
): Promise<AdminUserSummary[]> {
  const suffix = roleFilter ? `?role=${encodeURIComponent(roleFilter)}` : "";
  const data = await apiRequest<
    PaginatedResponse<AdminUserSummary> | AdminUserSummary[]
  >(`/api/v1/admin/users/${suffix}`, {
    headers: authHeaders(token),
    cache: "no-store",
  });
  return unwrap(data);
}

export function updateAdminUserRole(
  token: string,
  userId: string,
  role: string,
): Promise<AdminUserSummary> {
  return apiRequest<AdminUserSummary>(`/api/v1/admin/users/${userId}/role/`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify({ role }),
    cache: "no-store",
  });
}

export async function fetchAuditLogs(token: string): Promise<AuditLogEntry[]> {
  const data = await apiRequest<
    PaginatedResponse<AuditLogEntry> | AuditLogEntry[]
  >("/api/v1/admin/audit-logs/", {
    headers: authHeaders(token),
    cache: "no-store",
  });
  return unwrap(data);
}

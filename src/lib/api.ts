export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://tchadelan-api.onrender.com"
).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = "api_error") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface PublicProgram {
  id: string;
  slug: string;
  title: string;
  level: string;
  duration_years: number | null;
  summary: string;
  compatible_series: string[];
  riasec_codes: string[];
  indicative_cost_min_fcfa: number | null;
  indicative_cost_max_fcfa: number | null;
  confidence_level: string;
  verified_at: string | null;
  is_stale_warning: boolean;
}

export interface PublicProgramDetail extends PublicProgram {
  admission_requirements: string;
  key_subjects: string[];
  outlets_by_zone: Record<string, string | string[]>;
  sources: Array<{ label?: string; title?: string; url?: string } | string>;
}

export interface PublicCareer {
  id: string;
  slug: string;
  title: string;
  description: string;
  confidence_level: string;
  verified_at: string | null;
}

export interface PublicSchool {
  id: string;
  slug: string;
  name: string;
  country: string;
  city: string;
  zone: string;
  is_partner: boolean;
  confidence_level: string;
  verified_at: string | null;
}

export interface PublicArticle {
  id: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  published_at: string | null;
}

export interface ParentalConsentResult {
  id: string;
  parent_name: string;
  parent_email: string;
  status: string;
  granted_at: string | null;
  consent_version: string;
}

async function parseErrorPayload(res: Response): Promise<{ detail: string; code: string }> {
  try {
    const json = (await res.json()) as Record<string, unknown>;
    const detail =
      typeof json.detail === "string"
        ? json.detail
        : "Une erreur est survenue lors de la communication avec le serveur.";
    const code = typeof json.code === "string" ? json.code : `http_${res.status}`;
    return { detail, code };
  } catch {
    return {
      detail: `Erreur serveur (${res.status}). Réessaie dans quelques instants.`,
      code: `http_${res.status}`,
    };
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { timeoutMs?: number; revalidate?: number | false } = {},
): Promise<T> {
  const { timeoutMs = 45000, revalidate, headers, ...rest } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const nextOptions =
    typeof revalidate !== "undefined" ? { next: { revalidate } } : undefined;

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      ...nextOptions,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(rest.body ? { "Content-Type": "application/json" } : {}),
        ...(headers || {}),
      },
    });

    if (!res.ok) {
      const err = await parseErrorPayload(res);
      throw new ApiError(err.detail, res.status, err.code);
    }

    if (res.status === 204) {
      return undefined as T;
    }
    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError(
        "Le serveur met du temps à répondre (réveil en cours). Réessaie dans quelques secondes.",
        504,
        "timeout",
      );
    }
    throw new ApiError(
      "Impossible de joindre le serveur TchadElan. Vérifie ta connexion Internet.",
      0,
      "network_error",
    );
  } finally {
    clearTimeout(timer);
  }
}

function unwrapList<T>(data: PaginatedResponse<T> | T[]): T[] {
  return Array.isArray(data) ? data : data.results ?? [];
}

export async function fetchPublicPrograms(params?: {
  q?: string;
  zone?: string;
}): Promise<PublicProgram[]> {
  const qs = new URLSearchParams();
  if (params?.q?.trim()) qs.set("q", params.q.trim());
  if (params?.zone?.trim()) qs.set("zone", params.zone.trim());
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  const data = await apiRequest<PaginatedResponse<PublicProgram> | PublicProgram[]>(
    `/api/v1/public/programs/${suffix}`,
    { revalidate: 300 },
  );
  return unwrapList(data);
}

export async function fetchPublicProgramDetail(
  slug: string,
): Promise<PublicProgramDetail> {
  return apiRequest<PublicProgramDetail>(
    `/api/v1/public/programs/${encodeURIComponent(slug)}/`,
    { revalidate: 300 },
  );
}

export async function fetchPublicCareers(params?: {
  q?: string;
}): Promise<PublicCareer[]> {
  const qs = new URLSearchParams();
  if (params?.q?.trim()) qs.set("q", params.q.trim());
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  const data = await apiRequest<PaginatedResponse<PublicCareer> | PublicCareer[]>(
    `/api/v1/public/careers/${suffix}`,
    { revalidate: 300 },
  );
  return unwrapList(data);
}

export async function fetchPublicSchools(params?: {
  q?: string;
  zone?: string;
}): Promise<PublicSchool[]> {
  const qs = new URLSearchParams();
  if (params?.q?.trim()) qs.set("q", params.q.trim());
  if (params?.zone?.trim()) qs.set("zone", params.zone.trim());
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  const data = await apiRequest<PaginatedResponse<PublicSchool> | PublicSchool[]>(
    `/api/v1/public/schools/${suffix}`,
    { revalidate: 300 },
  );
  return unwrapList(data);
}

export async function fetchPublicArticles(): Promise<PublicArticle[]> {
  const data = await apiRequest<PaginatedResponse<PublicArticle> | PublicArticle[]>(
    `/api/v1/public/articles/`,
    { revalidate: 300 },
  );
  return unwrapList(data);
}

export async function confirmParentalConsent(
  token: string,
): Promise<ParentalConsentResult> {
  return apiRequest<ParentalConsentResult>("/api/v1/contacts/consent/confirm/", {
    method: "POST",
    body: JSON.stringify({ token }),
    cache: "no-store",
  });
}

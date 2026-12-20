export type MessageScope = "public" | "private";

export interface PortfolioMessage {
  id: string;
  name: string;
  email?: string;
  text: string;
  visibility: MessageScope;
  createdAt: string;
  reply?: string;
  repliedAt?: string;
}

export interface ApiResult<T = Record<string, unknown>> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
  offlineApi?: boolean;
}

async function parseApiResponse<T>(res: Response): Promise<ApiResult<T>> {
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return {
      ok: false,
      status: res.status,
      offlineApi: true,
      error: "Messaging API is active when deployed on Vercel (or running via `vercel dev`)."
    };
  }

  try {
    const json = (await res.json()) as T & { error?: string };
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        data: json,
        error: json?.error || `Request failed (${res.status})`
      };
    }
    return { ok: true, status: res.status, data: json };
  } catch {
    return { ok: false, status: res.status, error: "Invalid server response." };
  }
}

export async function fetchPublicMessages(): Promise<
  ApiResult<{ authenticated: boolean; messages: PortfolioMessage[] }>
> {
  try {
    const res = await fetch("/api/messages?scope=public", {
      method: "GET",
      credentials: "same-origin"
    });
    return parseApiResponse(res);
  } catch {
    return { ok: false, status: 0, offlineApi: true, error: "Unable to reach messaging service." };
  }
}

export async function fetchAdminMessages(): Promise<
  ApiResult<{
    authenticated: boolean;
    publicMessages: PortfolioMessage[];
    privateMessages: PortfolioMessage[];
  }>
> {
  try {
    const res = await fetch("/api/messages?scope=admin", {
      method: "GET",
      credentials: "same-origin"
    });
    return parseApiResponse(res);
  } catch {
    return { ok: false, status: 0, offlineApi: true, error: "Unable to reach messaging service." };
  }
}

export async function submitPortfolioMessage(payload: {
  name: string;
  email?: string;
  text: string;
  visibility: MessageScope;
  website?: string;
  startedAt: number;
}): Promise<ApiResult<{ ok: boolean; message?: PortfolioMessage }>> {
  try {
    const res = await fetch("/api/messages", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    return parseApiResponse(res);
  } catch {
    return { ok: false, status: 0, offlineApi: true, error: "Network error — please try again." };
  }
}

export async function checkAdminSession(): Promise<ApiResult<{ authenticated: boolean }>> {
  try {
    const res = await fetch("/api/admin/auth", {
      method: "GET",
      credentials: "same-origin"
    });
    return parseApiResponse(res);
  } catch {
    return { ok: false, status: 0, offlineApi: true, error: "Unable to check session." };
  }
}

export async function adminLogin(
  password: string
): Promise<ApiResult<{ authenticated: boolean; remainingAttempts?: number }>> {
  try {
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password })
    });
    return parseApiResponse(res);
  } catch {
    return { ok: false, status: 0, offlineApi: true, error: "Network error — please try again." };
  }
}

export async function adminLogout(): Promise<ApiResult<{ authenticated: boolean }>> {
  try {
    const res = await fetch("/api/admin/auth", {
      method: "DELETE",
      credentials: "same-origin"
    });
    return parseApiResponse(res);
  } catch {
    return { ok: false, status: 0, offlineApi: true, error: "Network error." };
  }
}

export async function adminReplyMessage(
  id: string,
  scope: MessageScope,
  reply: string
): Promise<ApiResult<{ ok: boolean; message: PortfolioMessage }>> {
  try {
    const res = await fetch("/api/messages", {
      method: "PATCH",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, scope, reply })
    });
    return parseApiResponse(res);
  } catch {
    return { ok: false, status: 0, offlineApi: true, error: "Network error." };
  }
}

export async function adminDeleteMessage(
  id: string,
  scope: MessageScope
): Promise<ApiResult<{ ok: boolean; deletedId: string }>> {
  try {
    const params = new URLSearchParams({ id, scope });
    const res = await fetch(`/api/messages?${params.toString()}`, {
      method: "DELETE",
      credentials: "same-origin"
    });
    return parseApiResponse(res);
  } catch {
    return { ok: false, status: 0, offlineApi: true, error: "Network error." };
  }
}

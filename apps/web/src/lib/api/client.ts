
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  const response = await fetch(
    `${API_URL.replace(/\/$/, "")}${path}`,
    {
      ...options,
      headers,
      credentials: "include",
    },
  );

  if (!response.ok) {
    const body = await response.json().catch(() => null);

    throw new ApiError(
      body?.error?.message ??
        `Request failed with status ${response.status}`,
      response.status,
      body?.error?.code,
    );
  }

  return response.json() as Promise<T>;
}

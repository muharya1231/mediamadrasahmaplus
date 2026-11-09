interface ApiSuccess<T> {
  data: T;
}

interface ApiErrorResponse {
  error?: {
    code?: unknown;
    message?: unknown;
  };
}

export class ApiClientError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;
  try {
    const headers = new Headers(options.headers);
    if (options.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    response = await fetch(path, {
      ...options,
      credentials: 'include',
      headers,
    });
  } catch {
    throw new ApiClientError(
      'Tidak dapat terhubung ke server. Pastikan server backend berjalan.',
      0,
      'network_error',
    );
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new ApiClientError(
      'Backend API tidak merespons. Pastikan API dan web berjalan pada satu origin atau host web meneruskan path /api ke backend.',
      response.status,
      'invalid_response',
    );
  }

  if (!response.ok) {
    const errorBody = typeof body === 'object' && body !== null
      ? (body as ApiErrorResponse).error
      : undefined;
    const code = typeof errorBody?.code === 'string'
      ? errorBody.code
      : 'request_failed';
    const message = typeof errorBody?.message === 'string'
      ? errorBody.message
      : 'Permintaan tidak dapat diproses.';
    throw new ApiClientError(message, response.status, code);
  }

  if (
    typeof body !== 'object' ||
    body === null ||
    !('data' in body)
  ) {
    throw new ApiClientError(
      'Server mengirim respons yang tidak valid.',
      response.status,
      'invalid_response',
    );
  }

  return (body as ApiSuccess<T>).data;
}

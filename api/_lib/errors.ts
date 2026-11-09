export class ApiError extends Error {
  constructor(
    readonly statusCode: number,
    readonly code: string,
    message: string,
    readonly headers: Record<string, string> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function internalError(): ApiError {
  return new ApiError(500, 'internal_error', 'An unexpected error occurred.');
}

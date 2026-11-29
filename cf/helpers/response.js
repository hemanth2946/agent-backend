const STATUS_CODES = {
  400: 'VALIDATION_ERROR',
  401: 'UNAUTHENTICATED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  429: 'RATE_LIMITED',
  500: 'SERVER_ERROR',
};

export function jsonResp(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function errResp(message, status = 400, code = null) {
  return new Response(
    JSON.stringify({ success: false, error: message, code: code ?? STATUS_CODES[status] ?? 'SERVER_ERROR' }),
    { status, headers: { 'Content-Type': 'application/json' } }
  );
}

export function cachedJson(data, { maxAge = 60, swr = 300 } = {}) {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': `public, s-maxage=${maxAge}, stale-while-revalidate=${swr}`,
    },
  });
}

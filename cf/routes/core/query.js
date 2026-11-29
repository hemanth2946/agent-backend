export function parsePagination(url, defaults = {}) {
  const page = Math.max(1, parseInt(url.searchParams.get('page') ?? defaults.page ?? '1', 10));
  const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') ?? defaults.limit ?? '20', 10)));
  return { page, limit, skip: (page - 1) * limit };
}

export function parseSearch(url) {
  return url.searchParams.get('search') ?? url.searchParams.get('q') ?? '';
}

export function buildSearchFilter(search, fields) {
  if (!search) return {};
  const regex = { $regex: search, $options: 'i' };
  return { $or: fields.map((f) => ({ [f]: regex })) };
}

export function listResponse(data, { total, page, limit }) {
  return { success: true, data, total, page, limit };
}

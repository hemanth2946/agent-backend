import { errResp } from './helpers/response.js';

function pathToRegex(pattern) {
  const keys = [];
  const src = pattern
    .split('/')
    .map((seg) => {
      if (seg.startsWith(':')) {
        keys.push(seg.slice(1));
        return '([^\\/]+)';
      }
      // Escape regex meta-characters in literal segments
      return seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('\\/');
  return { regex: new RegExp(`^\\/${src}$`), keys };
}

export class Router {
  constructor() {
    this._routes = [];
  }

  _add(method, pattern, handler) {
    // Strip leading slash before splitting so pathToRegex works uniformly
    const normalised = pattern.replace(/^\//, '');
    const { regex, keys } = pathToRegex(normalised);
    this._routes.push({ method, pattern, regex, keys, handler });
    return this;
  }

  get(pattern, handler) { return this._add('GET', pattern, handler); }
  post(pattern, handler) { return this._add('POST', pattern, handler); }
  patch(pattern, handler) { return this._add('PATCH', pattern, handler); }
  delete(pattern, handler) { return this._add('DELETE', pattern, handler); }

  handle(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;
    let pathFound = false;

    for (const route of this._routes) {
      const match = path.match(route.regex);
      if (!match) continue;
      pathFound = true;
      if (route.method !== method) continue;

      const params = {};
      route.keys.forEach((key, i) => {
        params[key] = decodeURIComponent(match[i + 1]);
      });

      return route.handler(request, env, { ...ctx, params });
    }

    if (pathFound) return errResp('Method not allowed', 405);
    return errResp('Not found', 404, 'NOT_FOUND');
  }
}

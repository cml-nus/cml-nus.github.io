// Internal links must go through url() so the site works at any address
// (lab domain, <name>.github.io, or a project sub-folder).
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const url = (path: `/${string}`): string => `${base}${path}`;

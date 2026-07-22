export function serializeQueryParams(
  params: Record<string, string | number | boolean | undefined | null>,
  defaults: Record<string, string | number | boolean | undefined | null> = {},
): string {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') {
      continue;
    }

    if (defaults[key] !== undefined && value === defaults[key]) {
      continue;
    }

    searchParams.set(key, String(value));
  }

  return searchParams.toString();
}

export function parseSearchParams(searchParams: URLSearchParams): Record<string, string> {
  const raw: Record<string, string> = {};

  searchParams.forEach((value, key) => {
    raw[key] = value;
  });

  return raw;
}

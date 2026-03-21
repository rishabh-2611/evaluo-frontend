import type { ListQueryParams } from '@/types';

export function toListQueryParams<T extends ListQueryParams>(
  params: T
): Record<string, string | number | boolean> {
  const flattened: Record<string, string | number | boolean> = {};

  for (const [key, value] of Object.entries(params as Record<string, unknown>)) {
    if (value === undefined || value === null || key === 'filter') continue;
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      flattened[key] = value;
    }
  }

  if (params.filter) {
    for (const [field, value] of Object.entries(params.filter)) {
      flattened[`filter[${field}]`] = value;
    }
  }

  return flattened;
}

export type Paginated<T> = {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
};

export function toPage<T>(
  data: T[],
  total: number,
  page: number,
  limit: number
): Paginated<T> {
  return {
    data,
    meta: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}
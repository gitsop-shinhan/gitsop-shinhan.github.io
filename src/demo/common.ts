export type Query = Record<string, string | number | undefined>;

export function date(daysAgo = 0, minutesAgo = 0) {
  return new Date(Date.now() - (daysAgo * 1440 + minutesAgo) * 60000).toISOString();
}

export function page<T>(items: T[], query: Query) {
  const currentPageNo = Math.max(1, Number(query.page) || 1);
  const recordCountPerPage = Number(query.perPage) || items.length || 1;
  const start = (currentPageNo - 1) * recordCountPerPage;
  return {
    items: items.slice(start, start + recordCountPerPage),
    paginationInfo: {
      currentPageNo, recordCountPerPage, totalRecordCount: items.length,
      totalPageCount: Math.ceil(items.length / recordCountPerPage),
    },
  };
}

export function pagedContent<T>(items: T[], query: Query) {
  const page = Number(query.page) || 0;
  const size = Number(query.size) || 20;
  return {
    page, size, totalElements: items.length, totalPages: Math.ceil(items.length / size),
    items: items.slice(page * size, (page + 1) * size),
  };
}

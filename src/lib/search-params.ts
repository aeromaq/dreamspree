/** Next.js page searchParams: one string per key (first value wins). */
export type SearchParams = Record<string, string | string[] | undefined>;

export const param = (sp: SearchParams, key: string): string => {
  const v = sp[key];
  return (Array.isArray(v) ? v[0] : v) ?? '';
};

export type SearchParam = string | string[] | undefined;

// Next.js represents repeated query keys as string[]. Browse pages only support
// one value per filter, so normalize consistently instead of crashing on .trim().
export function firstParam(value: SearchParam): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function allowedParam(
  value: SearchParam,
  allowed: readonly string[]
): string | undefined {
  const normalized = firstParam(value);
  return normalized && allowed.includes(normalized) ? normalized : undefined;
}

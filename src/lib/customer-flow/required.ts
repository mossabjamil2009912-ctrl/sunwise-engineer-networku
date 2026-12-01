/** Source calculations assume populated catalog/arrays; fail explicitly when that assumption is broken. */
export function required<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) throw new Error("بيانات المنظومة غير مكتملة");
  return value;
}
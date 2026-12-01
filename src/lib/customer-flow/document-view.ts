export type ViewSize = { width: number; height: number };
export function fitDocument(document: ViewSize, available: ViewSize, mode: "width" | "page"): number {
  if (document.width <= 0 || document.height <= 0 || available.width <= 0 || available.height <= 0) return 1;
  const widthScale = available.width / document.width;
  return Math.min(5, Math.max(0.05, mode === "page" ? Math.min(widthScale, available.height / document.height) : widthScale));
}
export function canvasSize(width: number, height: number, scale: number, dpr: number) {
  const ratio = Math.min(scale * Math.max(1, dpr), 8000 / Math.max(width, height), Math.sqrt(8_000_000 / (width * height)));
  return { width: Math.max(1, Math.floor(width * ratio)), height: Math.max(1, Math.floor(height * ratio)), ratio };
}
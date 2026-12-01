// Server-only bridge to the main customer/CRM project. Nothing here reaches the browser bundle.
export const MAIN_BRIDGE_DEFAULT = "https://conversation-compass-customer-trails.lovable.app/api/public/acts-bridge";

export const mainBridge = () => process.env["ACTES_MAIN_BRIDGE"]?.trim() || MAIN_BRIDGE_DEFAULT;

const OFFLINE = "تعذّر الاتصال بالمشروع الرئيسي، تحقق من الإنترنت وحاول مجدداً.";

async function readResponse<T>(res: Response): Promise<T> {
  let out: { ok?: boolean; result?: T; error?: string };
  try { out = await res.json() as { ok?: boolean; result?: T; error?: string }; }
  catch { throw new Error(OFFLINE); }
  if (!res.ok || out.ok === false) throw new Error(out.error || OFFLINE);
  return out.result as T;
}

/** Public customer catalog and optional live formulas/flow settings. Never cached by the server. */
export async function getMainBridge<T>(): Promise<T> {
  let res: Response;
  try {
    res = await fetch(mainBridge(), {
      headers: { accept: "application/json" },
      cache: "no-store",
    });
  } catch { throw new Error(OFFLINE); }
  let out: T & { error?: string };
  try { out = await res.json() as T & { error?: string }; }
  catch { throw new Error(OFFLINE); }
  if (!res.ok) throw new Error(out.error || OFFLINE);
  return out;
}

/** Public main-project action; its Arabic error reaches the customer unchanged. */
export async function callMainBridge<T>(action: string, data: unknown = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(mainBridge(), {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ action, data }),
      cache: "no-store",
    });
  } catch { throw new Error(OFFLINE); }
  return readResponse<T>(res);
}

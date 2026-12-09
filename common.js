// Shared helpers. API_BASE is set in config.js (public, not a secret).
const KEY_STORE = "gatekeeper.deviceKey";

function getKey() {
  try { return localStorage.getItem(KEY_STORE) || ""; } catch { return ""; }
}
function setKey(k) {
  try { localStorage.setItem(KEY_STORE, k.trim()); } catch {}
}

async function api(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (auth) headers["x-device-key"] = getKey();
  if (body) headers["content-type"] = "application/json";
  const res = await fetch(API_BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  let data;
  const ct = res.headers.get("content-type") || "";
  data = ct.includes("json") ? await res.json() : await res.text();
  if (!res.ok) throw Object.assign(new Error((data && data.error) || "שגיאה"), { status: res.status, data });
  return data;
}

function fmtTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const today = new Date().toDateString() === d.toDateString();
  return d.toLocaleString("he-IL", today ? { hour: "2-digit", minute: "2-digit" } : { weekday: "short", hour: "2-digit", minute: "2-digit" });
}

function showMsg(el, text, kind = "ok") {
  el.textContent = text;
  el.className = "msg show " + kind;
}

const EVENT_LABELS = {
  open_blocked: "ניסיון פתיחה נחסם", open_allowed: "פתיחה מותרת", session_started: "חסימה התחילה",
  session_extended: "חסימה הוארכה", unlock_requested: "נשלחה בקשת פתיחה", approved: "בקשה אושרה",
  denied: "בקשה נדחתה", emergency_requested: "בקשת חירום", emergency_cancelled: "חירום בוטל",
  emergency_activated: "חירום הופעל", expired: "בקשה פגה",
};
const STATUS_LABELS = {
  pending: "ממתינה", approved: "אושרה", denied: "נדחתה", expired: "פגה", emergency_pending: "חירום ממתין",
  emergency_active: "חירום הופעל", cancelled: "בוטלה",
};

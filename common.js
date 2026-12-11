// Shared helpers. API_BASE is set in config.js (public, not a secret).
const KEY_STORE = "gatekeeper.deviceKey";

// The key is base64url. Pasting on iOS can drag in invisible characters (direction marks,
// zero-width spaces, newlines) that make fetch() throw "TypeError" — keep only valid chars.
const cleanKey = (k) => String(k || "").replace(/[^A-Za-z0-9_-]/g, "");

function getKey() {
  try { return cleanKey(localStorage.getItem(KEY_STORE)); } catch { return ""; }
}
function setKey(k) {
  try { localStorage.setItem(KEY_STORE, cleanKey(k)); } catch {}
}

async function api(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (auth) headers["x-device-key"] = getKey();
  if (body) headers["content-type"] = "application/json";
  let res;
  try {
    res = await fetch(API_BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch (e) {
    throw Object.assign(new Error("אין חיבור לשרת. בדוק אינטרנט ונסה שוב."), { status: 0, cause: e });
  }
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
  emergency_activated: "חירום הופעל", expired: "בקשה פגה", lists_changed: "רשימת החסימה עודכנה",
  site_blocked: "אתר נחסם לתמיד", site_removal_requested: "בקשה להסיר אתר", site_unblocked: "אתר הוסר מהחסימה",
  site_removal_denied: "הסרת אתר נדחתה", filter_missing: "⚠️ מסנן האתרים לא פעיל",
};
const STATUS_LABELS = {
  pending: "ממתינה", approved: "אושרה", denied: "נדחתה", expired: "פגה", emergency_pending: "חירום ממתין",
  emergency_active: "חירום הופעל", cancelled: "בוטלה",
};

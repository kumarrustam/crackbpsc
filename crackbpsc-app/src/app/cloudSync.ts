
const SB_URL = "https://ffarodxdqwxtjfvuylsj" + ".supabase.co";
const SB_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmYXJvZHhkcXd4dGpmdnV5bHNqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ2Mzc2MjQsImV4cCI6MjExMDIxMzYyNH0.cz7lgLllFdEHEMrA9B_PYauYBUWyxHMCW8lA7VipqlE";

export async function pushGlobalData(key: string, value: any): Promise<boolean> {
  try {
    localStorage.setItem(`cb_sync_${key}`, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("cb_global_sync", { detail: { key, value } }));
  } catch {}

  try {
    const res = await fetch(`${SB_URL}/rest/v1/app_global_config?on_conflict=key`, {
      method: "POST",
      headers: {
        apikey: SB_KEY,
        Authorization: `Bearer ${SB_KEY}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates",
      },
      body: JSON.stringify({
        key,
        value,
        updated_at: new Date().toISOString(),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function pullGlobalData<T>(key: string, fallback: T): Promise<T> {
  let localVal = fallback;
  try {
    const cached = localStorage.getItem(`cb_sync_${key}`);
    if (cached) {
      const parsed = JSON.parse(cached);
      localVal =
        typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)
          ? { ...fallback, ...parsed }
          : parsed;
    }
  } catch {}

  try {
    const res = await fetch(
      `${SB_URL}/rest/v1/app_global_config?key=eq.${encodeURIComponent(key)}&select=value`,
      {
        headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
        cache: "no-store",
      }
    );
    const rows = await res.json();
    if (Array.isArray(rows) && rows[0]?.value !== undefined && rows[0]?.value !== null) {
      const remoteVal =
        typeof rows[0].value === "object" && !Array.isArray(rows[0].value)
          ? { ...fallback, ...rows[0].value }
          : rows[0].value;
      try {
        localStorage.setItem(`cb_sync_${key}`, JSON.stringify(remoteVal));
      } catch {}
      return remoteVal;
    }
  } catch {}

  return localVal;
}

export function subscribeGlobalData<T>(
  key: string,
  fallback: T,
  onUpdate: (data: T) => void
): () => void {
  let active = true;

  const syncNow = async () => {
    const latest = await pullGlobalData<T>(key, fallback);
    if (active) onUpdate(latest);
  };

  syncNow();

  const onLocal = (ev: any) => {
    if (ev?.detail?.key === key && active) {
      onUpdate(ev.detail.value);
    }
  };
  window.addEventListener("cb_global_sync", onLocal);
  window.addEventListener("focus", syncNow);

  const pollTimer = setInterval(syncNow, 4000);

  return () => {
    active = false;
    window.removeEventListener("cb_global_sync", onLocal);
    window.removeEventListener("focus", syncNow);
    clearInterval(pollTimer);
  };
}


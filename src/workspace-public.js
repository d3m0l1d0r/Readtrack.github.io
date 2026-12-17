import { WORKSPACE_KEY, normalizeWorkspace } from "./workspace-model.mjs";
import { applyWorkspaceAppearance } from "./workspace-appearance.js";
function refresh() {
  let request;
  try {
    request = indexedDB.open("knowledge-os");
  } catch {
    return;
  }
  request.onupgradeneeded = () => request.transaction.abort();
  request.onerror = () => {};
  request.onsuccess = () => {
    const db = request.result;
    if (!db.objectStoreNames.contains("settings")) {
      db.close();
      return;
    }
    const tx = db.transaction("settings");
    const r = tx.objectStore("settings").get(WORKSPACE_KEY);
    r.onsuccess = () =>
      applyWorkspaceAppearance(document, normalizeWorkspace(r.result));
    tx.oncomplete = tx.onabort = () => db.close();
  };
}
refresh();
addEventListener("focus", refresh);

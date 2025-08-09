import { getCurrentWindow } from "@tauri-apps/api/window";
import { InstalledApp } from "./types";
import { invoke } from "@tauri-apps/api/core";

export const tauriWindow = getCurrentWindow();

export async function openApp(app: InstalledApp) {
    await invoke("open_windows_app", { path: app.path, kind: app.kind });
    await tauriWindow.hide()
}
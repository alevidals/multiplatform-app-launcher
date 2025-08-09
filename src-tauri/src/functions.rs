use serde::Serialize;
use std::collections::HashSet;
use std::process::Command;
use walkdir::WalkDir;

#[derive(Serialize, Debug)]
pub struct InstalledApp {
    pub name: String,
    pub path: String,
    pub kind: String,
}

fn list_windows_start_menu_apps() -> Vec<InstalledApp> {
    let mut apps = Vec::new();
    let mut seen_names = HashSet::new();

    let global_path = "C:\\ProgramData\\Microsoft\\Windows\\Start Menu\\Programs".to_string();
    let username = std::env::var("USERNAME").unwrap_or_default();
    let user_path = format!(
        "C:\\Users\\{}\\AppData\\Roaming\\Microsoft\\Windows\\Start Menu\\Programs",
        username
    );

    let start_menu_dirs = vec![global_path, user_path];

    for dir in start_menu_dirs {
        for entry in WalkDir::new(&dir).into_iter().flatten() {
            let path = entry.path();

            if path.extension().map_or(false, |ext| ext == "lnk") {
                if let Some(name_osstr) = path.file_stem() {
                    let name = name_osstr.to_string_lossy().to_string();
                    if seen_names.insert(name.clone()) {
                        apps.push(InstalledApp {
                            name,
                            path: path.display().to_string(),
                            kind: "lnk".into(),
                        });
                    }
                }
            }
        }
    }

    apps
}

fn list_uwp_apps() -> Vec<InstalledApp> {
    let output = Command::new("powershell")
        .args(["-Command", "Get-StartApps | ConvertTo-Json"])
        .output();

    let mut apps = Vec::new();

    if let Ok(output) = output {
        if output.status.success() {
            let stdout = String::from_utf8_lossy(&output.stdout);

            #[derive(serde::Deserialize)]
            struct UwpApp {
                Name: String,
                AppID: String,
            }

            let result: Result<Vec<UwpApp>, _> = serde_json::from_str(&stdout);
            if let Ok(apps_list) = result {
                for app in apps_list {
                    apps.push(InstalledApp {
                        name: app.Name,
                        path: app.AppID,
                        kind: "uwp".into(),
                    });
                }
            } else {
                if let Ok(single_app) = serde_json::from_str::<UwpApp>(&stdout) {
                    apps.push(InstalledApp {
                        name: single_app.Name,
                        path: single_app.AppID,
                        kind: "uwp".into(),
                    });
                }
            }
        }
    }

    apps
}

pub fn open_uwp_app(app_user_model_id: &str) -> Result<(), String> {
    std::process::Command::new("explorer")
        .arg(format!("shell:appsFolder\\{}", app_user_model_id))
        .status()
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn list_installed_apps() -> Vec<InstalledApp> {
    let mut apps = Vec::new();

    let mut start_menu_apps = list_windows_start_menu_apps();

    let uwp_apps = list_uwp_apps();

    start_menu_apps.extend(uwp_apps);

    let mut seen_names = HashSet::new();
    for app in start_menu_apps {
        if seen_names.insert(app.name.clone()) {
            apps.push(app);
        }
    }

    apps
}

#[tauri::command]
pub fn open_windows_app(path: String, kind: Option<String>) -> Result<(), String> {
    match kind.as_deref() {
        Some("uwp") => open_uwp_app(&path),
        _ => {
            std::process::Command::new("cmd")
                .args(["/C", "start", "", &path])
                .status()
                .map_err(|e| e.to_string())?;
            Ok(())
        }
    }
}

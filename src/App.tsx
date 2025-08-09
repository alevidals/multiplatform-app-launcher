import { useEffect, useRef, useState } from "react"
import { invoke } from "@tauri-apps/api/core"
import "./App.css"
import { SearchInput } from "./components/search-input"
import { InstalledApp } from "./lib/types"
import { openApp, tauriWindow } from "./lib/tauri"
import { AppGrid } from "./components/app-grid"

tauriWindow.listen("tauri://blur", () => {
  tauriWindow.hide()
})

function App() {
  const [filter, setFilter] = useState("")
  const [installedApps, setInstalledApps] = useState<InstalledApp[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listContainerRef = useRef<HTMLDivElement>(null)

  const filteredApps = installedApps.filter((app) => app.name.toLowerCase().includes(filter.toLowerCase()))

  useEffect(() => {
    async function listInstalledApps() {
      const apps = await invoke<InstalledApp[]>("list_installed_apps")
      setInstalledApps(apps)
    }

    listInstalledApps()

    if (inputRef.current) {
      inputRef.current.focus()
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        e.preventDefault()
        return;
      }

      if (e.key === "Escape") {
        e.preventDefault()
        tauriWindow.hide()
        setFilter("")
        return;
      }

      if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedIndex((prev) => Math.min(prev + 1, filteredApps.length - 1))
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedIndex((prev) => Math.max(prev - 1, 0))
      } else if (e.key === "Enter" && filteredApps[selectedIndex]) {
        openApp(filteredApps[selectedIndex])
        setFilter("")
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [filteredApps, selectedIndex])

  useEffect(() => {
    if (listContainerRef.current && filteredApps.length > 0) {
      const selectedElement = listContainerRef.current.children[selectedIndex] as HTMLElement
      if (selectedElement) {
        selectedElement.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "nearest",
        })
      }
    }
  }, [selectedIndex, filteredApps])

  return (
    <div className="bg-zinc-900 text-white flex flex-col h-[500px] pb-2">
      {/* Search Input */}
      <SearchInput
        inputRef={inputRef}
        filter={filter}
        setFilter={setFilter}
      />

      {/* Apps Grid */}
      <AppGrid
        listContainerRef={listContainerRef}
        filter={filter}
        setFilter={setFilter}
        filteredApps={filteredApps}
        inputRef={inputRef}
        selectedIndex={selectedIndex}
      />
    </div>
  )
}

export default App

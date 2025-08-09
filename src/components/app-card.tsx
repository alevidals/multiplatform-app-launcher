import { InstalledApp } from "../lib/types";
import { openApp } from "../lib/tauri";
import { RefObject } from "react";
import { cn } from "../lib/utilts";

type Props = {
  app: InstalledApp;
  setFilter: (value: string) => void;
  inputRef: RefObject<HTMLInputElement>;
  isSelected: boolean;
};

function getAppInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  return words.length === 1
    ? words[0].slice(0, 2).toUpperCase()
    : words.slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

export function AppCard({ app, setFilter, inputRef, isSelected }: Props) {
  const handleClick = async () => {
    try {
      await openApp(app);
      setFilter("");
      inputRef.current?.focus();
    } catch (error) {
      console.error("Failed to open app:", error);
    }
  };

  return (
    <button
      key={app.name}
      onClick={handleClick}
      tabIndex={-1}
      className={cn(
        "w-full py-3 px-4 rounded-lg text-left transition-all duration-150 flex items-center space-x-4 focus:outline-none focus:ring-0",
        isSelected && "bg-zinc-700"
      )}
    >
      {/* App Icon */}
      <div className="flex-shrink-0">
        <div className="size-8 rounded-xl flex items-center justify-center text-black font-bold text-sm shadow-sm bg-white">
          {getAppInitials(app.name)}
        </div>
      </div>

      {/* App Info */}
      <div className="flex-1 min-w-0">
        <h3 className="text-md text-white truncate transition-colors">
          {app.name}
        </h3>
      </div>

      {/* Arrow Icon */}
      <div className="flex-shrink-0">
        <span className="text-zinc-400 text-sm">Application</span>
      </div>
    </button>
  );
}
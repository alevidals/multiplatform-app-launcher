import { RefObject } from "react";
import { InstalledApp } from "../lib/types";
import { AppCard } from "./app-card";

type Props = {
  listContainerRef: RefObject<HTMLDivElement>;
  filter: string;
  setFilter: (value: string) => void;
  filteredApps: InstalledApp[];
  inputRef: RefObject<HTMLInputElement>;
  selectedIndex: number;
}

export function AppGrid({ listContainerRef, setFilter, filteredApps, inputRef, selectedIndex }: Props) {
  return (
    <div ref={listContainerRef} className="space-y-2 flex-1 min-h-0 overflow-auto no-scrollbar px-2 pt-2">
      {filteredApps.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 mb-2">
            <svg className="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.467-.881-6.08-2.33M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
          </div>
          <p className="text-gray-400">No applications found</p>
        </div>
      ) : (
        filteredApps.map((app, index) => (
          <AppCard
            key={app.name}
            app={app}
            setFilter={setFilter}
            inputRef={inputRef}
            isSelected={index === selectedIndex}
          />
        ))
      )}
    </div>
  )
}
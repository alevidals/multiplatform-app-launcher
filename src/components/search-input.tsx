import { RefObject } from "react"

type Props = {
  inputRef: RefObject<HTMLInputElement>;
  filter: string;
  setFilter: (value: string) => void;
}

export function SearchInput({ inputRef, filter, setFilter }: Props) {
  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="text"
        placeholder="Search applications..."
        className="w-full px-4 py-4 text-lg border-b border-zinc-800 shadow-sm outline-none transition-all duration-200 text-zinc-400 placeholder-zinc-400 tracking-wide"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        tabIndex={0}
      />
    </div>
  )
}
/** Small localStorage flag store used for one-shot celebrations. */
const KEY = "cofri-flags-v1";

type Flags = Record<string, string[]>;

function read(): Flags {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Flags;
  } catch {
    return {};
  }
}

export function hasFlag(bucket: string, id: string) {
  return (read()[bucket] ?? []).includes(id);
}

export function addFlag(bucket: string, id: string) {
  const flags = read();
  const list = flags[bucket] ?? [];
  if (list.includes(id)) return;
  flags[bucket] = [...list, id];
  localStorage.setItem(KEY, JSON.stringify(flags));
}

export function removeFlag(bucket: string, id: string) {
  const flags = read();
  flags[bucket] = (flags[bucket] ?? []).filter((x) => x !== id);
  localStorage.setItem(KEY, JSON.stringify(flags));
}

import type { Notes } from "../model/types";

export function savedStorage(): Notes[] {
    const saved = localStorage.getItem("notes");
    if (!saved) return [];

    const parsed: Notes[] = JSON.parse(saved);
    return parsed.map((item) => ({
        ...item,
        date: item.date ? new Date(item.date) : null
    }))
}

export function updateStorage(notes: Notes[]) {
    const data = JSON.stringify(notes);
    localStorage.setItem("notes", data)
}   
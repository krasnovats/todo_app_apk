import type { Notes } from "../model/types";

export function deleteNote (id: number, notes: Notes[]) {
    return notes.filter(item => item.id !== id);
}
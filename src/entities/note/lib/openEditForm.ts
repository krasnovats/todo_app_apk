import type { Notes } from "../model/types";

export function openEditForm(id: number, notes: Notes[]) {
    return notes.find(item => item.id === id);
}
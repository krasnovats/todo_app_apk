import type { Notes } from "../model/types";

export function saveEditedItem (id: number, notes: Notes[], editNote: string, startDate: Date | null ) {
 return notes.map(item =>id === item.id ? { ...item, note: editNote, date: startDate, isCheckedNote: false } : item
        )
}
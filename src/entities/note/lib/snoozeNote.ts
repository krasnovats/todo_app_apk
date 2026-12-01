import type { Notes } from "../model/types"; 
const ONE_HOUR_MS = 60 * 60 * 1000;

export function snoozeNoteByHour(notes: Notes[], id: number, now: Date = new Date()): Notes[] {
    return notes.map((item) => {
        if (item.id !== id || !item.date) return item;

        const baseTime = Math.max(item.date.getTime(), now.getTime());
        return {
            ...item,
            date: new Date(baseTime + ONE_HOUR_MS),
            isCheckedNote: false,
        };
    });
}
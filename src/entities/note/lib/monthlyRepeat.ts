import type { Notes } from "../model/types";

export function addOneMonthSafe(baseDate: Date): Date {
    const next = new Date(baseDate.getTime());
    const targetMonth = next.getMonth() + 1;
    const targetYear = next.getFullYear() + Math.floor(targetMonth / 12);
    const normalizedMonth = ((targetMonth % 12) + 12) % 12;

    const lastDayOfTargetMonth = new Date(targetYear, normalizedMonth + 1, 0).getDate();
    const safeDay = Math.min(next.getDate(), lastDayOfTargetMonth);

    next.setFullYear(targetYear, normalizedMonth, safeDay);
    return next;
}

export function applyMonthlyRepeatOnToggle(notes: Notes[], id: number): Notes[] {
    return notes.map((item) => {
        if (item.id !== id) return item;

        if (!item.isCheckedNote && item.repeatMonthly && item.date) {
            return {
                ...item,
                date: addOneMonthSafe(item.date),
                isCheckedNote: false,
            };
        }

        return {
            ...item,
            isCheckedNote: !item.isCheckedNote,
        };
    });
}
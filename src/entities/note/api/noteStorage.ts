import { Preferences } from "@capacitor/preferences";
import { Capacitor } from "@capacitor/core";
import type { Notes } from "../model/types";

const STORAGE_KEY = "notes_v1";

type StoredNote = Omit<Notes, "date"> & { date: string | null };

export function readNotesFromStorage(): Notes[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as StoredNote[];
        return parsed.map((item) => ({
            ...item,
            date: item.date ? new Date(item.date) : null,
        }));
    } catch {
        return [];
    }
}

export async function loadNotesFromDevice(): Promise<Notes[]> {
    if (!Capacitor.isNativePlatform()) {
        return readNotesFromStorage();
    }

    const { value } = await Preferences.get({ key: STORAGE_KEY });
    if (!value) return [];

    try {
        const parsed = JSON.parse(value) as StoredNote[];
        return parsed.map((item) => ({
            ...item,
            date: item.date ? new Date(item.date) : null,
        }));
    } catch {
        return [];
    }
}

export async function saveNotesToDevice(notes: Notes[]): Promise<void> {
    const serialized = JSON.stringify(notes);

    try {
        localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
        // игнорируем ошибки доступа к localStorage
    }

    if (Capacitor.isNativePlatform()) {
        await Preferences.set({ key: STORAGE_KEY, value: serialized });
    }
}
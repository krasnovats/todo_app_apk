import { LocalNotifications } from "@capacitor/local-notifications";
import { Capacitor } from "@capacitor/core";
import type { Notes } from "@/entities/note";

function toAndroidIntId(noteId: number): number {
    return Math.abs((noteId ^ (noteId >>> 16)) | 0) || 1;
}

export async function syncNoteNotifications(notes: Notes[]): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;

    let permissions = await LocalNotifications.checkPermissions();
    if (permissions.display !== "granted") {
        permissions = await LocalNotifications.requestPermissions();
        if (permissions.display !== "granted") return;
    }

    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length > 0) {
        await LocalNotifications.cancel({ notifications: pending.notifications });
    }

    const nowMs = Date.now();

    const upcoming = notes
        .filter((item) => !item.isCheckedNote && item.date && item.date.getTime() > nowMs)
        .map((item) => ({
            id: toAndroidIntId(item.id),
            title: "Напоминание",
            body: item.note,
            smallIcon: "ic_stat_reminder", // <-- Вот здесь передаётся имя файла без .png
            schedule: { at: item.date as Date, allowWhileIdle: true },
        }));

    if (upcoming.length > 0) {
        await LocalNotifications.schedule({ notifications: upcoming });
    }
}
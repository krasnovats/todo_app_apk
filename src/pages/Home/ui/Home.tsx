import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";
import { DateTimePicker } from "@/features/note-date-time/ui/DateTimePicker";
import { Check, Clock, PenLine, Plus, Repeat, Trash } from "lucide-react";
import {
    type Notes,
    savedStorage,
    updateStorage,
    deleteNote,
    saveEditedItem,
    openEditForm,
    snoozeNoteByHour,
    applyMonthlyRepeatOnToggle,
} from "@/entities/note";
import { loadNotesFromDevice, saveNotesToDevice } from "@/entities/note/api/noteStorage";
import { syncNoteNotifications } from "@/features/note-notifications/lib/scheduleNotifications";

const pluralize = (n: number) => {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return "напоминание";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return "напоминания";
    return "напоминаний";
};

const Switch = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
    <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label="Повторять каждый месяц"
        onClick={() => onChange(!checked)}
        className="ios-switch"
    />
);

export const Home = () => {
    const [notes, setNotes] = useState<Notes[]>(() => savedStorage());
    const [now, setNow] = useState(() => Date.now());

    // Одна форма для создания и редактирования
    const [isVisible, setIsVisible] = useState(false);
    const [isEditingId, setIsEditingId] = useState<number | null>(null);
    const [note, setNote] = useState("");
    const [startDate, setStartDate] = useState<Date | null>(new Date());
    const [repeatMonthly, setRepeatMonthly] = useState(false);
    const [isHydrated, setIsHydrated] = useState(false);

    const inputRef = useRef<HTMLInputElement>(null);
    const isSheetOpen = isVisible || isEditingId !== null;

    const closeSheet = useCallback(() => {
        setIsVisible(false);
        setIsEditingId(null);
    }, []);

    useEffect(() => {
        let cancelled = false;

        loadNotesFromDevice().then((loaded) => {
            if (cancelled) return;
            if (loaded.length > 0) {
                setNotes(loaded);
            }
            setIsHydrated(true);
        });

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        if (!isHydrated) return;
        void saveNotesToDevice(notes);
        void syncNoteNotifications(notes);
    }, [notes, isHydrated]);

    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 60_000);
        return () => window.clearInterval(timer);
    }, []);

    useEffect(() => {
        updateStorage(notes);
    }, [notes]);

    useEffect(() => {
        if (!isSheetOpen) return;

        inputRef.current?.focus();

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") closeSheet();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isSheetOpen, closeSheet]);

    const openNew = () => {
        setNote("");
        setStartDate(new Date());
        setRepeatMonthly(false);
        setIsEditingId(null);
        setIsVisible(true);
    };

    const openEdit = (id: number) => {
        const found = openEditForm(id, notes);
        if (!found) return;
        setNote(found.note);
        setStartDate(found.date);
        setRepeatMonthly(Boolean(found.repeatMonthly));
        setIsVisible(false);
        setIsEditingId(id);
    };

    const submit = () => {
        const text = note.trim();
        if (!text) {
            toast.error("Введите текст напоминания");
            inputRef.current?.focus();
            return;
        }
        if (!startDate) {
            toast.error("Выберите дату и время");
            return;
        }

        if (isEditingId !== null) {
            const updated = saveEditedItem(isEditingId, notes, text, startDate).map((n) =>
                n.id === isEditingId ? { ...n, repeatMonthly } : n
            );
            setNotes(updated);
            toast.success("Изменения сохранены");
        } else {
            const newNote: Notes = {
                id: Date.now(),
                date: startDate,
                note: text,
                isCheckedNote: false,
                repeatMonthly,
            };
            setNotes((prev) => [...prev, newNote]);
            toast.success("Напоминание добавлено");
        }
        closeSheet();
    };

    const toggleDone = (id: number) => {
        const target = notes.find((n) => n.id === id);
        setNotes((prev) => applyMonthlyRepeatOnToggle(prev, id));
        if (target && !target.isCheckedNote && target.repeatMonthly) {
            toast.success("Перенесено на следующий месяц");
        }
    };

    return (
        <div className="ios-page">
            <div className="mx-auto max-w-md px-4 pt-14">
                <header className="mb-6 px-1">
                    <h1 className="ios-title">Напоминания</h1>
                    <p className="ios-caption">
                        {notes.length} {pluralize(notes.length)}
                    </p>
                </header>

                {notes.length === 0 ? (
                    <div className="ios-empty">
                        <p className="font-semibold">Пока пусто</p>
                        <p className="ios-caption mt-1">
                            Нажмите «+», чтобы добавить первое напоминание
                        </p>
                    </div>
                ) : (
                    <ul className="ios-group">
                        {notes.map((i) => {
                            const isOverdue = !i.isCheckedNote && !!i.date && i.date.getTime() < now;
                            const doneLabel = i.isCheckedNote ? "Вернуть в работу" : "Выполнено";

                            return (
                                <li key={i.id} className="ios-row">
                                    <button
                                        type="button"
                                        title={doneLabel}
                                        aria-label={doneLabel}
                                        aria-pressed={i.isCheckedNote}
                                        onClick={() => toggleDone(i.id)}
                                        className="ios-check"
                                    >
                                        <Check size={15} strokeWidth={3} />
                                    </button>

                                    <div className="min-w-0 flex-1">
                                        <p className="ios-row-title" data-done={i.isCheckedNote}>
                                            {i.note}
                                        </p>
                                        <div className="ios-row-meta" data-overdue={isOverdue}>
                                            {i.date && (
                                                <span>
                                                    {i.date.toLocaleString("ru-RU", {
                                                        day: "numeric",
                                                        month: "short",
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                    })}
                                                </span>
                                            )}
                                            {i.repeatMonthly && (
                                                <span className="inline-flex items-center gap-1">
                                                    <Repeat size={11} />
                                                    ежемесячно
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center">
                                        <button
                                            type="button"
                                            disabled={i.isCheckedNote}
                                            title="Отложить на 1 час"
                                            aria-label="Отложить на 1 час"
                                            onClick={() => {
                                                setNotes((prev) => snoozeNoteByHour(prev, i.id));
                                                toast.success("Отложено на 1 час");
                                            }}
                                            className="ios-icon-btn"
                                        >
                                            <Clock size={18} />
                                        </button>
                                        <button
                                            type="button"
                                            disabled={i.isCheckedNote}
                                            title="Редактировать"
                                            aria-label="Редактировать"
                                            onClick={() => openEdit(i.id)}
                                            className="ios-icon-btn"
                                        >
                                            <PenLine size={18} />
                                        </button>
                                        <button
                                            type="button"
                                            title="Удалить"
                                            aria-label="Удалить"
                                            onClick={() => setNotes(deleteNote(i.id, notes))}
                                            className="ios-icon-btn-danger"
                                        >
                                            <Trash size={18} />
                                        </button>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>

            {!isSheetOpen && (
                <button
                    type="button"
                    onClick={openNew}
                    aria-label="Добавить напоминание"
                    title="Добавить напоминание"
                    className="ios-fab"
                >
                    <Plus size={28} strokeWidth={2.2} />
                </button>
            )}

            {isSheetOpen && (
                <div
                    role="presentation"
                    className="ios-scrim"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) closeSheet();
                    }}
                >
                    <div role="dialog" aria-modal="true" className="ios-sheet">
                        <div className="ios-sheet-header">
                            <button
                                type="button"
                                onClick={closeSheet}
                                className="ios-action justify-self-start"
                            >
                                Отмена
                            </button>
                            <span className="ios-sheet-title">
                                {isEditingId !== null ? "Изменить" : "Новое"}
                            </span>
                            <button
                                type="button"
                                onClick={submit}
                                disabled={!note.trim()}
                                className="ios-action justify-self-end font-semibold"
                            >
                                {isEditingId !== null ? "Готово" : "Добавить"}
                            </button>
                        </div>

                        <div className="space-y-3">
                            <div className="ios-field">
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") submit();
                                    }}
                                    placeholder="Что напомнить?"
                                    className="ios-input"
                                />
                            </div>

                            <div className="ios-field p-1">
                                <DateTimePicker value={startDate} onChange={setStartDate} />
                            </div>

                            <div className="ios-field flex items-center justify-between px-4 py-2.5">
                                <span>Повторять каждый месяц</span>
                                <Switch checked={repeatMonthly} onChange={setRepeatMonthly} />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
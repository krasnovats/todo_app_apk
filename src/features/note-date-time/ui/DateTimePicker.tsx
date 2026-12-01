import React, { useState } from "react";
import {
  applyDateToDateTime,
  applyTimeToDateTime,
  formatDateInput,
  formatTimeInput,
  formatTimeLabel,
} from "@/entities/note/lib/dateTime";

interface DateTimePickerProps {
  value: Date | null;
  onChange: (date: Date | null) => void;
}

const QUICK_TIMES = [
  { label: "09:00", hours: 9, minutes: 0 },
  { label: "12:00", hours: 12, minutes: 0 },
  { label: "18:00", hours: 18, minutes: 0 },
];

export const DateTimePicker: React.FC<DateTimePickerProps> = ({
  value,
  onChange,
}) => {
  const [isTimeOpen, setIsTimeOpen] = useState(false);

  const handleQuickTime = (hours: number, minutes: number) => {
    onChange(applyTimeToDateTime(value, hours, minutes));
    setIsTimeOpen(false);
  };

  const handleCustomTime = (timeString: string) => {
    if (!timeString) return;
    const [hours, minutes] = timeString.split(":").map(Number);
    if (Number.isNaN(hours) || Number.isNaN(minutes)) return;
    onChange(applyTimeToDateTime(value, hours, minutes));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2.5">
        <input
          type="date"
          value={formatDateInput(value)}
          onChange={(e) => onChange(applyDateToDateTime(value, e.target.value))}
          className="flex-1 rounded-xl bg-neutral-100 px-3 py-2 text-[13px] text-neutral-700 focus:outline-none focus:ring-2 focus:ring-neutral-700"
        />

        <button
          type="button"
          onClick={() => setIsTimeOpen((prev) => !prev)}
          className="rounded-xl bg-neutral-100 px-3.5 py-2 text-[13px] font-medium text-neutral-700 hover:bg-neutral-200 active:scale-95 transition"
        >
          {formatTimeLabel(value)}
        </button>
      </div>

      {isTimeOpen && (
        <div className="rounded-xl bg-neutral-100 p-3 flex flex-wrap items-center gap-2">
          {QUICK_TIMES.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleQuickTime(item.hours, item.minutes)}
              className="rounded-lg bg-white px-2.5 py-1 text-[12px] font-medium text-neutral-700 hover:bg-neutral-200 transition"
            >
              {item.label}
            </button>
          ))}

          <input
            type="time"
            value={formatTimeInput(value)}
            onChange={(e) => handleCustomTime(e.target.value)}
            className="ml-auto rounded-lg bg-white px-2.5 py-1 text-[12px] text-neutral-700 focus:outline-none focus:ring-2 focus:ring-neutral-700"
          />
        </div>
      )}
    </div>
  );
};
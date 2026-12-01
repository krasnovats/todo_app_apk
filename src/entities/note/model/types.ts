export interface Notes {
        id: number,
        date: Date | null,
        note: string,
        isCheckedNote: boolean,
        repeatMonthly?: boolean;
        notification?: number
    }
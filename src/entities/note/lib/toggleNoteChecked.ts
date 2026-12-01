import type { Notes } from "../model/types";

 export function toggledNoteChecked(id: number, notes: Notes[]){
       return (notes.map(item => id === item.id ? { ...item, isCheckedNote: !item.isCheckedNote } : item));
    }
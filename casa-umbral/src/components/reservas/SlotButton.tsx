'use client';

import type { AvailableSlot } from '@/actions/public-reservations';
import { AREA_LABELS } from '@/lib/admin-constants';

interface SlotButtonProps {
  slot: AvailableSlot;
  selected: boolean;
  onSelect: (slot: AvailableSlot) => void;
}

export function SlotButton({ slot, selected, onSelect }: SlotButtonProps) {
  return (
    <label
      className={[
        'flex min-h-[60px] w-full flex-col items-start justify-center rounded-xl border px-4 py-3 text-left',
        'transition-[background-color,border-color,transform] duration-200 ease-[var(--ease-umbral)]',
        'active:scale-[0.98] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ember cursor-pointer',
        selected
          ? 'border-ember bg-ember/10 text-ink ring-1 ring-ember'
          : 'border-ink/15 bg-white text-ink hover:border-ember/50 hover:bg-paper-warm/60',
      ].join(' ')}
    >
      <input
        type="radio"
        name="slotTime"
        value={slot.slotTime}
        checked={selected}
        onChange={() => onSelect(slot)}
        className="sr-only"
      />
      <span className="title-2 tabular-nums font-semibold text-ink">
        {slot.timeLabel}
      </span>
      <span className="mt-0.5 caption-2 text-stone">
        {slot.tableCode === 'MANUAL'
          ? 'Confirmación manual por el restaurante'
          : `${AREA_LABELS[slot.tableArea]} · Mesa ${slot.tableCode} (cap. ${slot.tableCapacity})`}
      </span>
    </label>
  );
}

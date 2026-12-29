'use client';

import { useState } from 'react';
import { Button, Empty, Failure, Loading } from '@/components/ui';
import type { Resource, Slot } from '@/lib/api/types';
import { addDays, formatDate, formatDay, formatTime, today } from '@/lib/format';
import { t } from '@/lib/i18n';
import { useAvailability } from './hooks';

/** Unavailable slots stay visible but cannot be picked (CL-03). */
export function SlotGrid({
  slots,
  timeZone,
  selected,
  onSelect,
}: {
  slots: Slot[];
  timeZone: string;
  selected: string | null;
  onSelect: (slot: Slot) => void;
}) {
  if (slots.length === 0) return <Empty>{t.resource.noSlot}</Empty>;

  const hour = (slot: Slot) => Number(formatTime(slot.starts_at, timeZone).slice(0, 2));
  const periods = [
    { title: t.resource.morning, items: slots.filter((s) => hour(s) < 12) },
    { title: t.resource.afternoon, items: slots.filter((s) => hour(s) >= 12 && hour(s) < 18) },
    { title: t.resource.evening, items: slots.filter((s) => hour(s) >= 18) },
  ].filter((period) => period.items.length > 0);

  return (
    <div className="space-y-3">
      {periods.map((period) => (
        <div key={period.title} className="space-y-2">
          <h3 className="text-sm font-bold text-muted">{period.title}</h3>
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {period.items.map((slot) => {
              const time = formatTime(slot.starts_at, timeZone);
              return (
                <li key={slot.starts_at}>
                  <button
                    type="button"
                    disabled={!slot.available}
                    aria-pressed={selected === slot.starts_at}
                    aria-label={slot.available ? time : `${time}, ${t.resource.unavailable}`}
                    onClick={() => onSelect(slot)}
                    className={`min-h-11 w-full rounded-md border px-2 ${
                      selected === slot.starts_at
                        ? 'border-accent bg-accent text-on-accent'
                        : 'border-secondary/50 hover:bg-secondary/10'
                    } disabled:cursor-not-allowed disabled:line-through disabled:opacity-50`}
                  >
                    {time}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function DaySlotPicker({
  resource,
  partySize,
  initialDate,
  selected,
  onSelect,
}: {
  resource: Resource;
  partySize: number;
  initialDate?: string;
  selected: string | null;
  onSelect: (slot: Slot | null) => void;
}) {
  const timeZone = resource.establishment.timezone;
  const first = today(timeZone);
  const start = initialDate && initialDate >= first ? initialDate : first;
  const [weekStart, setWeekStart] = useState(start);
  const [date, setDate] = useState(start);
  const availability = useAvailability(resource.id, date, date, partySize);

  const pickDate = (value: string) => {
    setDate(value);
    onSelect(null);
  };
  const move = (days: number) => {
    const next = addDays(weekStart, days) < first ? first : addDays(weekStart, days);
    setWeekStart(next);
    pickDate(next);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="secondary"
            aria-label={t.resource.previousWeek}
            disabled={weekStart <= first}
            onClick={() => move(-7)}
          >
            ‹
          </Button>
          <p className="font-medium">{formatDate(`${date}T12:00:00Z`, 'UTC')}</p>
          <Button variant="secondary" aria-label={t.resource.nextWeek} onClick={() => move(7)}>
            ›
          </Button>
        </div>
        <ul className="grid grid-cols-4 gap-1 sm:grid-cols-7">
          {Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)).map((day) => {
            const label = formatDay(day);
            return (
              <li key={day}>
                <button
                  type="button"
                  aria-pressed={day === date}
                  onClick={() => pickDate(day)}
                  className={`min-h-11 w-full rounded-xl border py-1 text-sm ${
                    day === date ? 'border-accent bg-accent text-on-accent' : 'border-muted/40 hover:bg-surface'
                  }`}
                >
                  <span className="block">{label.weekday}</span>
                  <span className="block text-base font-bold">{label.day}</span>
                  <span className="block">{label.month}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      {availability.isPending && <Loading />}
      {availability.error && <Failure error={availability.error} retry={() => void availability.refetch()} />}
      {availability.data && (
        <SlotGrid slots={availability.data} timeZone={timeZone} selected={selected} onSelect={onSelect} />
      )}
    </div>
  );
}

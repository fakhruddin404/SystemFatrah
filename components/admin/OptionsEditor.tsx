'use client';

import { useState } from 'react';
import { inputClass } from '@/components/admin/Field';

export interface OptionDraft {
  id: string | null;
  label: string;
  /** Empty string means "use the product price". */
  price: string;
}

let nextKey = 0;
const newKey = () => `option-${nextKey++}`;

/**
 * Edits a product's options: any choices the customer picks from, such as sizes (S, M, L) or
 * materials (Kain Batik, Kain Pelikat). An empty list means there is nothing to choose.
 * Serialises the rows into a hidden `options` field (JSON) read by the Server Action.
 */
export default function OptionsEditor({
  initial,
  error,
}: {
  initial: OptionDraft[];
  error?: string;
}) {
  const [rows, setRows] = useState(() => initial.map((s) => ({ ...s, key: newKey() })));

  const update = (key: string, patch: Partial<OptionDraft>) =>
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  const json = JSON.stringify(
    rows.map((r, index) => ({
      id: r.id,
      label: r.label,
      priceOverrideMyr: r.price.trim() === '' ? null : Number(r.price),
      sortOrder: index,
    }))
  );

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium text-midnight">Options</legend>
      <p className="text-xs text-steel">
        Add any choices customers pick from, for example S, M, L or Kain Batik, Kain Pelikat. Leave empty if there is nothing to choose. Add a price only when an option costs different from the product price.
      </p>
      <input type="hidden" name="options" value={json} />

      {rows.map((row) => (
        <div key={row.key} className="flex flex-wrap items-center gap-3">
          <input
            aria-label="Option label"
            placeholder="Kain Pelikat"
            value={row.label}
            maxLength={40}
            onChange={(e) => update(row.key, { label: e.target.value })}
            className={`${inputClass} !w-40`}
          />
          <input
            aria-label="Option price override (RM)"
            placeholder="Same as product"
            inputMode="decimal"
            value={row.price}
            onChange={(e) => update(row.key, { price: e.target.value })}
            className={`${inputClass} !w-44`}
          />
          <button
            type="button"
            onClick={() => setRows((prev) => prev.filter((r) => r.key !== row.key))}
            className="text-sm text-danger underline underline-offset-2"
          >
            Remove
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={() => setRows((prev) => [...prev, { key: newKey(), id: null, label: '', price: '' }])}
        className="border border-midnight px-4 py-2 text-sm font-medium hover:bg-deep hover:text-mist transition-colors"
      >
        + Add option
      </button>

      {error ? (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

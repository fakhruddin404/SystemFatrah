import type { ReactNode } from 'react';

export const inputClass =
  'w-full border border-steel bg-mist px-3 py-2.5 text-sm text-midnight focus:border-silver focus:outline-none';

/** Label + control + hint/error wrapper used by the admin forms. */
export default function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-midnight">
        {label}
      </label>
      {children}
      {hint && !error ? <p className="text-xs text-steel">{hint}</p> : null}
      {error ? (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

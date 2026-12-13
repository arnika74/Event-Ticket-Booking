import type { FormEvent } from 'react';
import type { Filters } from '../types';

const input = 'mt-1 w-full rounded-lg border border-slate-300 bg-white p-2';
const fields = [
  ['name', 'Name', 'text'], ['venue', 'Venue', 'text'],
  ['from', 'From date', 'date'], ['to', 'To date', 'date'],
  ['minPrice', 'Min price (₹)', 'number'], ['maxPrice', 'Max price (₹)', 'number'],
];

export default function SearchFilters({ onSearch }: { onSearch: (filters: Filters) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(Object.fromEntries(new FormData(event.currentTarget)) as Filters);
  }

  return (
    <form onSubmit={submit} onReset={() => onSearch({})}
      className="my-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {fields.map(([name, label, type]) => (
        <label key={name} className="text-sm">{label}
          <input name={name} type={type} min={type === 'number' ? 0 : undefined} className={input} />
        </label>
      ))}
      <label className="text-sm">Category
        <select name="category" className={input}>
          <option value="">All</option>
          {['concert', 'conference', 'sports', 'theatre'].map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <div className="flex items-end gap-2">
        <button className="rounded-lg bg-indigo-600 px-4 py-2 text-white">Search</button>
        <button type="reset" className="rounded-lg border px-4 py-2">Clear</button>
      </div>
    </form>
  );
}
'use client';

import { GroupMember } from '@/lib/types';
import { FilterState } from '@/app/dashboard/groups/[id]/page';
import { X, SlidersHorizontal } from 'lucide-react';

interface Props {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  members: GroupMember[];
  categories: string[];
}

export default function ExpenseFilters({ filters, onChange, members, categories }: Props) {
  const set = (key: keyof FilterState, value: string) =>
    onChange({ ...filters, [key]: value });

  const hasActiveFilters = Object.values(filters).some((v) => v !== '');

  const clearAll = () =>
    onChange({ payerId: '', dateFrom: '', dateTo: '', category: '', amountMin: '', amountMax: '', search: '' });

  return (
    <div className="bg-white border border-slate-100 rounded-xl p-4 sticky top-8 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <SlidersHorizontal className="w-4 h-4" />
          Filters
        </div>
        {hasActiveFilters && (
          <button
            onClick={clearAll}
            className="text-xs text-slate-400 hover:text-slate-700 flex items-center gap-1 transition"
          >
            <X className="w-3 h-3" />
            Clear
          </button>
        )}
      </div>

      {/* Search */}
      <div>
        <label className="text-xs font-medium text-slate-500 mb-1 block">Search</label>
        <input
          type="text"
          value={filters.search}
          onChange={(e) => set('search', e.target.value)}
          placeholder="Search description or notes..."
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
        />
      </div>

      {/* Person */}
      <div>
        <label className="text-xs font-medium text-slate-500 mb-1 block">Person</label>
        <select
          value={filters.payerId}
          onChange={(e) => set('payerId', e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-300"
        >
          <option value="">All members</option>
          {members.map((m) => (
            <option key={m.user_id} value={m.user_id}>
              {m.profile?.full_name || m.profile?.email || m.user_id}
            </option>
          ))}
        </select>
      </div>

      {/* Category */}
      <div>
        <label className="text-xs font-medium text-slate-500 mb-1 block">Category</label>
        <select
          value={filters.category}
          onChange={(e) => set('category', e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-300"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Date Range */}
      <div>
        <label className="text-xs font-medium text-slate-500 mb-1 block">Date From</label>
        <input
          type="date"
          value={filters.dateFrom}
          onChange={(e) => set('dateFrom', e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
        />
      </div>
      <div>
        <label className="text-xs font-medium text-slate-500 mb-1 block">Date To</label>
        <input
          type="date"
          value={filters.dateTo}
          onChange={(e) => set('dateTo', e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
        />
      </div>

      {/* Amount Range */}
      <div>
        <label className="text-xs font-medium text-slate-500 mb-1 block">Min Amount ($)</label>
        <input
          type="number"
          value={filters.amountMin}
          onChange={(e) => set('amountMin', e.target.value)}
          placeholder="0"
          min="0"
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
        />
      </div>
      <div>
        <label className="text-xs font-medium text-slate-500 mb-1 block">Max Amount ($)</label>
        <input
          type="number"
          value={filters.amountMax}
          onChange={(e) => set('amountMax', e.target.value)}
          placeholder="Any"
          min="0"
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
        />
      </div>

      {/* Active filters count */}
      {hasActiveFilters && (
        <div className="bg-amber-50 border border-amber-200 text-amber-700 text-xs px-3 py-1.5 rounded-lg text-center">
          {Object.values(filters).filter((v) => v !== '').length} filter(s) active
        </div>
      )}
    </div>
  );
}

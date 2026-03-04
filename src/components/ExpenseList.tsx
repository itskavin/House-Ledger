'use client';

import { useState } from 'react';
import { Expense } from '@/lib/types';
import { dbOperations } from '@/lib/db';
import { Receipt, Trash2, Pencil, ChevronDown, ChevronUp, Image as ImageIcon } from 'lucide-react';
import EditExpenseModal from './EditExpenseModal';

interface Props {
  expenses: Expense[];
  loading: boolean;
  currentUserId?: string;
  categories: string[];
  onDelete: (id: string) => void;
  onUpdate: (expense: Expense) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  Foundation: 'bg-stone-100 text-stone-700',
  Framing: 'bg-orange-100 text-orange-700',
  Roofing: 'bg-red-100 text-red-700',
  Electrical: 'bg-yellow-100 text-yellow-700',
  Plumbing: 'bg-blue-100 text-blue-700',
  Insulation: 'bg-cyan-100 text-cyan-700',
  Drywall: 'bg-slate-100 text-slate-700',
  Flooring: 'bg-amber-100 text-amber-700',
  Painting: 'bg-purple-100 text-purple-700',
  'Windows & Doors': 'bg-teal-100 text-teal-700',
  Landscaping: 'bg-green-100 text-green-700',
  Labour: 'bg-indigo-100 text-indigo-700',
  Materials: 'bg-lime-100 text-lime-700',
  Equipment: 'bg-rose-100 text-rose-700',
  'Permits & Fees': 'bg-fuchsia-100 text-fuchsia-700',
  Other: 'bg-gray-100 text-gray-600',
};

export default function ExpenseList({
  expenses,
  loading,
  currentUserId,
  categories,
  onDelete,
  onUpdate,
}: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this expense?')) return;
    setDeleting(id);
    try {
      await dbOperations.deleteExpense(id);
      onDelete(id);
    } catch (err: any) {
      alert(err.message || 'Failed to delete expense');
    } finally {
      setDeleting(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white border border-slate-100 rounded-xl p-4 animate-pulse h-16" />
        ))}
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="bg-white border border-slate-100 rounded-xl flex flex-col items-center justify-center py-20 text-center">
        <Receipt className="w-8 h-8 text-slate-200 mb-3" />
        <p className="text-slate-500 font-medium">No expenses found</p>
        <p className="text-slate-400 text-sm mt-1">Try adjusting your filters or add a new expense</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-2">
        <p className="text-xs text-slate-400 px-1 mb-3">
          {expenses.length} expense{expenses.length !== 1 ? 's' : ''}
        </p>
        {expenses.map((expense) => {
          const isOwn = expense.payer_id === currentUserId;
          const isExpanded = expanded === expense.id;
          const photos = (expense as any).photos as { photo_url: string }[] | undefined;

        return (
          <div
            key={expense.id}
            className="bg-white border border-slate-100 rounded-xl overflow-hidden hover:border-slate-200 transition"
          >
            <div
              className="flex items-center gap-3 p-4 cursor-pointer"
              onClick={() => setExpanded(isExpanded ? null : expense.id)}
            >
              {/* Category badge */}
              <span
                className={`text-xs font-medium px-2.5 py-1 rounded-full flex-shrink-0 ${
                  CATEGORY_COLORS[expense.category] || CATEGORY_COLORS.Other
                }`}
              >
                {expense.category}
              </span>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">{expense.description}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-xs text-slate-400">
                    {(expense as any).payer?.full_name || (expense as any).payer?.email || 'Unknown'}
                  </p>
                  <span className="text-slate-200">·</span>
                  <p className="text-xs text-slate-400">
                    {new Date(expense.date).toLocaleDateString('en', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>

              {/* Amount */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <p className="font-semibold text-slate-900">
                  ${expense.amount.toLocaleString('en', { minimumFractionDigits: 2 })}
                </p>
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </div>
            </div>

            {/* Expanded details */}
            {isExpanded && (
              <div className="border-t border-slate-100 px-4 py-3 bg-slate-50">
                {expense.notes && (
                  <p className="text-sm text-slate-600 mb-3">
                    <span className="font-medium text-slate-500">Notes: </span>
                    {expense.notes}
                  </p>
                )}
                {photos && photos.length > 0 && (
                  <div className="flex gap-2 mb-3 flex-wrap">
                    {photos.map((p, i) => (
                      <a
                        key={i}
                        href={p.photo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-16 h-16 border border-slate-200 rounded-lg overflow-hidden bg-white flex items-center justify-center hover:opacity-80 transition"
                      >
                        <img
                          src={p.photo_url}
                          alt="Receipt"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </a>
                    ))}
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    {photos && photos.length > 0 && (
                      <span className="flex items-center gap-1">
                        <ImageIcon className="w-3 h-3" />
                        {photos.length} receipt{photos.length !== 1 ? 's' : ''}
                      </span>
                    )}
                    <span>Added {new Date(expense.created_at).toLocaleDateString()}</span>
                  </div>
                  {isOwn && (
                    <div className="flex items-center gap-3">
                      <button
                        onClick={(e) => { e.stopPropagation(); setEditingExpense(expense); }}
                        className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(expense.id); }}
                        disabled={deleting === expense.id}
                        className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 transition disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {deleting === expense.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>

      {editingExpense && (
        <EditExpenseModal
          expense={editingExpense}
          categories={categories}
          onClose={() => setEditingExpense(null)}
          onUpdated={(updated) => {
            onUpdate(updated);
            setEditingExpense(null);
          }}
        />
      )}
    </>
  );
}

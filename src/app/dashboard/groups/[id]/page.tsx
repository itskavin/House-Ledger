'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { dbOperations } from '@/lib/db';
import { Group, Expense, GroupMember } from '@/lib/types';
import ExpenseList from '@/components/ExpenseList';
import ExpenseFilters from '@/components/ExpenseFilters';
import AddExpenseModal from '@/components/AddExpenseModal';
import InviteModal from '@/components/InviteModal';
import { PlusCircle, Users, Share2 } from 'lucide-react';

export type FilterState = {
  payerId: string;
  dateFrom: string;
  dateTo: string;
  category: string;
  amountMin: string;
  amountMax: string;
  search: string;
};

const EXPENSE_CATEGORIES = [
  'Foundation', 'Framing', 'Roofing', 'Electrical', 'Plumbing',
  'Insulation', 'Drywall', 'Flooring', 'Painting', 'Windows & Doors',
  'Landscaping', 'Labour', 'Materials', 'Equipment', 'Permits & Fees', 'Other',
];

export default function GroupPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'expenses' | 'summary'>('expenses');
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    payerId: '',
    dateFrom: '',
    dateTo: '',
    category: '',
    amountMin: '',
    amountMax: '',
    search: '',
  });

  const loadingRef = useRef(false);

  const loadData = useCallback(async () => {
    if (!id || loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    try {
      const [g, m, e] = await Promise.all([
        dbOperations.getGroupById(id),
        dbOperations.getGroupMembers(id),
        dbOperations.getGroupExpenses(id),
      ]);
      setGroup(g);
      setMembers(m);
      setExpenses(e);
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredExpenses = expenses.filter((exp) => {
    if (filters.payerId && exp.payer_id !== filters.payerId) return false;
    if (filters.dateFrom && new Date(exp.date) < new Date(filters.dateFrom)) return false;
    if (filters.dateTo && new Date(exp.date) > new Date(filters.dateTo + 'T23:59:59')) return false;
    if (filters.category && exp.category !== filters.category) return false;
    if (filters.amountMin && exp.amount < parseFloat(filters.amountMin)) return false;
    if (filters.amountMax && exp.amount > parseFloat(filters.amountMax)) return false;
    if (
      filters.search &&
      !exp.description.toLowerCase().includes(filters.search.toLowerCase()) &&
      !(exp.notes || '').toLowerCase().includes(filters.search.toLowerCase())
    )
      return false;
    return true;
  });

  const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  const myExpenses = filteredExpenses
    .filter((e) => e.payer_id === user?.id)
    .reduce((sum, e) => sum + e.amount, 0);

  // All-time totals for summary tab (unfiltered)
  const totalAllExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const categoryBreakdown = EXPENSE_CATEGORIES
    .map((cat) => ({
      category: cat,
      total: expenses.filter((e) => e.category === cat).reduce((sum, e) => sum + e.amount, 0),
      count: expenses.filter((e) => e.category === cat).length,
    }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.total - a.total);

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            {loading ? (
              <div className="h-7 w-48 bg-slate-100 animate-pulse rounded" />
            ) : (
              <h1 className="text-2xl font-bold text-slate-900">{group?.name}</h1>
            )}
            {group?.description && (
              <p className="text-slate-500 text-sm mt-1">{group.description}</p>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowInvite(true)}
              className="text-sm border border-slate-200 px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-50 flex items-center gap-2 transition"
            >
              <Share2 className="w-4 h-4" />
              Invite
            </button>
            <button
              onClick={() => setShowAddExpense(true)}
              className="text-sm bg-slate-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-slate-700 transition"
            >
              <PlusCircle className="w-4 h-4" />
              Add Expense
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white border border-slate-100 rounded-xl p-4">
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-1">Total Expenses</p>
            <p className="text-2xl font-bold text-slate-900">
              ${totalExpenses.toLocaleString('en', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-white border border-slate-100 rounded-xl p-4">
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-1">My Contribution</p>
            <p className="text-2xl font-bold text-slate-900">
              ${myExpenses.toLocaleString('en', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-white border border-slate-100 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-3 h-3 text-slate-400" />
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">Members</p>
            </div>
            <p className="text-2xl font-bold text-slate-900">{members.length}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 mb-6">
          {(['expenses', 'summary'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 text-sm font-medium capitalize border-b-2 transition ${
                activeTab === tab
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab === 'summary' ? (
                <span className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  Summary
                </span>
              ) : (
                'Expenses'
              )}
            </button>
          ))}
        </div>

        {activeTab === 'expenses' ? (
          <div className="flex gap-5">
            {/* Filters sidebar */}
            <div className="w-64 flex-shrink-0">
              <ExpenseFilters
                filters={filters}
                onChange={setFilters}
                members={members}
                categories={EXPENSE_CATEGORIES}
              />
            </div>
            {/* Expense list */}
            <div className="flex-1 min-w-0">
              {/* Filtered total */}
              {filteredExpenses.length > 0 && (
                <div className="flex items-center justify-between bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 mb-4">
                  <span className="text-sm text-slate-500">
                    {filteredExpenses.length} expense{filteredExpenses.length !== 1 ? 's' : ''} shown
                  </span>
                  <span className="text-base font-bold text-slate-900">
                    Total: ${totalExpenses.toLocaleString('en', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              )}
              <ExpenseList
                expenses={filteredExpenses}
                loading={loading}
                currentUserId={user?.id}
                categories={EXPENSE_CATEGORIES}
                onDelete={(deletedId) => setExpenses((prev) => prev.filter((e) => e.id !== deletedId))}
                onUpdate={(updated) => setExpenses((prev) => prev.map((e) => e.id === updated.id ? { ...e, ...updated } : e))}
              />
            </div>
          </div>
        ) : (
          /* Summary tab */
          <div className="max-w-2xl space-y-6">
            {/* Per-member breakdown */}
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">Member Contributions</h3>
              <div className="bg-white border border-slate-100 rounded-xl overflow-hidden divide-y divide-slate-100">
                {members.length === 0 ? (
                  <p className="text-slate-400 text-sm p-4">No members yet</p>
                ) : (
                  members.map((m) => {
                    const memberTotal = expenses
                      .filter((e) => e.payer_id === m.user_id)
                      .reduce((sum, e) => sum + e.amount, 0);
                    const expenseCount = expenses.filter((e) => e.payer_id === m.user_id).length;
                    const pct = totalAllExpenses > 0 ? (memberTotal / totalAllExpenses) * 100 : 0;
                    const initials = (m.profile?.full_name || m.profile?.email || '?')
                      .split(' ')
                      .map((n: string) => n[0])
                      .join('')
                      .toUpperCase()
                      .slice(0, 2);
                    return (
                      <div key={m.user_id} className="px-4 py-3">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                              <span className="text-amber-600 text-xs font-semibold">{initials}</span>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-slate-800">
                                {m.profile?.full_name || m.profile?.email || 'Unknown'}
                                {m.user_id === user?.id && <span className="text-slate-400 ml-1 text-xs">(you)</span>}
                              </p>
                              <p className="text-xs text-slate-400">{expenseCount} expense{expenseCount !== 1 ? 's' : ''}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-slate-900">
                              ${memberTotal.toLocaleString('en', { minimumFractionDigits: 2 })}
                            </p>
                            <p className="text-xs text-slate-400">{pct.toFixed(1)}%</p>
                          </div>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-1.5">
                          <div
                            className="bg-amber-400 h-1.5 rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Category breakdown */}
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">By Category</h3>
              <div className="bg-white border border-slate-100 rounded-xl overflow-hidden divide-y divide-slate-100">
                {categoryBreakdown.length === 0 ? (
                  <p className="text-slate-400 text-sm p-4">No expenses yet</p>
                ) : (
                  categoryBreakdown.map(({ category, total, count }) => {
                    const pct = totalAllExpenses > 0 ? (total / totalAllExpenses) * 100 : 0;
                    return (
                      <div key={category} className="px-4 py-3">
                        <div className="flex items-center justify-between mb-1.5">
                          <div>
                            <span className="text-sm font-medium text-slate-800">{category}</span>
                            <span className="text-xs text-slate-400 ml-2">{count} expense{count !== 1 ? 's' : ''}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-bold text-slate-900">
                              ${total.toLocaleString('en', { minimumFractionDigits: 2 })}
                            </span>
                            <span className="text-xs text-slate-400 ml-2">{pct.toFixed(1)}%</span>
                          </div>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-1.5">
                          <div
                            className="bg-slate-400 h-1.5 rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {showAddExpense && id && (
        <AddExpenseModal
          groupId={id}
          categories={EXPENSE_CATEGORIES}
          onClose={() => setShowAddExpense(false)}
          onAdded={(newExpense) => {
            setShowAddExpense(false);
            setExpenses((prev) => [newExpense, ...prev]);
          }}
        />
      )}
      {showInvite && id && (
        <InviteModal groupId={id} onClose={() => setShowInvite(false)} />
      )}
    </div>
  );
}

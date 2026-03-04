'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { dbOperations } from '@/lib/db';
import { X } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Props {
  onClose: () => void;
  onJoined: (groupId: string) => void;
}

export default function JoinGroupModal({ onClose, onJoined }: Props) {
  const { user } = useAuth();
  const router = useRouter();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (code.trim().length < 6) {
      setError('Please enter a valid invite code');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const groupId = await dbOperations.acceptInvite(user.id, code.trim().toUpperCase());
      onJoined(groupId);
      router.push(`/dashboard/groups/${groupId}`);
    } catch (err: any) {
      setError(err.message || 'Invalid or expired invite code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-900">Join a Group</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleJoin} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Invite Code</label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="ABC12345"
              maxLength={8}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-mono tracking-widest uppercase text-center focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
            <p className="text-xs text-slate-400 mt-1.5">Enter the 8-character code shared by your group owner</p>
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="flex-1 border border-slate-200 text-slate-700 py-2.5 rounded-lg text-sm hover:bg-slate-50 transition">
              Cancel
            </button>
            <button type="submit" disabled={loading || code.length < 6} className="flex-1 bg-slate-900 text-white py-2.5 rounded-lg text-sm hover:bg-slate-700 disabled:opacity-50 transition">
              {loading ? 'Joining...' : 'Join Group'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

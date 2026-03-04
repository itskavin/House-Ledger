'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { dbOperations } from '@/lib/db';
import { X, Copy, Check, RefreshCw } from 'lucide-react';

interface Props {
  groupId: string;
  onClose: () => void;
}

export default function InviteModal({ groupId, onClose }: Props) {
  const { user } = useAuth();
  const [inviteCode, setInviteCode] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const generateCode = async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const invite = await dbOperations.generateInviteCode(groupId, user.id);
      setInviteCode(invite.invite_code);
      setExpiresAt(invite.expires_at);
    } catch (err: any) {
      setError(err.message || 'Failed to generate invite code');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateCode();
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-900">Invite to Group</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-500">
            Share this invite code with anyone you want to add to the group. It expires in 30 days.
          </p>
          {loading ? (
            <div className="h-14 bg-slate-100 animate-pulse rounded-xl" />
          ) : inviteCode ? (
            <div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between">
                <span className="text-2xl font-mono font-bold text-slate-800 tracking-widest">
                  {inviteCode}
                </span>
                <button
                  onClick={handleCopy}
                  className="text-slate-400 hover:text-slate-700 transition ml-3 flex-shrink-0"
                >
                  {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
                </button>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Expires: {new Date(expiresAt).toLocaleDateString()}
              </p>
            </div>
          ) : null}
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex gap-3">
            <button
              onClick={generateCode}
              disabled={loading}
              className="flex items-center gap-2 text-sm border border-slate-200 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              New Code
            </button>
            {inviteCode && (
              <button
                onClick={handleCopy}
                className="flex-1 bg-slate-900 text-white py-2 rounded-lg text-sm hover:bg-slate-700 transition flex items-center justify-center gap-2"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy Code'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

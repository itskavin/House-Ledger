'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { dbOperations } from '@/lib/db';
import { Group } from '@/lib/types';
import Link from 'next/link';
import { PlusCircle, Users, ArrowRight } from 'lucide-react';
import CreateGroupModal from '@/components/CreateGroupModal';
import JoinGroupModal from '@/components/JoinGroupModal';

export default function DashboardPage() {
  const { user } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);

  useEffect(() => {
    if (user) {
      dbOperations
        .getUserGroups(user.id)
        .then(setGroups)
        .finally(() => setLoading(false));
    }
  }, [user]);

  const handleGroupCreated = (group: Group) => {
    setGroups((prev) => [group, ...prev]);
    setShowCreate(false);
  };

  const handleGroupJoined = (groupId: string) => {
    dbOperations.getGroupById(groupId).then((group) => {
      setGroups((prev) => [group, ...prev]);
    });
    setShowJoin(false);
  };

  return (
    <div className="p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Your Groups</h1>
            <p className="text-slate-500 text-sm mt-1">
              Select a group to view and manage expenses
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowJoin(true)}
              className="text-sm border border-slate-200 px-4 py-2 rounded-lg text-slate-700 hover:bg-slate-100 transition"
            >
              Join with Code
            </button>
            <button
              onClick={() => setShowCreate(true)}
              className="text-sm bg-slate-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-slate-700 transition"
            >
              <PlusCircle className="w-4 h-4" />
              New Group
            </button>
          </div>
        </div>

        {/* Groups Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white border border-slate-100 rounded-xl p-5 animate-pulse h-32" />
            ))}
          </div>
        ) : groups.length === 0 ? (
          <div className="text-center py-24 bg-white border border-slate-200 rounded-2xl">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 font-medium">No groups yet</p>
            <p className="text-slate-400 text-sm mt-1">
              Create a group or join one with an invite code
            </p>
            <div className="flex justify-center gap-3 mt-5">
              <button
                onClick={() => setShowCreate(true)}
                className="text-sm bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition"
              >
                Create Group
              </button>
              <button
                onClick={() => setShowJoin(true)}
                className="text-sm border border-slate-200 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition"
              >
                Join with Code
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {groups.map((group) => (
              <Link
                key={group.id}
                href={`/dashboard/groups/${group.id}`}
                className="group bg-white border border-slate-100 rounded-xl p-5 hover:border-slate-300 hover:shadow-sm transition"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                    <span className="text-amber-600 font-bold text-lg">
                      {group.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 group-hover:translate-x-0.5 transition" />
                </div>
                <h3 className="font-semibold text-slate-800">{group.name}</h3>
                {group.description && (
                  <p className="text-slate-500 text-sm mt-0.5 line-clamp-1">
                    {group.description}
                  </p>
                )}
                <p className="text-xs text-slate-400 mt-3">
                  {new Date(group.created_at).toLocaleDateString()}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>

      {showCreate && (
        <CreateGroupModal
          onClose={() => setShowCreate(false)}
          onCreated={handleGroupCreated}
        />
      )}
      {showJoin && (
        <JoinGroupModal
          onClose={() => setShowJoin(false)}
          onJoined={handleGroupJoined}
        />
      )}
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Trash2, Edit, Shield, MoreHorizontal, CheckCircle, XCircle } from 'lucide-react';
import {
  Card, Button, SectionHeader, SearchInput, Select, Modal, Input, ConfirmDialog, Skeleton,
} from '@/components/ui';
import { useUserStore, useAuthStore } from '@/store';
import { Toggle } from '@/components/ui';
import { cn, formatDate, formatRelative } from '@/utils';
import type { User } from '@/types';
import toast from 'react-hot-toast';

const ROLE_STYLES: Record<string, string> = {
  admin: 'text-red-300 bg-red-900/30 border border-red-700/30',
  engineer: 'text-blue-300 bg-blue-900/30 border border-blue-700/30',
  viewer: 'text-slate-300 bg-slate-800/50 border border-slate-700/30',
};

const ROLE_ICONS: Record<string, string> = {
  admin: '👑',
  engineer: '⚙️',
  viewer: '👁️',
};

export const UsersPage: React.FC = () => {
  const { users, fetchUsers, updateUser, deleteUser, loading } = useUserStore();
  const { user: currentUser } = useAuthStore();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showInvite, setShowInvite] = useState(false);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  useEffect(() => { fetchUsers(); }, []);

  const filtered = users.filter(u => {
    if (search && !u.name.toLowerCase().includes(search.toLowerCase()) && !u.email.toLowerCase().includes(search.toLowerCase())) return false;
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    return true;
  });

  const handleRoleChange = (id: string, role: User['role']) => {
    updateUser(id, { role });
    toast.success('Role updated');
  };

  const handleStatusToggle = (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    updateUser(id, { status: newStatus as 'active' | 'inactive' });
    toast.success(`User ${newStatus === 'active' ? 'activated' : 'deactivated'}`);
  };

  if (loading) return <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16" />)}</div>;

  return (
    <div>
      <SectionHeader
        title="User Management"
        description="Manage team members, roles, and access permissions"
        actions={
          <Button leftIcon={<UserPlus className="w-4 h-4" />} onClick={() => setShowInvite(true)} id="invite-user-btn">
            Invite User
          </Button>
        }
      />

      {/* Role Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {['admin', 'engineer', 'viewer'].map(role => (
          <div key={role} className={cn('p-4 rounded-xl cursor-pointer transition-all', roleFilter === role ? ROLE_STYLES[role] : 'bg-slate-800/40 border border-white/5 hover:bg-slate-700/40')} onClick={() => setRoleFilter(roleFilter === role ? 'all' : role)}>
            <div className="flex items-center gap-2 mb-1">
              <span>{ROLE_ICONS[role]}</span>
              <span className="text-xs font-medium capitalize text-slate-300">{role}</span>
            </div>
            <p className="text-2xl font-bold text-white">{users.filter(u => u.role === role).length}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <SearchInput value={search} onChange={setSearch} placeholder="Search users..." className="flex-1 min-w-[200px] max-w-sm" />
        <Select
          value={roleFilter}
          onChange={e => setRoleFilter(e.target.value)}
          className="w-36"
          id="user-role-filter"
          options={[
            { label: 'All Roles', value: 'all' },
            { label: 'Admin', value: 'admin' },
            { label: 'Engineer', value: 'engineer' },
            { label: 'Viewer', value: 'viewer' },
          ]}
        />
      </div>

      {/* Users Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 bg-slate-900/50">
                {['User', 'Role', 'Status', 'Last Login', 'Joined', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <AnimatePresence>
                {filtered.map(user => (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    {/* User */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-slate-200 text-sm">{user.name}
                            {user.id === currentUser?.id && <span className="ml-2 text-xs text-blue-400">(you)</span>}
                          </p>
                          <p className="text-xs text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="px-4 py-3">
                      <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full', ROLE_STYLES[user.role])}>
                        {ROLE_ICONS[user.role]} {user.role}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Toggle
                          checked={user.status === 'active'}
                          onChange={() => handleStatusToggle(user.id, user.status)}
                          size="sm"
                        />
                        <span className={cn('text-xs', user.status === 'active' ? 'text-green-400' : 'text-slate-500')}>
                          {user.status}
                        </span>
                      </div>
                    </td>

                    {/* Last Login */}
                    <td className="px-4 py-3 text-xs text-slate-400">
                      {user.lastLogin ? formatRelative(user.lastLogin) : 'Never'}
                    </td>

                    {/* Joined */}
                    <td className="px-4 py-3 text-xs text-slate-400">
                      {formatDate(user.createdAt, 'MMM dd, yyyy')}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="relative inline-block">
                        <button onClick={() => setMenuOpen(menuOpen === user.id ? null : user.id)} className="p-1.5 text-slate-500 hover:text-slate-200 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                        <AnimatePresence>
                          {menuOpen === user.id && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(null)} />
                              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="absolute right-0 top-8 z-20 w-48 glass-card shadow-xl py-1">
                                <p className="px-3 py-1.5 text-xs text-slate-500 font-medium">Change Role</p>
                                {(['admin', 'engineer', 'viewer'] as User['role'][]).map(role => (
                                  <button
                                    key={role}
                                    onClick={() => { handleRoleChange(user.id, role); setMenuOpen(null); }}
                                    className={cn('w-full flex items-center gap-2 px-3 py-2 text-sm cursor-pointer hover:bg-slate-700 transition-colors', user.role === role ? 'text-blue-400' : 'text-slate-300')}
                                  >
                                    {ROLE_ICONS[role]} <span className="capitalize">{role}</span>
                                    {user.role === role && <CheckCircle className="w-3.5 h-3.5 ml-auto" />}
                                  </button>
                                ))}
                                <hr className="border-white/5 my-1" />
                                <button onClick={() => { setDeletingId(user.id); setMenuOpen(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-slate-700 cursor-pointer">
                                  <Trash2 className="w-3.5 h-3.5" /> Remove User
                                </button>
                              </motion.div>
                            </>
                          )}
                        </AnimatePresence>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </Card>

      {/* Invite User Modal */}
      <Modal open={showInvite} onClose={() => setShowInvite(false)} title="Invite Team Member" size="sm">
        <div className="p-5 space-y-4">
          <Input label="Full Name" placeholder="John Doe" id="invite-name-input" />
          <Input label="Email Address" type="email" placeholder="john@company.com" id="invite-email-input" />
          <Select
            label="Role"
            id="invite-role-select"
            options={[
              { label: 'Admin – Full access', value: 'admin' },
              { label: 'Engineer – Manage pipelines', value: 'engineer' },
              { label: 'Viewer – Read-only access', value: 'viewer' },
            ]}
          />
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="ghost" onClick={() => setShowInvite(false)}>Cancel</Button>
            <Button onClick={() => { toast.success('Invitation sent!'); setShowInvite(false); }} id="send-invite-btn">
              Send Invitation
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deletingId}
        title="Remove User"
        description="This will permanently remove this user from the platform. They will lose all access immediately."
        onConfirm={() => { if (deletingId) { deleteUser(deletingId); toast.success('User removed'); setDeletingId(null); } }}
        onCancel={() => setDeletingId(null)}
        confirmLabel="Remove"
        danger
      />
    </div>
  );
};

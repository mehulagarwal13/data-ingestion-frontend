import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Edit, Wifi, WifiOff, MoreHorizontal, RefreshCw } from 'lucide-react';
import {
  Card, Button, Modal, SearchInput, EmptyState, SectionHeader,
  ConfirmDialog, Skeleton, Input,
} from '@/components/ui';
import { DynamicConnectorForm } from '@/components/connectors/DynamicConnectorForm';
import { useTargetStore } from '@/store';
import { TARGET_CONNECTORS, SOURCE_CATEGORIES } from '@/configs/connectors';
import { cn, formatDate, getStatusBadgeClass, getStatusDot } from '@/utils';
import type { Target, TargetType } from '@/types';
import toast from 'react-hot-toast';

const ConnectorPicker: React.FC<{ onSelect: (type: TargetType) => void }> = ({ onSelect }) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const connectors = Object.values(TARGET_CONNECTORS).filter(c => {
    const matchSearch = !search || c.label.toLowerCase().includes(search.toLowerCase());
    const matchCat = !selectedCategory || c.category === selectedCategory;
    return matchSearch && matchCat;
  });

  const categories = SOURCE_CATEGORIES.filter(cat => 
    Object.values(TARGET_CONNECTORS).some(c => c.category === cat.id)
  );

  return (
    <div className="p-5 space-y-4">
      <SearchInput value={search} onChange={setSearch} placeholder="Search target connectors..." />
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setSelectedCategory(null)} className={cn('px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer', !selectedCategory ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700')}>All</button>
        {categories.map(cat => (
          <button key={cat.id} onClick={() => setSelectedCategory(cat.id === selectedCategory ? null : cat.id)} className={cn('px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer', selectedCategory === cat.id ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700')}>
            {cat.icon} {cat.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
        {connectors.map(conn => (
          <motion.button
            key={conn.type}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(conn.type as TargetType)}
            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-slate-800/60 border border-white/5 hover:border-orange-500/50 hover:bg-slate-700/60 transition-all duration-200 cursor-pointer"
          >
            <span className="text-2xl">{conn.icon}</span>
            <span className="text-xs font-medium text-slate-200">{conn.label}</span>
            <span className="text-xs text-slate-500 text-center">{conn.category}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

const TargetCard: React.FC<{ target: Target; onEdit: () => void; onDelete: () => void; onTest: () => void }> = ({ target, onEdit, onDelete, onTest }) => {
  const connector = TARGET_CONNECTORS[target.type];
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
      <Card hover className="group relative">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-xl flex-shrink-0">
              {connector?.icon ?? '🎯'}
            </div>
            <div>
              <h3 className="font-semibold text-slate-100 text-sm">{target.name}</h3>
              <p className="text-xs text-slate-400">{connector?.label ?? target.type}</p>
            </div>
          </div>
          <div className="relative">
            <button onClick={() => setMenuOpen(!menuOpen)} className="p-1.5 text-slate-500 hover:text-slate-200 hover:bg-slate-700 rounded-lg transition-colors opacity-0 group-hover:opacity-100 cursor-pointer">
              <MoreHorizontal className="w-4 h-4" />
            </button>
            <AnimatePresence>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="absolute right-0 top-8 z-20 w-40 glass-card shadow-xl py-1">
                    <button onClick={() => { onTest(); setMenuOpen(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer"><Wifi className="w-3.5 h-3.5" /> Test Connection</button>
                    <button onClick={() => { onEdit(); setMenuOpen(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer"><Edit className="w-3.5 h-3.5" /> Edit</button>
                    <button onClick={() => { onDelete(); setMenuOpen(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-slate-700 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className={cn('flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full', getStatusBadgeClass(target.status))}>
              <span className={cn('w-1.5 h-1.5 rounded-full', getStatusDot(target.status), target.status === 'testing' && 'pulse-dot')} />
              {target.status === 'testing' ? 'Testing...' : target.status}
            </span>
            <span className="text-xs text-slate-500 capitalize">{SOURCE_CATEGORIES.find(c => c.id === target.category)?.label ?? target.category}</span>
          </div>
          {target.lastTested && <p className="text-xs text-slate-500">Last tested: {formatDate(target.lastTested)}</p>}
        </div>
        <div className="mt-4 pt-3 border-t border-white/5 flex gap-2">
          <Button size="xs" variant="ghost" leftIcon={target.status === 'testing' ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Wifi className="w-3 h-3" />} onClick={onTest} disabled={target.status === 'testing'} className="flex-1">
            {target.status === 'testing' ? 'Testing...' : 'Test'}
          </Button>
          <Button size="xs" variant="ghost" leftIcon={<Edit className="w-3 h-3" />} onClick={onEdit} className="flex-1">Edit</Button>
        </div>
      </Card>
    </motion.div>
  );
};

export const TargetsPage: React.FC = () => {
  const { targets, addTarget, updateTarget, deleteTarget, testConnection, loading } = useTargetStore();
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedType, setSelectedType] = useState<TargetType | null>(null);
  const [editingTarget, setEditingTarget] = useState<Target | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const filteredTargets = targets.filter(t => !search || t.name.toLowerCase().includes(search.toLowerCase()));

  const handleAddSubmit = async (data: Record<string, unknown>) => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    const connector = TARGET_CONNECTORS[selectedType!];
    addTarget({ name: String(data.name ?? connector.label), type: selectedType!, category: connector.category, status: 'disconnected', config: data });
    toast.success('Target added successfully!');
    setShowAddModal(false);
    setSelectedType(null);
    setSaving(false);
  };

  const handleEditSubmit = async (data: Record<string, unknown>) => {
    if (!editingTarget) return;
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    updateTarget(editingTarget.id, { config: data });
    toast.success('Target updated!');
    setEditingTarget(null);
    setSaving(false);
  };

  const handleTest = async (id: string) => {
    const success = await testConnection(id);
    if (success) toast.success('Connection successful!');
    else toast.error('Connection failed. Please check your credentials.');
  };

  if (loading) return <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-44" />)}</div>;

  return (
    <div>
      <SectionHeader
        title="Data Targets"
        description="Configure your data destination connectors"
        actions={<Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setShowAddModal(true)} id="add-target-btn">Add Target</Button>}
      />

      <div className="flex items-center gap-6 mb-6 text-sm text-slate-400">
        <span><span className="font-semibold text-white">{targets.length}</span> total</span>
        <span className="text-green-400"><span className="font-semibold">{targets.filter(t => t.status === 'connected').length}</span> connected</span>
        <span className="text-slate-500"><span className="font-semibold">{targets.filter(t => t.status === 'disconnected').length}</span> disconnected</span>
      </div>

      <SearchInput value={search} onChange={setSearch} placeholder="Search targets..." className="max-w-sm mb-6" />

      {filteredTargets.length === 0 ? (
        <EmptyState
          icon={<WifiOff className="w-12 h-12" />}
          title="No targets found"
          description="Add a destination to start loading data."
          action={<Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setShowAddModal(true)}>Add Target</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence>
            {filteredTargets.map(target => (
              <TargetCard key={target.id} target={target} onEdit={() => setEditingTarget(target)} onDelete={() => setDeletingId(target.id)} onTest={() => handleTest(target.id)} />
            ))}
          </AnimatePresence>
        </div>
      )}

      <Modal open={showAddModal} onClose={() => { setShowAddModal(false); setSelectedType(null); }} title={selectedType ? `Configure ${TARGET_CONNECTORS[selectedType]?.label}` : 'Add Target'} size="xl">
        {!selectedType ? (
          <ConnectorPicker onSelect={(type) => setSelectedType(type)} />
        ) : (
          <div className="p-5">
            <div className="flex items-center gap-3 mb-5 pb-4 border-b border-white/5">
              <span className="text-2xl">{TARGET_CONNECTORS[selectedType]?.icon}</span>
              <div>
                <h3 className="font-semibold text-white">{TARGET_CONNECTORS[selectedType]?.label}</h3>
                <p className="text-xs text-slate-400">{TARGET_CONNECTORS[selectedType]?.description}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedType(null)} className="ml-auto">← Change</Button>
            </div>
            <DynamicConnectorForm
              config={TARGET_CONNECTORS[selectedType]}
              onSubmit={handleAddSubmit}
              onCancel={() => { setShowAddModal(false); setSelectedType(null); }}
              loading={saving}
              extraTop={<Input label="Target Name" placeholder={`My ${TARGET_CONNECTORS[selectedType]?.label} Target`} required id="target-name-input" name="name" />}
            />
          </div>
        )}
      </Modal>

      <Modal open={!!editingTarget} onClose={() => setEditingTarget(null)} title={`Edit: ${editingTarget?.name}`} size="xl">
        {editingTarget && (
          <div className="p-5">
            <DynamicConnectorForm config={TARGET_CONNECTORS[editingTarget.type]} onSubmit={handleEditSubmit} onCancel={() => setEditingTarget(null)} defaultValues={editingTarget.config as Record<string, unknown>} submitLabel="Update Target" loading={saving} />
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deletingId}
        title="Delete Target"
        description="Are you sure you want to delete this target? Connected pipelines may be affected."
        onConfirm={() => { if (deletingId) { deleteTarget(deletingId); toast.success('Target deleted'); setDeletingId(null); } }}
        onCancel={() => setDeletingId(null)}
        confirmLabel="Delete"
        danger
      />
    </div>
  );
};

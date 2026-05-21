import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Trash2, Edit, Wifi, WifiOff, MoreHorizontal, RefreshCw } from 'lucide-react';
import {
  Card, Button, Badge, Modal, SearchInput, EmptyState, SectionHeader,
  ConfirmDialog, Skeleton, Input,
} from '@/components/ui';
import { DynamicConnectorForm } from '@/components/connectors/DynamicConnectorForm';
import { useSourceStore } from '@/store';
import { SOURCE_CONNECTORS, SOURCE_CATEGORIES } from '@/configs/connectors';
import { cn, formatDate, getStatusBadgeClass, getStatusDot } from '@/utils';
import type { Source, SourceType } from '@/types';
import toast from 'react-hot-toast';

// ========================
// Connector Picker
// ========================
interface ConnectorPickerProps {
  onSelect: (type: SourceType) => void;
}

const ConnectorPicker: React.FC<ConnectorPickerProps> = ({ onSelect }) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const connectors = Object.values(SOURCE_CONNECTORS).filter(c => {
    const matchSearch = !search || c.label.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase());
    const matchCat = !selectedCategory || c.category === selectedCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="p-5 space-y-4">
      <SearchInput value={search} onChange={setSearch} placeholder="Search connectors..." />

      {/* Categories */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setSelectedCategory(null)}
          className={cn('px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer', !selectedCategory ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700')}
        >
          All
        </button>
        {SOURCE_CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id === selectedCategory ? null : cat.id)}
            className={cn('px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer', selectedCategory === cat.id ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700')}
          >
            {cat.icon} {cat.label}
          </button>
        ))}
      </div>

      {/* Connector Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
        {connectors.map(conn => (
          <motion.button
            key={conn.type}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(conn.type)}
            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-slate-800/60 border border-white/5 hover:border-blue-500/50 hover:bg-slate-700/60 transition-all duration-200 cursor-pointer text-left"
          >
            <span className="text-2xl">{conn.icon}</span>
            <span className="text-xs font-medium text-slate-200">{conn.label}</span>
            <span className="text-xs text-slate-500 text-center leading-tight">{conn.description.split(' ').slice(0, 4).join(' ')}...</span>
          </motion.button>
        ))}
      </div>

      {!connectors.length && (
        <EmptyState
          title="No connectors found"
          description="Try a different search term or category."
        />
      )}
    </div>
  );
};

// ========================
// Source Card
// ========================
interface SourceCardProps {
  source: Source;
  onEdit: () => void;
  onDelete: () => void;
  onTest: () => void;
}

const SourceCard: React.FC<SourceCardProps> = ({ source, onEdit, onDelete, onTest }) => {
  const connector = SOURCE_CONNECTORS[source.type];
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
    >
      <Card hover className="group relative">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-xl flex-shrink-0">
              {connector?.icon ?? '🔌'}
            </div>
            <div>
              <h3 className="font-semibold text-slate-100 text-sm">{source.name}</h3>
              <p className="text-xs text-slate-400">{connector?.label ?? source.type}</p>
            </div>
          </div>

          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1.5 text-slate-500 hover:text-slate-200 hover:bg-slate-700 rounded-lg transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -5 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute right-0 top-8 z-20 w-40 glass-card shadow-xl py-1"
                  >
                    <button onClick={() => { onTest(); setMenuOpen(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer">
                      <Wifi className="w-3.5 h-3.5" /> Test Connection
                    </button>
                    <button onClick={() => { onEdit(); setMenuOpen(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer">
                      <Edit className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button onClick={() => { onDelete(); setMenuOpen(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-slate-700 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Status & Details */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className={cn('flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full', getStatusBadgeClass(source.status))}>
              <span className={cn('w-1.5 h-1.5 rounded-full', getStatusDot(source.status), source.status === 'testing' && 'pulse-dot')} />
              {source.status === 'testing' ? 'Testing...' : source.status}
            </span>
            <span className="text-xs text-slate-500 capitalize">
              {SOURCE_CATEGORIES.find(c => c.id === source.category)?.label ?? source.category}
            </span>
          </div>
          {source.lastTested && (
            <p className="text-xs text-slate-500">Last tested: {formatDate(source.lastTested)}</p>
          )}
        </div>

        {/* Test Connection Bar */}
        <div className="mt-4 pt-3 border-t border-white/5 flex gap-2">
          <Button
            size="xs"
            variant="ghost"
            leftIcon={source.status === 'testing' ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Wifi className="w-3 h-3" />}
            onClick={onTest}
            disabled={source.status === 'testing'}
            className="flex-1"
          >
            {source.status === 'testing' ? 'Testing...' : 'Test'}
          </Button>
          <Button size="xs" variant="ghost" leftIcon={<Edit className="w-3 h-3" />} onClick={onEdit} className="flex-1">
            Edit
          </Button>
        </div>
      </Card>
    </motion.div>
  );
};

// ========================
// Main Sources Page
// ========================
export const SourcesPage: React.FC = () => {
  const { sources, addSource, updateSource, deleteSource, testConnection, loading } = useSourceStore();
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedType, setSelectedType] = useState<SourceType | null>(null);
  const [editingSource, setEditingSource] = useState<Source | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const filteredSources = sources.filter(s =>
    !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.type.includes(search.toLowerCase())
  );

  const handleAddSubmit = async (data: Record<string, unknown>) => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    const connector = SOURCE_CONNECTORS[selectedType!];
    addSource({
      name: String(data.name ?? connector.label),
      type: selectedType!,
      category: connector.category,
      status: 'disconnected',
      config: data,
    });
    toast.success('Source added successfully!');
    setShowAddModal(false);
    setSelectedType(null);
    setSaving(false);
  };

  const handleEditSubmit = async (data: Record<string, unknown>) => {
    if (!editingSource) return;
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    updateSource(editingSource.id, { config: data });
    toast.success('Source updated!');
    setEditingSource(null);
    setSaving(false);
  };

  const handleTest = async (id: string) => {
    const success = await testConnection(id);
    if (success) toast.success('Connection successful!');
    else toast.error('Connection failed. Please check your credentials.');
  };

  const handleDelete = () => {
    if (deletingId) {
      deleteSource(deletingId);
      toast.success('Source deleted');
      setDeletingId(null);
    }
  };

  if (loading) {
    return <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-44" />)}</div>;
  }

  return (
    <div>
      <SectionHeader
        title="Data Sources"
        description="Connect and manage your data source integrations"
        actions={
          <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setShowAddModal(true)} id="add-source-btn">
            Add Source
          </Button>
        }
      />

      {/* Stats Bar */}
      <div className="flex items-center gap-6 mb-6 text-sm text-slate-400">
        <span><span className="font-semibold text-white">{sources.length}</span> total</span>
        <span className="text-green-400"><span className="font-semibold">{sources.filter(s => s.status === 'connected').length}</span> connected</span>
        <span className="text-red-400"><span className="font-semibold">{sources.filter(s => s.status === 'failed').length}</span> failed</span>
      </div>

      {/* Search */}
      <SearchInput value={search} onChange={setSearch} placeholder="Search sources..." className="max-w-sm mb-6" />

      {/* Grid */}
      {filteredSources.length === 0 ? (
        <EmptyState
          icon={<WifiOff className="w-12 h-12" />}
          title="No sources found"
          description="Add your first data source to start building pipelines."
          action={<Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setShowAddModal(true)}>Add Source</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence>
            {filteredSources.map(source => (
              <SourceCard
                key={source.id}
                source={source}
                onEdit={() => setEditingSource(source)}
                onDelete={() => setDeletingId(source.id)}
                onTest={() => handleTest(source.id)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add Source Modal */}
      <Modal
        open={showAddModal}
        onClose={() => { setShowAddModal(false); setSelectedType(null); }}
        title={selectedType ? `Configure ${SOURCE_CONNECTORS[selectedType]?.label}` : 'Add Data Source'}
        size="xl"
      >
        {!selectedType ? (
          <ConnectorPicker onSelect={(type) => setSelectedType(type)} />
        ) : (
          <div className="p-5">
            <div className="flex items-center gap-3 mb-5 pb-4 border-b border-white/5">
              <span className="text-2xl">{SOURCE_CONNECTORS[selectedType]?.icon}</span>
              <div>
                <h3 className="font-semibold text-white">{SOURCE_CONNECTORS[selectedType]?.label}</h3>
                <p className="text-xs text-slate-400">{SOURCE_CONNECTORS[selectedType]?.description}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedType(null)} className="ml-auto">
                ← Change
              </Button>
            </div>
            <DynamicConnectorForm
              config={SOURCE_CONNECTORS[selectedType]}
              onSubmit={handleAddSubmit}
              onCancel={() => { setShowAddModal(false); setSelectedType(null); }}
              loading={saving}
              extraTop={
                <Input label="Source Name" placeholder={`My ${SOURCE_CONNECTORS[selectedType]?.label} Source`} required id="source-name-input" name="name" />
              }
            />
          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={!!editingSource}
        onClose={() => setEditingSource(null)}
        title={`Edit: ${editingSource?.name}`}
        size="xl"
      >
        {editingSource && (
          <div className="p-5">
            <DynamicConnectorForm
              config={SOURCE_CONNECTORS[editingSource.type]}
              onSubmit={handleEditSubmit}
              onCancel={() => setEditingSource(null)}
              defaultValues={editingSource.config as Record<string, unknown>}
              submitLabel="Update Source"
              loading={saving}
            />
          </div>
        )}
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deletingId}
        title="Delete Source"
        description="Are you sure you want to delete this source? This action cannot be undone and may break connected pipelines."
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
        confirmLabel="Delete"
        danger
      />
    </div>
  );
};

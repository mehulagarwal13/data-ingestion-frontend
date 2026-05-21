import React from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, Search, RefreshCw } from 'lucide-react';
import { useAuthStore, useUIStore } from '@/store';
import { cn } from '@/utils';

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of your data pipeline platform' },
  '/sources': { title: 'Data Sources', subtitle: 'Manage your data source connections' },
  '/targets': { title: 'Targets', subtitle: 'Manage your data destination connectors' },
  '/pipelines': { title: 'Pipelines', subtitle: 'Build and manage your data pipelines' },
  '/pipelines/builder': { title: 'Pipeline Builder', subtitle: 'Visual pipeline design studio' },
  '/executions': { title: 'Executions', subtitle: 'Monitor pipeline execution history' },
  '/logs': { title: 'Logs & Monitoring', subtitle: 'Real-time logs and system monitoring' },
  '/users': { title: 'User Management', subtitle: 'Manage users, roles and permissions' },
  '/settings': { title: 'Settings', subtitle: 'Configure platform settings' },
};

export const Header: React.FC = () => {
  const location = useLocation();
  const { user } = useAuthStore();
  const { sidebarCollapsed } = useUIStore();
  const [notifications] = React.useState(3);
  const [refreshing, setRefreshing] = React.useState(false);

  const pageInfo = PAGE_TITLES[location.pathname] ?? { title: 'DataFlow', subtitle: 'Data Pipeline Manager' };

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 800));
    setRefreshing(false);
  };

  return (
    <header
      className={cn(
        'fixed top-0 right-0 z-30 h-16 glass border-b border-white/5 flex items-center justify-between px-6 transition-all duration-300',
        sidebarCollapsed ? 'left-16' : 'left-60',
      )}
    >
      {/* Page Info */}
      <div>
        <h1 className="text-base font-semibold text-white leading-tight">{pageInfo.title}</h1>
        <p className="text-xs text-slate-400 hidden sm:block">{pageInfo.subtitle}</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            placeholder="Search..."
            className="bg-slate-800/50 border border-white/5 text-slate-300 rounded-lg pl-9 pr-4 py-1.5 text-sm w-48 focus:outline-none focus:border-blue-500/50 focus:w-64 transition-all duration-300 placeholder:text-slate-500"
            id="header-search"
          />
        </div>

        {/* Refresh */}
        <button
          onClick={handleRefresh}
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all cursor-pointer"
          id="header-refresh-btn"
          title="Refresh"
        >
          <RefreshCw className={cn('w-4 h-4', refreshing && 'animate-spin')} />
        </button>

        {/* Notifications */}
        <button
          className="relative p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all cursor-pointer"
          id="header-notifications-btn"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          {notifications > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full pulse-dot" />
          )}
        </button>

        {/* User Avatar */}
        <div className="flex items-center gap-2 pl-2 border-l border-white/5">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
            {user?.name?.charAt(0) ?? 'A'}
          </div>
          <span className="text-sm font-medium text-slate-200 hidden sm:block">{user?.name?.split(' ')[0]}</span>
        </div>
      </div>
    </header>
  );
};

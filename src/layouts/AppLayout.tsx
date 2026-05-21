import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useUIStore } from '@/store';
import { cn } from '@/utils';

export const AppLayout: React.FC = () => {
  const { sidebarCollapsed } = useUIStore();

  return (
    <div className="min-h-screen bg-gradient-dark">
      <Sidebar />
      <Header />
      <main className={cn(
        'transition-all duration-300 pt-16 min-h-screen',
        sidebarCollapsed ? 'ml-16' : 'ml-60',
      )}>
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Source, Target, Pipeline, PipelineExecution, LogEntry } from '@/types';
import {
  MOCK_SOURCES, MOCK_TARGETS, MOCK_PIPELINES,
  MOCK_EXECUTIONS, MOCK_LOGS, MOCK_USERS
} from '@/services/mockData';

// ========================
// Auth Store
// ========================
interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, _password: string) => Promise<boolean>;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: async (email: string, _password: string) => {
        await new Promise(r => setTimeout(r, 1000));
        const found = MOCK_USERS.find(u => u.email === email) ?? MOCK_USERS[0];
        set({ user: found, isAuthenticated: true });
        return true;
      },
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    { name: 'auth-store' }
  )
);

// ========================
// Source Store
// ========================
interface SourceStore {
  sources: Source[];
  loading: boolean;
  fetchSources: () => Promise<void>;
  addSource: (source: Omit<Source, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSource: (id: string, updates: Partial<Source>) => void;
  deleteSource: (id: string) => void;
  testConnection: (id: string) => Promise<boolean>;
}

export const useSourceStore = create<SourceStore>()((set, get) => ({
  sources: MOCK_SOURCES,
  loading: false,
  fetchSources: async () => {
    set({ loading: true });
    await new Promise(r => setTimeout(r, 600));
    set({ sources: MOCK_SOURCES, loading: false });
  },
  addSource: (source) => {
    const newSource: Source = {
      ...source,
      id: `s${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    set(state => ({ sources: [...state.sources, newSource] }));
  },
  updateSource: (id, updates) => {
    set(state => ({
      sources: state.sources.map(s =>
        s.id === id ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s
      ),
    }));
  },
  deleteSource: (id) => {
    set(state => ({ sources: state.sources.filter(s => s.id !== id) }));
  },
  testConnection: async (id) => {
    set(state => ({
      sources: state.sources.map(s => s.id === id ? { ...s, status: 'testing' } : s),
    }));
    await new Promise(r => setTimeout(r, 2000));
    const success = Math.random() > 0.2;
    const { sources } = get();
    const source = sources.find(s => s.id === id);
    if (source) {
      set(state => ({
        sources: state.sources.map(s =>
          s.id === id ? { ...s, status: success ? 'connected' : 'failed', lastTested: new Date().toISOString() } : s
        ),
      }));
    }
    return success;
  },
}));

// ========================
// Target Store
// ========================
interface TargetStore {
  targets: Target[];
  loading: boolean;
  fetchTargets: () => Promise<void>;
  addTarget: (target: Omit<Target, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTarget: (id: string, updates: Partial<Target>) => void;
  deleteTarget: (id: string) => void;
  testConnection: (id: string) => Promise<boolean>;
}

export const useTargetStore = create<TargetStore>()((set, get) => ({
  targets: MOCK_TARGETS,
  loading: false,
  fetchTargets: async () => {
    set({ loading: true });
    await new Promise(r => setTimeout(r, 600));
    set({ targets: MOCK_TARGETS, loading: false });
  },
  addTarget: (target) => {
    const newTarget: Target = {
      ...target,
      id: `t${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    set(state => ({ targets: [...state.targets, newTarget] }));
  },
  updateTarget: (id, updates) => {
    set(state => ({
      targets: state.targets.map(t =>
        t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
      ),
    }));
  },
  deleteTarget: (id) => {
    set(state => ({ targets: state.targets.filter(t => t.id !== id) }));
  },
  testConnection: async (id) => {
    set(state => ({
      targets: state.targets.map(t => t.id === id ? { ...t, status: 'testing' } : t),
    }));
    await new Promise(r => setTimeout(r, 2000));
    const success = Math.random() > 0.2;
    const { targets } = get();
    const target = targets.find(t => t.id === id);
    if (target) {
      set(state => ({
        targets: state.targets.map(t =>
          t.id === id ? { ...t, status: success ? 'connected' : 'failed', lastTested: new Date().toISOString() } : t
        ),
      }));
    }
    return success;
  },
}));

// ========================
// Pipeline Store
// ========================
interface PipelineStore {
  pipelines: Pipeline[];
  loading: boolean;
  fetchPipelines: () => Promise<void>;
  addPipeline: (pipeline: Omit<Pipeline, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updatePipeline: (id: string, updates: Partial<Pipeline>) => void;
  deletePipeline: (id: string) => void;
  triggerRun: (id: string) => Promise<void>;
}

export const usePipelineStore = create<PipelineStore>()((set) => ({
  pipelines: MOCK_PIPELINES,
  loading: false,
  fetchPipelines: async () => {
    set({ loading: true });
    await new Promise(r => setTimeout(r, 600));
    set({ pipelines: MOCK_PIPELINES, loading: false });
  },
  addPipeline: (pipeline) => {
    const newPipeline: Pipeline = {
      ...pipeline,
      id: `p${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    set(state => ({ pipelines: [...state.pipelines, newPipeline] }));
  },
  updatePipeline: (id, updates) => {
    set(state => ({
      pipelines: state.pipelines.map(p =>
        p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
      ),
    }));
  },
  deletePipeline: (id) => {
    set(state => ({ pipelines: state.pipelines.filter(p => p.id !== id) }));
  },
  triggerRun: async (id) => {
    set(state => ({
      pipelines: state.pipelines.map(p =>
        p.id === id ? { ...p, status: 'running' } : p
      ),
    }));
    await new Promise(r => setTimeout(r, 3000));
    set(state => ({
      pipelines: state.pipelines.map(p =>
        p.id === id ? { ...p, status: 'active', lastRun: new Date().toISOString() } : p
      ),
    }));
  },
}));

// ========================
// Execution Store
// ========================
interface ExecutionStore {
  executions: PipelineExecution[];
  loading: boolean;
  fetchExecutions: () => Promise<void>;
}

export const useExecutionStore = create<ExecutionStore>()((set) => ({
  executions: MOCK_EXECUTIONS,
  loading: false,
  fetchExecutions: async () => {
    set({ loading: true });
    await new Promise(r => setTimeout(r, 600));
    set({ executions: MOCK_EXECUTIONS, loading: false });
  },
}));

// ========================
// Log Store
// ========================
interface LogStore {
  logs: LogEntry[];
  loading: boolean;
  fetchLogs: () => Promise<void>;
  addLog: (log: LogEntry) => void;
}

export const useLogStore = create<LogStore>()((set) => ({
  logs: MOCK_LOGS,
  loading: false,
  fetchLogs: async () => {
    set({ loading: true });
    await new Promise(r => setTimeout(r, 600));
    set({ logs: MOCK_LOGS, loading: false });
  },
  addLog: (log) => set(state => ({ logs: [log, ...state.logs] })),
}));

// ========================
// User Store
// ========================
interface UserStore {
  users: User[];
  loading: boolean;
  fetchUsers: () => Promise<void>;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
}

export const useUserStore = create<UserStore>()((set) => ({
  users: MOCK_USERS,
  loading: false,
  fetchUsers: async () => {
    set({ loading: true });
    await new Promise(r => setTimeout(r, 600));
    set({ users: MOCK_USERS, loading: false });
  },
  updateUser: (id, updates) => {
    set(state => ({
      users: state.users.map(u => u.id === id ? { ...u, ...updates } : u),
    }));
  },
  deleteUser: (id) => {
    set(state => ({ users: state.users.filter(u => u.id !== id) }));
  },
}));

// ========================
// UI Store
// ========================
interface UIStore {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
}

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      toggleSidebar: () => set(state => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      theme: 'dark',
      toggleTheme: () => set(state => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
    }),
    { name: 'ui-store' }
  )
);

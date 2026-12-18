import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useOperations } from '../context/OperationsContext';
import IncidentDrawer from './IncidentDrawer';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function AppShell() {
  const { user, isEngineer, logout } = useAuth();
  const {
    services,
    refreshing,
    drawerOpen,
    setDrawerOpen,
    loadData,
    createTicket,
  } = useOperations();

  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-[#090D16] text-slate-100">
      <Sidebar
        user={user}
        isEngineer={isEngineer}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        services={services}
        onLogout={logout}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          isEngineer={isEngineer}
          onOpenNewIncident={() => setDrawerOpen(true)}
          onRefresh={() => loadData(true)}
          refreshing={refreshing}
        />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>

      <IncidentDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSubmitTicket={createTicket}
      />
    </div>
  );
}

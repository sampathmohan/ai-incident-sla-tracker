import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createTicketApi,
  fetchEngineersApi,
  fetchTicketsApi,
  probeServices,
  resolveTicketApi,
} from '../api/client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { formatTicketCode } from '../utils/formatters';

const OperationsContext = createContext(null);

export function OperationsProvider({ children }) {
  const { isAuthenticated, isEngineer, logout } = useAuth();
  const { addToast } = useToast();

  const [tickets, setTickets] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [resolvingId, setResolvingId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [services, setServices] = useState({ spring: true, ml: false, atlas: true });

  const handleUnauthorized = useCallback(() => {
    addToast({
      title: 'Session expired',
      description: 'Please sign in again to continue.',
      type: 'warning',
    });
    logout();
  }, [addToast, logout]);

  const loadData = useCallback(
    async (silent = false) => {
      if (!isAuthenticated) return;
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const ticketPromise = fetchTicketsApi(handleUnauthorized);
        const engineerPromise = isEngineer
          ? fetchEngineersApi(handleUnauthorized)
          : Promise.resolve([]);

        const [ticketList, engineerList] = await Promise.all([ticketPromise, engineerPromise]);
        const sorted = [...(ticketList || [])].sort((a, b) => {
          const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return tb - ta;
        });
        setTickets(sorted);
        if (isEngineer) {
          setEngineers(engineerList || []);
        } else {
          setEngineers([]);
        }
      } catch (err) {
        addToast({
          title: err.status === 403 ? '403 Forbidden' : 'Telemetry sync error',
          description: err.message || 'Unable to reach backend service.',
          type: err.status === 403 ? 'warning' : 'error',
        });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [addToast, handleUnauthorized, isAuthenticated, isEngineer]
  );

  useEffect(() => {
    if (isAuthenticated) {
      loadData(false);
    } else {
      setTickets([]);
      setEngineers([]);
    }
  }, [isAuthenticated, loadData]);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let active = true;
    const check = async () => {
      const status = await probeServices();
      if (active) setServices(status);
    };
    check();
    const timer = setInterval(check, 25000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [isAuthenticated]);

  const createTicket = useCallback(
    async (payload) => {
      const created = await createTicketApi(payload, handleUnauthorized);
      setTickets((prev) => [created, ...prev]);
      if (isEngineer) {
        fetchEngineersApi(handleUnauthorized)
          .then((list) => setEngineers(list || []))
          .catch(() => {});
      }
      addToast({
        title: `Incident ${formatTicketCode(created.id)} dispatched`,
        description: `${created.priority} · ${created.category} assigned to ${created.assignedEngineerName || 'Queue'}`,
        type: 'success',
      });
      return created;
    },
    [addToast, handleUnauthorized, isEngineer]
  );

  const resolveTicket = useCallback(
    async (id) => {
      setResolvingId(id);
      try {
        const updated = await resolveTicketApi(id, handleUnauthorized);
        setTickets((prev) => prev.map((t) => (t.id === id ? updated : t)));
        if (isEngineer) {
          const list = await fetchEngineersApi(handleUnauthorized);
          setEngineers(list || []);
        }
        addToast({
          title: `${formatTicketCode(id)} marked resolved`,
          description: 'Engineer active workload has been updated.',
          type: 'success',
        });
        return updated;
      } catch (err) {
        addToast({
          title: err.status === 403 ? '403 Forbidden' : 'Failed to resolve incident',
          description: err.message,
          type: err.status === 403 ? 'warning' : 'error',
        });
        throw err;
      } finally {
        setResolvingId(null);
      }
    },
    [addToast, handleUnauthorized, isEngineer]
  );

  const value = useMemo(
    () => ({
      tickets,
      engineers,
      loading,
      refreshing,
      resolvingId,
      services,
      drawerOpen,
      setDrawerOpen,
      loadData,
      createTicket,
      resolveTicket,
    }),
    [
      tickets,
      engineers,
      loading,
      refreshing,
      resolvingId,
      services,
      drawerOpen,
      loadData,
      createTicket,
      resolveTicket,
    ]
  );

  return <OperationsContext.Provider value={value}>{children}</OperationsContext.Provider>;
}

export function useOperations() {
  const ctx = useContext(OperationsContext);
  if (!ctx) {
    throw new Error('useOperations must be used inside OperationsProvider');
  }
  return ctx;
}

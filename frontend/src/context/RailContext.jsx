import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { INITIAL_TRAINS, INITIAL_ALERTS } from '../data/railData';

const RailContext = createContext(null);

export function RailProvider({ children }) {
  const [trains, setTrains] = useState(INITIAL_TRAINS);
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [isSimulating, setIsSimulating] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Gentle live telemetry heartbeat for realistic tracking movement
  useEffect(() => {
    if (!isSimulating) return undefined;
    const interval = setInterval(() => {
      setTrains((prev) =>
        prev.map((train) => {
          if (train.status === 'Boarding') return train;
          const speedDrift = Math.round((Math.random() - 0.5) * 4);
          const nextSpeed = Math.max(
            62,
            Math.min(train.maxSpeedKmh, train.speedKmh + speedDrift)
          );
          let nextProgress = train.progress + 0.0025;
          if (nextProgress >= 0.98) nextProgress = 0.12;
          return {
            ...train,
            speedKmh: nextSpeed,
            progress: Number(nextProgress.toFixed(4)),
          };
        })
      );
      setLastUpdated(new Date());
    }, 3200);
    return () => clearInterval(interval);
  }, [isSimulating]);

  const refreshTelemetry = useCallback(() => {
    setLastUpdated(new Date());
    addToast('Live telemetry synced with network gateway', 'success');
  }, [addToast]);

  const addTrain = useCallback(
    (newTrain) => {
      setTrains((prev) => [newTrain, ...prev]);
      addToast(`Added train ${newTrain.number} ${newTrain.name}`, 'success');
    },
    [addToast]
  );

  const updateTrain = useCallback(
    (id, patch) => {
      setTrains((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...patch } : t))
      );
      addToast('Train record updated successfully', 'success');
    },
    [addToast]
  );

  const deleteTrain = useCallback(
    (id) => {
      const target = trains.find((t) => t.id === id);
      setTrains((prev) => prev.filter((t) => t.id !== id));
      if (target) {
        addToast(`Removed ${target.number} ${target.name} from active fleet`, 'info');
      }
    },
    [trains, addToast]
  );

  const resolveAlert = useCallback(
    (alertId) => {
      setAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, status: 'resolved' } : a))
      );
      addToast('Operational alert marked resolved', 'success');
    },
    [addToast]
  );

  const resetDemoData = useCallback(() => {
    setTrains(INITIAL_TRAINS);
    setAlerts(INITIAL_ALERTS);
    setLastUpdated(new Date());
    addToast('Demo fleet restored to default state', 'info');
  }, [addToast]);

  return (
    <RailContext.Provider
      value={{
        trains,
        alerts,
        isSimulating,
        setIsSimulating,
        lastUpdated,
        refreshTelemetry,
        addTrain,
        updateTrain,
        deleteTrain,
        resolveAlert,
        resetDemoData,
        toasts,
        addToast,
        dismissToast,
      }}
    >
      {children}
    </RailContext.Provider>
  );
}

export function useRail() {
  const ctx = useContext(RailContext);
  if (!ctx) {
    throw new Error('useRail must be used within a RailProvider');
  }
  return ctx;
}

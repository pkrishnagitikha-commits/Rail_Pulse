import React, { useEffect } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import TrainSearchPage from './pages/TrainSearchPage';
import LiveTrackingPage from './pages/LiveTrackingPage';
import SchedulePage from './pages/SchedulePage';
import SeatAvailabilityPage from './pages/SeatAvailabilityPage';
import AIAssistantPage from './pages/AIAssistantPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <Layout>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<TrainSearchPage />} />
        <Route path="/track" element={<LiveTrackingPage />} />
        <Route path="/schedule" element={<SchedulePage />} />
        <Route path="/seats" element={<SeatAvailabilityPage />} />
        <Route path="/assistant" element={<AIAssistantPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

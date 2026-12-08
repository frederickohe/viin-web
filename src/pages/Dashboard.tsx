import { Navigate, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { Analytics } from './dashboard/Analytics';
import { Intelligence } from './dashboard/Intelligence';
import { Notifications } from './dashboard/Notifications';
import { Settings } from './dashboard/Settings';
import { Strategies } from './dashboard/Strategies';
import { Workflow } from './dashboard/Workflow';

export function Dashboard() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route index element={<Strategies />} />
        <Route path="workflow" element={<Workflow />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="strategies" element={<Navigate to="/dashboard" replace />} />
        <Route path="strategies/:ideaId" element={<Strategies />} />
        <Route path="intelligence" element={<Intelligence />} />
        <Route path="profile" element={<Navigate to="/dashboard/intelligence" replace />} />
        <Route path="tasks" element={<Navigate to="/dashboard" replace />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="settings" element={<Settings />} />
        <Route path="marketing" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}

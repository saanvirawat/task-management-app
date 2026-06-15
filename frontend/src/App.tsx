import { AnimatePresence, motion } from 'framer-motion';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AppShell } from './components/AppShell';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { TasksPage } from './pages/TasksPage';
import { AdminPage } from './pages/AdminPage';
import { ProfilePage } from './pages/ProfilePage';
import { useAuth } from './stores/auth';
import { useTheme } from './stores/theme';

function Protected({ children }: { children: React.ReactNode }) {
  const token = useAuth((state) => state.token);
  return token ? <AppShell>{children}</AppShell> : <Navigate to="/login" replace />;
}

export default function App() {
  const location = useLocation();
  const initTheme = useTheme((state) => state.init);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return (
    <AnimatePresence mode="wait">
      <motion.div key={location.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
        <Routes location={location}>
          <Route path="/login" element={<AuthPage />} />
          <Route path="/" element={<Protected><DashboardPage /></Protected>} />
          <Route path="/tasks" element={<Protected><TasksPage /></Protected>} />
          <Route path="/admin" element={<Protected><AdminPage /></Protected>} />
          <Route path="/profile" element={<Protected><ProfilePage /></Protected>} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

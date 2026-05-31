import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useAuthStore } from '@/contexts/AuthContext';
import Home from '@/pages/Home';
import AppProxy from '@/pages/AppProxy';
import Login from '@/pages/Login';

function AuthInitializer({ children }: { children: React.ReactNode }) {
  const checkAuth = useAuthStore((s) => s.checkAuth);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return <>{children}</>;
}

export default function App() {
  return (
    <Router>
      <AuthInitializer>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Home />} />
          <Route path="/app/:id" element={<AppProxy />} />
        </Routes>
      </AuthInitializer>
    </Router>
  );
}

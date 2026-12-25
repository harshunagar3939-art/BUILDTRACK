import { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Sidebar from './components/Sidebar';
import Header from './components/Header';

import Dashboard from './pages/Dashboard';
import AllProjects from './pages/AllProject';
import AddProject from './pages/AddProject';
import FloorDetails from './pages/FloorDetails';
import Measurements from './pages/Measurements';
import Materials from './pages/Materials';
import Estimator from './pages/Estimator';
import Quotations from './pages/Quotations';
import Payments from './pages/Payments';
import Expenses from './pages/Expenses';
import Progress from './pages/Progress';
import Settings from './pages/Settings';

import { syncWithBackend } from './utils/storage';
import './App.css';

function App() {
  // Simple search text shared between Header and AllProjects
  const [globalSearch, setGlobalSearch] = useState('');

  // Backend MongoDB sync status: 'checking' | 'connected' | 'db-offline' | 'server-offline'
  const [dbStatus, setDbStatus] = useState('checking');
  const [syncVersion, setSyncVersion] = useState(0);

  // Pull latest data from MongoDB when app opens
  useEffect(() => {
    let active = true;

    syncWithBackend().then((status) => {
      if (!active) return;
      setDbStatus(status);
      if (status === 'connected') {
        setSyncVersion((v) => v + 1);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="app-layout">
      {/* Left Navigation Sidebar */}
      <Sidebar />

      {/* Right Main Area */}
      <main className="main-content">
        <Header
          globalSearch={globalSearch}
          setGlobalSearch={setGlobalSearch}
          dbStatus={dbStatus}
        />

        {/* All App Pages (key refreshes pages after MongoDB sync) */}
        <div key={syncVersion}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route
              path="/all-projects"
              element={
                <AllProjects
                  globalSearch={globalSearch}
                  setGlobalSearch={setGlobalSearch}
                />
              }
            />
            <Route path="/add-project" element={<AddProject />} />
            <Route path="/floor-details" element={<FloorDetails />} />
            <Route path="/measurements" element={<Measurements />} />
            <Route path="/materials" element={<Materials />} />
            <Route path="/estimator" element={<Estimator />} />
            <Route path="/quotations" element={<Quotations />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/expenses" element={<Expenses />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/settings" element={<Settings />} />

            {/* Redirect unknown URL to Dashboard */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default App;

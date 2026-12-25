import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, Bell, UserCircle } from 'lucide-react';
import { KEYS, loadData, sampleData } from '../utils/storage';

// Title & subtitle for each page route
const pageInfo = {
  '/': {
    title: 'Overview',
    subtitle: "Welcome back! Here's your construction overview."
  },
  '/all-projects': {
    title: 'All Projects',
    subtitle: 'View, edit and manage all your construction sites.'
  },
  '/add-project': {
    title: 'Add Project',
    subtitle: 'Create a new construction project.'
  },
  '/floor-details': {
    title: 'Floor Details',
    subtitle: 'Plan floors, rooms and built-up area for each project.'
  },
  '/measurements': {
    title: 'Measurements',
    subtitle: 'Save room, wall and slab measurements easily.'
  },
  '/materials': {
    title: 'Materials',
    subtitle: 'Track cement, steel, bricks and other site materials.'
  },
  '/estimator': {
    title: 'Cost Estimator',
    subtitle: 'Calculate rough material quantity and construction cost.'
  },
  '/quotations': {
    title: 'Quotations',
    subtitle: 'Create client quotations and download PDF.'
  },
  '/payments': {
    title: 'Client Payments',
    subtitle: 'Track installments received, pending balance and WhatsApp receipts.'
  },
  '/expenses': {
    title: 'Expenses',
    subtitle: 'Track daily project spending and payment records.'
  },
  '/progress': {
    title: 'Work Progress',
    subtitle: 'Update stage-wise completion checklist for every project.'
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Manage company details and saved browser data.'
  }
};

function Header({ globalSearch, setGlobalSearch, dbStatus = 'local' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [showNotif, setShowNotif] = useState(false);

  const info = pageInfo[location.pathname] || pageInfo['/'];

  // Simple database connection pill label
  const statusLabel =
    dbStatus === 'connected'
      ? 'MongoDB Live'
      : dbStatus === 'db-offline'
      ? 'DB Pending'
      : dbStatus === 'checking'
      ? 'Connecting...'
      : 'Local Mode';

  const statusClass =
    dbStatus === 'connected'
      ? 'db-pill online'
      : dbStatus === 'db-offline'
      ? 'db-pill pending'
      : 'db-pill local';

  // Read latest counts for simple notification list
  const projects = loadData(KEYS.projects, sampleData.projects);
  const runningCount = projects.filter((p) => p.status === 'Running').length;
  const planningCount = projects.filter((p) => p.status === 'Planning').length;

  // Close notifications popup whenever user switches page
  function toggleNotif() {
    setShowNotif(!showNotif);
  }

  function handleSearchChange(e) {
    const value = e.target.value;
    setGlobalSearch(value);
    setShowNotif(false);

    // Go to All Projects page when user searches
    if (location.pathname !== '/all-projects' && value.trim()) {
      navigate('/all-projects');
    }
  }

  return (
    <header className="header">
      <div>
        <h3>{info.title}</h3>
        <p>{info.subtitle}</p>
      </div>

      <div className="header-right">
        {/* Live Database Status */}
        <span className={statusClass} title="Backend & MongoDB Atlas status">
          {statusLabel}
        </span>

        {/* Global Search */}
        <div className="search-box">
          <Search size={17} />
          <input
            placeholder="Search projects..."
            value={globalSearch}
            onChange={handleSearchChange}
          />
        </div>

        {/* Notifications Popup */}
        <div className="notif-wrapper">
          <button
            type="button"
            className="icon-btn"
            title="Notifications"
            onClick={toggleNotif}
          >
            <Bell size={19} />
            {runningCount > 0 && <span className="notif-dot" />}
          </button>

          {showNotif && (
            <div className="notif-dropdown" onClick={() => setShowNotif(false)}>
              <h4>Quick Updates</h4>

              <div className="notif-item">
                <strong>{runningCount} Running Projects</strong>
                Keep updating site materials and daily expenses.
              </div>

              <div className="notif-item">
                <strong>{planningCount} Planning Projects</strong>
                Create quotations and floor details to begin work.
              </div>

              <div className="notif-item">
                <strong>{projects.length} Total Projects</strong>
                All data is saved locally in your browser.
              </div>
            </div>
          )}
        </div>

        {/* Profile / Settings Icon */}
        <button
          type="button"
          className="icon-btn"
          title="Company Settings"
          onClick={() => {
            setShowNotif(false);
            navigate('/settings');
          }}
        >
          <UserCircle size={22} />
        </button>
      </div>
    </header>
  );
}

export default Header;

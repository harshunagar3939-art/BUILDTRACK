import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  Activity,
  CheckCircle,
  Ruler,
  ArrowUpRight,
  Plus,
  Calculator,
  FileText,
  IndianRupee,
  CheckSquare,
  AlertTriangle,
  Eye
} from 'lucide-react';
import {
  KEYS,
  loadData,
  sampleData,
  formatMoney,
  formatDate,
  getProjectArea,
  getProjectProgress
} from '../utils/storage';

function Dashboard() {
  const navigate = useNavigate();

  // Load real data from localStorage
  const projects = loadData(KEYS.projects, sampleData.projects);
  const expenses = loadData(KEYS.expenses, sampleData.expenses);
  const payments = loadData(KEYS.payments, sampleData.payments);
  const quotations = loadData(KEYS.quotations, sampleData.quotations);
  const progressMap = loadData(KEYS.progress, sampleData.progress);

  // Calculate dashboard statistics
  const totalProjects = projects.length;
  const planningCount = projects.filter((p) => p.status === 'Planning').length;
  const runningCount = projects.filter((p) => p.status === 'Running').length;
  const completedCount = projects.filter((p) => p.status === 'Completed').length;

  const totalArea = projects.reduce((sum, p) => sum + getProjectArea(p), 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const totalReceived = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  // Check if any project spent 80% or more of its approved quotation budget
  const budgetAlerts = projects.filter((project) => {
    const approvedBudget = quotations
      .filter((q) => q.status === 'Approved' && q.projectId === project.id)
      .reduce((sum, q) => {
        const sub = (q.items || []).reduce(
          (s, it) => s + (Number(it.qty) || 0) * (Number(it.rate) || 0),
          0
        );
        const gst = (sub * (Number(q.gstPercent) || 0)) / 100;
        return sum + sub + gst;
      }, 0);

    if (approvedBudget <= 0) return false;

    const spent = expenses
      .filter((e) => e.projectId === project.id)
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

    return spent >= approvedBudget * 0.8;
  });

  const stats = [
    {
      title: 'Total Projects',
      value: totalProjects,
      note: `${completedCount} completed`,
      icon: Building2
    },
    {
      title: 'Running Projects',
      value: runningCount,
      note: `${planningCount} in planning`,
      icon: Activity
    },
    {
      title: 'Client Received',
      value: formatMoney(totalReceived),
      note: `${payments.length} payment(s)`,
      icon: CheckCircle
    },
    {
      title: 'Total Spent',
      value: formatMoney(totalExpenses),
      note: `${totalArea.toLocaleString('en-IN')} sq ft total area`,
      icon: Ruler
    }
  ];

  // Latest 5 projects
  const recentProjects = projects.slice(0, 5);

  function getBadgeClass(status) {
    if (status === 'Running') return 'badge badge-green';
    if (status === 'Completed') return 'badge badge-blue';
    return 'badge badge-orange';
  }

  return (
    <div className="dashboard">
      {/* Top Heading */}
      <div className="page-heading">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Manage your construction projects, costs and reports in one place.</p>
        </div>

        <button
          type="button"
          className="add-btn"
          onClick={() => navigate('/add-project')}
        >
          <Plus size={17} /> Add New Project
        </button>
      </div>

      {/* Budget Alert Banner */}
      {budgetAlerts.length > 0 && (
        <div className="warning-banner">
          <AlertTriangle size={18} />
          <span>
            <strong>Budget Alert:</strong>{' '}
            {budgetAlerts.map((p) => p.projectName).join(', ')}{' '}
            {budgetAlerts.length === 1 ? 'has' : 'have'} reached 80% or more of the approved quotation budget.
          </span>
        </div>
      )}

      {/* Stat Cards */}
      <div className="stats-grid">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div className="stat-card" key={item.title}>
              <div className="stat-top">
                <span>{item.title}</span>
                <Icon size={21} />
              </div>

              <h2>{item.value}</h2>

              <p>
                <ArrowUpRight size={14} />
                {item.note}
              </p>
            </div>
          );
        })}
      </div>

      {/* Quick Action Shortcuts */}
      <div className="quick-links">
        <Link to="/payments" className="quick-link-card">
          <div className="quick-link-icon"><IndianRupee size={18} /></div>
          <span>Client Payments</span>
        </Link>

        <Link to="/progress" className="quick-link-card">
          <div className="quick-link-icon"><CheckSquare size={18} /></div>
          <span>Work Progress</span>
        </Link>

        <Link to="/quotations" className="quick-link-card">
          <div className="quick-link-icon"><FileText size={18} /></div>
          <span>Create Quotation</span>
        </Link>

        <Link to="/estimator" className="quick-link-card">
          <div className="quick-link-icon"><Calculator size={18} /></div>
          <span>Cost Estimator</span>
        </Link>
      </div>

      {/* Recent Projects Table */}
      <div className="recent-projects">
        <div className="card-header">
          <div>
            <h3>Recent Projects</h3>
            <p>Showing latest {recentProjects.length} projects</p>
          </div>

          <Link to="/all-projects" className="btn-secondary">
            View All Projects
          </Link>
        </div>

        {recentProjects.length > 0 ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Project Name</th>
                  <th>Owner</th>
                  <th>Location</th>
                  <th>Total Area</th>
                  <th>Progress</th>
                  <th>Start Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentProjects.map((project) => {
                  const pct = getProjectProgress(progressMap, project.id);
                  return (
                    <tr key={project.id}>
                      <td><strong>{project.projectName}</strong></td>
                      <td>{project.ownerName}</td>
                      <td>{project.address}</td>
                      <td>{getProjectArea(project).toLocaleString('en-IN')} sq ft</td>
                      <td style={{ minWidth: 110 }}>
                        <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 4 }}>{pct}%</div>
                        <div className="progress-bar-track" style={{ height: 7 }}>
                          <div
                            className={`progress-bar-fill ${pct === 100 ? 'done' : ''}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td>{formatDate(project.startDate)}</td>
                      <td>
                        <span className={getBadgeClass(project.status)}>
                          {project.status}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="action-btn view"
                          title="Open in All Projects"
                          onClick={() => navigate('/all-projects')}
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <Building2 size={40} />
            <h3>No Projects Yet</h3>
            <p>Click "Add New Project" to add your first construction site.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;

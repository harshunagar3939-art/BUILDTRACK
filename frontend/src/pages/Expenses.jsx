import { useEffect, useState } from 'react';
import { Wallet, Plus, Pencil, Trash2, IndianRupee, Receipt, TrendingUp } from 'lucide-react';
import {
  KEYS,
  loadData,
  saveData,
  sampleData,
  formatMoney,
  formatDate,
  makeId
} from '../utils/storage';

const emptyForm = {
  projectId: '',
  title: '',
  category: 'Material',
  amount: '',
  date: new Date().toISOString().slice(0, 10),
  paymentMode: 'UPI',
  notes: ''
};

function Expenses() {
  const projects = loadData(KEYS.projects, sampleData.projects);
  const quotations = loadData(KEYS.quotations, sampleData.quotations);

  const [expenses, setExpenses] = useState(() =>
    loadData(KEYS.expenses, sampleData.expenses)
  );
  const [selectedProject, setSelectedProject] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [form, setForm] = useState({
    ...emptyForm,
    projectId: projects[0]?.id || ''
  });
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    saveData(KEYS.expenses, expenses);
  }, [expenses]);

  const visibleExpenses = expenses.filter((exp) => {
    const matchProject = selectedProject === 'All' || exp.projectId === selectedProject;
    const matchCat = selectedCategory === 'All' || exp.category === selectedCategory;
    return matchProject && matchCat;
  });

  const totalSpent = visibleExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

  // Sum of approved quotations (budget reference)
  const approvedBudget = quotations
    .filter((q) => q.status === 'Approved')
    .filter((q) => selectedProject === 'All' || q.projectId === selectedProject)
    .reduce((sum, q) => {
      const sub = (q.items || []).reduce(
        (s, it) => s + (Number(it.qty) || 0) * (Number(it.rate) || 0),
        0
      );
      const gst = (sub * (Number(q.gstPercent) || 0)) / 100;
      return sum + sub + gst;
    }, 0);

  function getProjectName(projectId) {
    const found = projects.find((p) => p.id === projectId);
    return found ? found.projectName : 'General';
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (editId) {
      setExpenses(expenses.map((item) => (item.id === editId ? { ...item, ...form } : item)));
      setEditId(null);
      alert('Expense updated!');
    } else {
      setExpenses([{ id: makeId('exp'), ...form }, ...expenses]);
      alert('Expense added!');
    }

    setForm({ ...emptyForm, projectId: form.projectId });
  }

  function handleEdit(exp) {
    setEditId(exp.id);
    setForm({
      projectId: exp.projectId,
      title: exp.title,
      category: exp.category,
      amount: exp.amount,
      date: exp.date,
      paymentMode: exp.paymentMode,
      notes: exp.notes || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleDelete(id) {
    if (!window.confirm('Delete this expense?')) return;
    setExpenses(expenses.filter((item) => item.id !== id));
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>Expenses</h2>
          <p>Record site spending and compare it against approved budget.</p>
        </div>

        <div className="toolbar">
          <select
            className="filter-select"
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
          >
            <option value="All">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.projectName}</option>
            ))}
          </select>

          <select
            className="filter-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Material">Material</option>
            <option value="Labour">Labour</option>
            <option value="Transport">Transport</option>
            <option value="Equipment">Equipment</option>
            <option value="Permits">Permits</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="stat-card">
          <div className="stat-top"><span>Total Spent</span><Wallet size={20} /></div>
          <h2>{formatMoney(totalSpent)}</h2>
          <p className="muted">{visibleExpenses.length} expense records</p>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>Approved Budget</span><Receipt size={20} /></div>
          <h2>{formatMoney(approvedBudget)}</h2>
          <p className="muted">From approved quotations</p>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>Remaining Budget</span><TrendingUp size={20} /></div>
          <h2>{formatMoney(approvedBudget - totalSpent)}</h2>
          <p className={totalSpent <= approvedBudget ? '' : 'muted'}>
            <IndianRupee size={13} />
            {approvedBudget === 0
              ? 'No approved quotation yet'
              : totalSpent <= approvedBudget
              ? 'Within budget'
              : 'Over budget'}
          </p>
        </div>
      </div>

      {/* Add Expense Form */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>{editId ? 'Edit Expense' : 'Add New Expense'}</h3>
            <p>Keep daily site payments updated.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid-3">
            <div className="form-group">
              <label>Project</label>
              <select name="projectId" value={form.projectId} onChange={handleChange}>
                <option value="">General</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.projectName}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Title</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Mason wages"
                required
              />
            </div>

            <div className="form-group">
              <label>Category</label>
              <select name="category" value={form.category} onChange={handleChange}>
                <option value="Material">Material</option>
                <option value="Labour">Labour</option>
                <option value="Transport">Transport</option>
                <option value="Equipment">Equipment</option>
                <option value="Permits">Permits</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Amount (₹)</label>
              <input
                type="number"
                name="amount"
                min="0"
                value={form.amount}
                onChange={handleChange}
                placeholder="5000"
                required
              />
            </div>

            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Payment Mode</label>
              <select name="paymentMode" value={form.paymentMode} onChange={handleChange}>
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cheque">Cheque</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label>Notes (Optional)</label>
              <input
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Short note"
              />
            </div>
          </div>

          <div className="form-actions">
            {editId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setEditId(null);
                  setForm({ ...emptyForm, projectId: projects[0]?.id || '' });
                }}
              >
                Cancel
              </button>
            )}
            <button type="submit" className="btn-primary">
              <Plus size={16} /> {editId ? 'Update Expense' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>Expense History</h3>
            <p>Showing {visibleExpenses.length} transactions</p>
          </div>
        </div>

        {visibleExpenses.length > 0 ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Title</th>
                  <th>Project</th>
                  <th>Category</th>
                  <th>Payment Mode</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleExpenses.map((exp) => (
                  <tr key={exp.id}>
                    <td>{formatDate(exp.date)}</td>
                    <td>
                      <strong>{exp.title}</strong>
                      {exp.notes && (
                        <div style={{ fontSize: 11, color: '#7c8799' }}>{exp.notes}</div>
                      )}
                    </td>
                    <td>{getProjectName(exp.projectId)}</td>
                    <td><span className="badge badge-purple">{exp.category}</span></td>
                    <td>{exp.paymentMode}</td>
                    <td><strong>{formatMoney(exp.amount)}</strong></td>
                    <td>
                      <div className="action-group">
                        <button type="button" className="action-btn edit" onClick={() => handleEdit(exp)}>
                          <Pencil size={15} />
                        </button>
                        <button type="button" className="action-btn delete" onClick={() => handleDelete(exp.id)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <Wallet size={36} />
            <h3>No Expenses Found</h3>
            <p>Add your first site expense using the form above.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Expenses;

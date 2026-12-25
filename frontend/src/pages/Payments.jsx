import { useEffect, useState } from 'react';
import {
  IndianRupee,
  Plus,
  Pencil,
  Trash2,
  Wallet,
  Receipt,
  CheckCircle2,
  Clock,
  MessageCircle
} from 'lucide-react';
import {
  KEYS,
  loadData,
  saveData,
  sampleData,
  formatMoney,
  formatDate,
  makeId
} from '../utils/storage';

const PAYMENT_STAGES = [
  'Booking Advance',
  'Foundation',
  'Pillars & Beams',
  'Slab Casting',
  'Brickwork',
  'Plaster',
  'Flooring & Tiles',
  'Finishing',
  'Handover',
  'Other'
];

const emptyForm = {
  projectId: '',
  clientName: '',
  stage: 'Booking Advance',
  amount: '',
  date: new Date().toISOString().slice(0, 10),
  paymentMode: 'UPI',
  notes: ''
};

function Payments() {
  const projects = loadData(KEYS.projects, sampleData.projects);
  const quotations = loadData(KEYS.quotations, sampleData.quotations);
  const expenses = loadData(KEYS.expenses, sampleData.expenses);

  const [payments, setPayments] = useState(() =>
    loadData(KEYS.payments, sampleData.payments)
  );
  const [selectedProject, setSelectedProject] = useState('All');
  const [form, setForm] = useState({
    ...emptyForm,
    projectId: projects[0]?.id || '',
    clientName: projects[0]?.ownerName || ''
  });
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    saveData(KEYS.payments, payments);
  }, [payments]);

  // Filter payments by selected project
  const visiblePayments =
    selectedProject === 'All'
      ? payments
      : payments.filter((item) => item.projectId === selectedProject);

  // Total Approved Deal from Approved Quotations
  const totalDeal = quotations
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

  // Total Money Received from Client
  const totalReceived = visiblePayments.reduce(
    (sum, p) => sum + (Number(p.amount) || 0),
    0
  );

  // Total Pending Balance from Client
  const pendingBalance = Math.max(totalDeal - totalReceived, 0);

  // Total Expenses (for simple cash balance check)
  const totalExpenses = expenses
    .filter((e) => selectedProject === 'All' || e.projectId === selectedProject)
    .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

  const cashBalance = totalReceived - totalExpenses;

  function getProject(projectId) {
    return projects.find((p) => p.id === projectId);
  }

  function getProjectName(projectId) {
    return getProject(projectId)?.projectName || 'General';
  }

  function handleChange(e) {
    const { name, value } = e.target;

    // Auto-fill client name when project changes
    if (name === 'projectId') {
      const found = getProject(value);
      setForm({
        ...form,
        projectId: value,
        clientName: found ? found.ownerName : ''
      });
      return;
    }

    setForm({ ...form, [name]: value });
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (editId) {
      setPayments(
        payments.map((item) => (item.id === editId ? { ...item, ...form } : item))
      );
      setEditId(null);
      alert('Payment updated!');
    } else {
      setPayments([{ id: makeId('pay'), ...form }, ...payments]);
      alert('Payment saved!');
    }

    setForm({
      ...emptyForm,
      projectId: form.projectId,
      clientName: getProject(form.projectId)?.ownerName || ''
    });
  }

  function handleEdit(payment) {
    setEditId(payment.id);
    setForm({
      projectId: payment.projectId,
      clientName: payment.clientName,
      stage: payment.stage,
      amount: payment.amount,
      date: payment.date,
      paymentMode: payment.paymentMode,
      notes: payment.notes || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleDelete(id) {
    if (!window.confirm('Delete this payment record?')) return;
    setPayments(payments.filter((item) => item.id !== id));
  }

  // Open WhatsApp with ready payment receipt message
  function shareOnWhatsApp(payment) {
    const project = getProject(payment.projectId);
    const mobile = (project?.mobile || '').replace(/\D/g, '');
    const phone = mobile.length === 10 ? `91${mobile}` : mobile;

    const message = [
      `Hello ${payment.clientName},`,
      `Payment received for ${getProjectName(payment.projectId)}.`,
      `Stage: ${payment.stage}`,
      `Amount: ${formatMoney(payment.amount)}`,
      `Date: ${formatDate(payment.date)}`,
      `Mode: ${payment.paymentMode}`,
      'Thank you - BUILDTRACK'
    ].join('\n');

    const url = phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(url, '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>Client Payments</h2>
          <p>Track stage-wise payments received, pending client balance and cash in hand.</p>
        </div>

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
      </div>

      {/* Summary Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top"><span>Approved Deal</span><Receipt size={20} /></div>
          <h2>{formatMoney(totalDeal)}</h2>
          <p className="muted">From approved quotations</p>
        </div>

        <div className="stat-card">
          <div className="stat-top"><span>Received Amount</span><CheckCircle2 size={20} /></div>
          <h2>{formatMoney(totalReceived)}</h2>
          <p>{visiblePayments.length} installment(s)</p>
        </div>

        <div className="stat-card">
          <div className="stat-top"><span>Pending Balance</span><Clock size={20} /></div>
          <h2>{formatMoney(pendingBalance)}</h2>
          <p className="muted">
            {totalDeal === 0 ? 'No approved quotation yet' : 'Remaining from client'}
          </p>
        </div>

        <div className="stat-card">
          <div className="stat-top"><span>Cash Balance</span><Wallet size={20} /></div>
          <h2>{formatMoney(cashBalance)}</h2>
          <p className={cashBalance >= 0 ? '' : 'muted'}>
            <IndianRupee size={13} />
            Received minus Expenses
          </p>
        </div>
      </div>

      {/* Add / Edit Payment Form */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>{editId ? 'Edit Payment' : 'Record Client Payment'}</h3>
            <p>Add installment received from the client.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid-3">
            <div className="form-group">
              <label>Project</label>
              <select
                name="projectId"
                value={form.projectId}
                onChange={handleChange}
                required
              >
                <option value="">Select Project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.projectName}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Client Name</label>
              <input
                name="clientName"
                value={form.clientName}
                onChange={handleChange}
                placeholder="Enter client name"
                required
              />
            </div>

            <div className="form-group">
              <label>Payment Stage</label>
              <select name="stage" value={form.stage} onChange={handleChange}>
                {PAYMENT_STAGES.map((stage) => (
                  <option key={stage} value={stage}>{stage}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Amount Received (Rs.)</label>
              <input
                type="number"
                name="amount"
                min="1"
                value={form.amount}
                onChange={handleChange}
                placeholder="100000"
                required
              />
            </div>

            <div className="form-group">
              <label>Payment Date</label>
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
                placeholder="e.g. Cheque no. or remark"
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
                  setForm({
                    ...emptyForm,
                    projectId: projects[0]?.id || '',
                    clientName: projects[0]?.ownerName || ''
                  });
                }}
              >
                Cancel Edit
              </button>
            )}
            <button type="submit" className="btn-primary">
              <Plus size={16} /> {editId ? 'Update Payment' : 'Save Payment'}
            </button>
          </div>
        </form>
      </div>

      {/* Payment History Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>Payment History</h3>
            <p>Showing {visiblePayments.length} payment records</p>
          </div>
        </div>

        {visiblePayments.length > 0 ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Project</th>
                  <th>Client</th>
                  <th>Stage</th>
                  <th>Mode</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visiblePayments.map((payment) => (
                  <tr key={payment.id}>
                    <td>{formatDate(payment.date)}</td>
                    <td><strong>{getProjectName(payment.projectId)}</strong></td>
                    <td>{payment.clientName}</td>
                    <td><span className="badge badge-blue">{payment.stage}</span></td>
                    <td>{payment.paymentMode}</td>
                    <td>
                      <strong>{formatMoney(payment.amount)}</strong>
                      {payment.notes && (
                        <div style={{ fontSize: 11, color: '#7c8799' }}>{payment.notes}</div>
                      )}
                    </td>
                    <td>
                      <div className="action-group">
                        <button
                          type="button"
                          className="btn-whatsapp"
                          title="Send receipt on WhatsApp"
                          onClick={() => shareOnWhatsApp(payment)}
                        >
                          <MessageCircle size={14} /> Share
                        </button>
                        <button
                          type="button"
                          className="action-btn edit"
                          title="Edit Payment"
                          onClick={() => handleEdit(payment)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="action-btn delete"
                          title="Delete Payment"
                          onClick={() => handleDelete(payment.id)}
                        >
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
            <h3>No Payments Recorded</h3>
            <p>Use the form above to record the first client installment.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Payments;

import { useState } from 'react';
import { Save, RotateCcw, Trash2, CheckCircle, Download } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  KEYS,
  loadData,
  saveData,
  sampleData,
  defaultSettings,
  resetSampleData,
  clearAllData,
  formatDate,
  getProjectArea,
  getProjectProgress
} from '../utils/storage';

// Simple helper for PDF currency text (default PDF font supports "Rs.")
function pdfMoney(value) {
  return `Rs. ${(Number(value) || 0).toLocaleString('en-IN')}`;
}

function Settings() {
  const [form, setForm] = useState(() =>
    loadData(KEYS.settings, defaultSettings)
  );
  const [message, setMessage] = useState('');

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  function handleSave(e) {
    e.preventDefault();
    saveData(KEYS.settings, form);
    setMessage('Settings saved successfully! These details will appear on PDF reports and quotations.');
  }

  function handleResetSample() {
    if (!window.confirm('Restore demo sample projects, materials, quotations, payments and expenses?')) return;
    resetSampleData();
    setForm(defaultSettings);
    setMessage('Sample demo data restored! Refresh or visit any page to see it.');
  }

  function handleClearAll() {
    if (!window.confirm('This will delete ALL saved projects, materials, quotations, payments and expenses. Continue?')) return;
    clearAllData();
    setMessage('All records cleared from browser storage.');
  }

  // Export all BUILDTRACK data into one clean PDF report
  function handleDownloadPDF() {
    const projects = loadData(KEYS.projects, sampleData.projects);
    const payments = loadData(KEYS.payments, sampleData.payments);
    const expenses = loadData(KEYS.expenses, sampleData.expenses);
    const materials = loadData(KEYS.materials, sampleData.materials);
    const quotations = loadData(KEYS.quotations, sampleData.quotations);
    const progressMap = loadData(KEYS.progress, sampleData.progress);

    function getProjectName(projectId) {
      const found = projects.find((p) => p.id === projectId);
      return found ? found.projectName : 'General';
    }

    const totalReceived = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

    const doc = new jsPDF();
    const today = new Date().toISOString().slice(0, 10);

    // Company Header
    doc.setFontSize(18);
    doc.text(form.companyName || 'BUILDTRACK Constructions', 14, 18);
    doc.setFontSize(10);
    doc.setTextColor(90);
    doc.text(`${form.address || ''}`, 14, 24);
    doc.text(`Phone: ${form.phone || ''} | Email: ${form.email || ''}`, 14, 30);
    doc.text(`Full Report Date: ${formatDate(today)}`, 14, 36);

    // Quick Summary
    doc.setTextColor(0);
    doc.setFontSize(12);
    doc.text(
      `Projects: ${projects.length}   |   Received: ${pdfMoney(totalReceived)}   |   Expenses: ${pdfMoney(totalExpenses)}`,
      14,
      46
    );

    // 1. Projects Table
    let currentY = 54;
    doc.setFontSize(13);
    doc.text('1. Projects & Work Progress', 14, currentY);
    autoTable(doc, {
      startY: currentY + 4,
      head: [['Project Name', 'Owner', 'Area (sq ft)', 'Progress', 'Status']],
      body:
        projects.length > 0
          ? projects.map((p) => [
              p.projectName,
              p.ownerName,
              getProjectArea(p).toLocaleString('en-IN'),
              `${getProjectProgress(progressMap, p.id)}%`,
              p.status
            ])
          : [['No projects found', '-', '-', '-', '-']]
    });

    // 2. Client Payments Table
    currentY = doc.lastAutoTable.finalY + 12;
    doc.setFontSize(13);
    doc.text('2. Client Payments', 14, currentY);
    autoTable(doc, {
      startY: currentY + 4,
      head: [['Date', 'Project', 'Client', 'Stage', 'Mode', 'Amount']],
      body:
        payments.length > 0
          ? payments.map((p) => [
              formatDate(p.date),
              getProjectName(p.projectId),
              p.clientName,
              p.stage,
              p.paymentMode,
              pdfMoney(p.amount)
            ])
          : [['No payments found', '-', '-', '-', '-', '-']]
    });

    // 3. Expenses Table
    currentY = doc.lastAutoTable.finalY + 12;
    doc.setFontSize(13);
    doc.text('3. Expenses', 14, currentY);
    autoTable(doc, {
      startY: currentY + 4,
      head: [['Date', 'Title', 'Project', 'Category', 'Mode', 'Amount']],
      body:
        expenses.length > 0
          ? expenses.map((e) => [
              formatDate(e.date),
              e.title,
              getProjectName(e.projectId),
              e.category,
              e.paymentMode,
              pdfMoney(e.amount)
            ])
          : [['No expenses found', '-', '-', '-', '-', '-']]
    });

    // 4. Materials Table
    currentY = doc.lastAutoTable.finalY + 12;
    doc.setFontSize(13);
    doc.text('4. Materials', 14, currentY);
    autoTable(doc, {
      startY: currentY + 4,
      head: [['Material', 'Project', 'Qty', 'Rate', 'Total', 'Status']],
      body:
        materials.length > 0
          ? materials.map((m) => [
              m.name,
              getProjectName(m.projectId),
              `${m.quantity} ${m.unit}`,
              pdfMoney(m.rate),
              pdfMoney((Number(m.quantity) || 0) * (Number(m.rate) || 0)),
              m.status
            ])
          : [['No materials found', '-', '-', '-', '-', '-']]
    });

    // 5. Quotations Table
    currentY = doc.lastAutoTable.finalY + 12;
    doc.setFontSize(13);
    doc.text('5. Quotations', 14, currentY);
    autoTable(doc, {
      startY: currentY + 4,
      head: [['Quote #', 'Project', 'Client', 'Date', 'Total (with GST)', 'Status']],
      body:
        quotations.length > 0
          ? quotations.map((q) => {
              const sub = (q.items || []).reduce(
                (s, it) => s + (Number(it.qty) || 0) * (Number(it.rate) || 0),
                0
              );
              const total = sub + (sub * (Number(q.gstPercent) || 0)) / 100;
              return [
                q.quoteNumber,
                getProjectName(q.projectId),
                q.clientName,
                formatDate(q.date),
                pdfMoney(total),
                q.status
              ];
            })
          : [['No quotations found', '-', '-', '-', '-', '-']]
    });

    doc.save(`BUILDTRACK-Report-${today}.pdf`);
    setMessage('PDF report downloaded successfully!');
  }

  return (
    <div className="add-project">
      <div className="form-heading">
        <div>
          <h2>Settings</h2>
          <p>Update company details used on quotations and download full PDF report.</p>
        </div>
      </div>

      {message && (
        <div className="info-banner">
          <span>
            <CheckCircle size={15} style={{ marginRight: 6, verticalAlign: 'middle' }} />
            {message}
          </span>
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="form-section">
          <h3>Company Profile</h3>

          <div className="form-grid">
            <div className="form-group">
              <label>Company Name</label>
              <input
                name="companyName"
                value={form.companyName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Owner / Contractor Name</label>
              <input
                name="ownerName"
                value={form.ownerName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group full-width">
              <label>Office Address</label>
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Default Rates</h3>

          <div className="form-grid">
            <div className="form-group">
              <label>Default Construction Rate (Rs. per sq ft)</label>
              <input
                type="number"
                name="defaultRate"
                min="0"
                value={form.defaultRate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Default GST (%)</label>
              <input
                type="number"
                name="defaultGst"
                min="0"
                max="50"
                value={form.defaultGst}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="save-btn">
            <Save size={16} /> Save Settings
          </button>
        </div>
      </form>

      {/* PDF Report & Data Management */}
      <div className="card" style={{ marginTop: 22 }}>
        <div className="card-header">
          <div>
            <h3>PDF Report & Data Management</h3>
            <p>Download all projects, payments, expenses, materials and quotations in one PDF.</p>
          </div>
        </div>

        <div className="toolbar">
          <button type="button" className="btn-primary" onClick={handleDownloadPDF}>
            <Download size={15} /> Download Full Report (PDF)
          </button>

          <button type="button" className="btn-secondary" onClick={handleResetSample}>
            <RotateCcw size={15} /> Restore Sample Data
          </button>

          <button type="button" className="btn-danger" onClick={handleClearAll}>
            <Trash2 size={15} /> Clear All Data
          </button>
        </div>
      </div>
    </div>
  );
}

export default Settings;

import { useEffect, useState } from 'react';
import { FileText, Plus, Download, Trash2, X } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  KEYS,
  loadData,
  saveData,
  sampleData,
  defaultSettings,
  formatMoney,
  formatDate,
  makeId,
  getNextQuoteNumber
} from '../utils/storage';

const blankItem = { description: '', qty: '1', unit: 'sq ft', rate: '' };

function Quotations() {
  const projects = loadData(KEYS.projects, sampleData.projects);
  const settings = loadData(KEYS.settings, defaultSettings);

  const [quotations, setQuotations] = useState(() =>
    loadData(KEYS.quotations, sampleData.quotations)
  );
  const [showForm, setShowForm] = useState(false);

  // Simple quotation form state
  const [projectId, setProjectId] = useState(projects[0]?.id || '');
  const [clientName, setClientName] = useState(projects[0]?.ownerName || '');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [gstPercent, setGstPercent] = useState(String(settings.defaultGst ?? 18));
  const [notes, setNotes] = useState('Valid for 30 days. Payment in stages.');
  const [items, setItems] = useState([{ ...blankItem }]);

  useEffect(() => {
    saveData(KEYS.quotations, quotations);
  }, [quotations]);

  function getProjectName(id) {
    const found = projects.find((p) => p.id === id);
    return found ? found.projectName : 'Custom Project';
  }

  // Helper to calculate subtotal, GST and grand total for any quotation
  function calcTotals(quote) {
    const subTotal = (quote.items || []).reduce(
      (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.rate) || 0),
      0
    );
    const gstAmount = (subTotal * (Number(quote.gstPercent) || 0)) / 100;
    const grandTotal = subTotal + gstAmount;
    return { subTotal, gstAmount, grandTotal };
  }

  // Auto-fill client name when project changes
  function handleProjectChange(e) {
    const id = e.target.value;
    setProjectId(id);
    const found = projects.find((p) => p.id === id);
    if (found) setClientName(found.ownerName);
  }

  // Edit line item row
  function updateItem(index, field, value) {
    const updated = items.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    );
    setItems(updated);
  }

  function addItemRow() {
    setItems([...items, { ...blankItem }]);
  }

  function removeItemRow(index) {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  }

  function handleSaveQuotation(e) {
    e.preventDefault();

    if (!clientName.trim()) {
      alert('Please enter client name.');
      return;
    }

    const newQuote = {
      id: makeId('qt'),
      quoteNumber: getNextQuoteNumber(quotations),
      projectId,
      clientName: clientName.trim(),
      date,
      gstPercent,
      status: 'Draft',
      notes,
      items: items.map((it) => ({
        description: it.description.trim(),
        qty: Number(it.qty) || 0,
        unit: it.unit,
        rate: Number(it.rate) || 0
      }))
    };

    setQuotations([newQuote, ...quotations]);
    setShowForm(false);
    setItems([{ ...blankItem }]);
    setDate(new Date().toISOString().slice(0, 10));
    setNotes('Valid for 30 days. Payment in stages.');
    alert('Quotation created!');
  }

  function handleStatusChange(id, newStatus) {
    setQuotations(
      quotations.map((q) => (q.id === id ? { ...q, status: newStatus } : q))
    );
  }

  function handleDelete(id) {
    if (!window.confirm('Delete this quotation?')) return;
    setQuotations(quotations.filter((q) => q.id !== id));
  }

  // Generate clean PDF using jsPDF + autoTable
  function downloadPDF(quote) {
    const doc = new jsPDF();
    const { subTotal, gstAmount, grandTotal } = calcTotals(quote);

    // Company Header
    doc.setFontSize(18);
    doc.text(settings.companyName || 'BUILDTRACK Constructions', 14, 20);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(settings.address || '', 14, 26);
    doc.text(`Phone: ${settings.phone || ''} | Email: ${settings.email || ''}`, 14, 32);

    // Quotation Info
    doc.setTextColor(0);
    doc.setFontSize(14);
    doc.text(`QUOTATION: ${quote.quoteNumber}`, 14, 46);
    doc.setFontSize(10);
    doc.text(`Client: ${quote.clientName}`, 14, 53);
    doc.text(`Project: ${getProjectName(quote.projectId)}`, 14, 59);
    doc.text(`Date: ${formatDate(quote.date)}`, 14, 65);
    doc.text(`Status: ${quote.status}`, 14, 71);

    // Line items table
    const tableRows = (quote.items || []).map((item, idx) => [
      idx + 1,
      item.description,
      `${item.qty} ${item.unit}`,
      `Rs. ${Number(item.rate).toLocaleString('en-IN')}`,
      `Rs. ${(Number(item.qty) * Number(item.rate)).toLocaleString('en-IN')}`
    ]);

    autoTable(doc, {
      startY: 78,
      head: [['#', 'Description', 'Qty', 'Rate', 'Amount']],
      body: tableRows
    });

    const finalY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 78) + 10;
    doc.setFontSize(11);
    doc.text(`Subtotal: Rs. ${subTotal.toLocaleString('en-IN')}`, 14, finalY);
    doc.text(`GST (${quote.gstPercent}%): Rs. ${gstAmount.toLocaleString('en-IN')}`, 14, finalY + 7);
    doc.setFontSize(13);
    doc.text(`Grand Total: Rs. ${grandTotal.toLocaleString('en-IN')}`, 14, finalY + 16);

    if (quote.notes) {
      doc.setFontSize(10);
      doc.setTextColor(90);
      const wrappedNotes = doc.splitTextToSize(`Notes: ${quote.notes}`, 180);
      doc.text(wrappedNotes, 14, finalY + 26);
    }

    doc.save(`${quote.quoteNumber}.pdf`);
  }

  const formPreview = calcTotals({ items, gstPercent });

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>Quotations</h2>
          <p>Create client quotations, update status and download PDF.</p>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? <X size={16} /> : <Plus size={16} />}
          {showForm ? 'Close Form' : 'New Quotation'}
        </button>
      </div>

      {/* Create Quotation Form */}
      {showForm && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3>Create Quotation</h3>
              <p>Add work items and GST percentage.</p>
            </div>
          </div>

          <form onSubmit={handleSaveQuotation}>
            <div className="form-grid-3">
              <div className="form-group">
                <label>Project</label>
                <select value={projectId} onChange={handleProjectChange}>
                  <option value="">Custom Project</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.projectName}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Client Name</label>
                <input
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Line Items */}
            <div style={{ marginTop: 20 }}>
              <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 10 }}>
                Work Items
              </label>

              {items.map((item, idx) => (
                <div className="line-item-row" key={idx}>
                  <input
                    placeholder="Work description (e.g. Brickwork)"
                    value={item.description}
                    onChange={(e) => updateItem(idx, 'description', e.target.value)}
                    required
                  />
                  <input
                    type="number"
                    placeholder="Qty"
                    min="0"
                    value={item.qty}
                    onChange={(e) => updateItem(idx, 'qty', e.target.value)}
                    required
                  />
                  <input
                    placeholder="Unit"
                    value={item.unit}
                    onChange={(e) => updateItem(idx, 'unit', e.target.value)}
                  />
                  <input
                    type="number"
                    placeholder="Rate (₹)"
                    min="0"
                    value={item.rate}
                    onChange={(e) => updateItem(idx, 'rate', e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="action-btn delete"
                    onClick={() => removeItemRow(idx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}

              <button type="button" className="btn-secondary" onClick={addItemRow} style={{ marginTop: 6 }}>
                <Plus size={15} /> Add Item Row
              </button>
            </div>

            <div className="form-grid" style={{ marginTop: 20 }}>
              <div className="form-group">
                <label>GST (%)</label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={gstPercent}
                  onChange={(e) => setGstPercent(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Notes</label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            <div className="quote-summary">
              <div className="quote-summary-row">
                <span>Subtotal</span>
                <strong>{formatMoney(formPreview.subTotal)}</strong>
              </div>
              <div className="quote-summary-row">
                <span>GST ({gstPercent}%)</span>
                <strong>{formatMoney(formPreview.gstAmount)}</strong>
              </div>
              <div className="quote-summary-row total">
                <span>Grand Total</span>
                <span>{formatMoney(formPreview.grandTotal)}</span>
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Save Quotation
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Quotations List */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>Saved Quotations</h3>
            <p>Total {quotations.length} quotations</p>
          </div>
        </div>

        {quotations.length > 0 ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Quote #</th>
                  <th>Project</th>
                  <th>Client</th>
                  <th>Date</th>
                  <th>Grand Total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {quotations.map((quote) => {
                  const totals = calcTotals(quote);
                  return (
                    <tr key={quote.id}>
                      <td><strong>{quote.quoteNumber}</strong></td>
                      <td>{getProjectName(quote.projectId)}</td>
                      <td>{quote.clientName}</td>
                      <td>{formatDate(quote.date)}</td>
                      <td><strong>{formatMoney(totals.grandTotal)}</strong></td>
                      <td>
                        <select
                          className="filter-select"
                          style={{ height: 32, fontSize: 12 }}
                          value={quote.status}
                          onChange={(e) => handleStatusChange(quote.id, e.target.value)}
                        >
                          <option value="Draft">Draft</option>
                          <option value="Sent">Sent</option>
                          <option value="Approved">Approved</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </td>
                      <td>
                        <div className="action-group">
                          <button
                            type="button"
                            className="action-btn view"
                            title="Download PDF"
                            onClick={() => downloadPDF(quote)}
                          >
                            <Download size={15} />
                          </button>
                          <button
                            type="button"
                            className="action-btn delete"
                            title="Delete"
                            onClick={() => handleDelete(quote.id)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <FileText size={36} />
            <h3>No Quotations Yet</h3>
            <p>Click "New Quotation" or create one from the Estimator page.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Quotations;

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calculator, FileText, Boxes } from 'lucide-react';
import {
  KEYS,
  loadData,
  saveData,
  sampleData,
  defaultSettings,
  formatMoney,
  makeId,
  getNextQuoteNumber
} from '../utils/storage';

const QUALITY_OPTIONS = [
  { key: 'Basic', label: 'Basic Quality', rate: 1400, note: 'Economy finish & standard fittings' },
  { key: 'Standard', label: 'Standard Quality', rate: 1800, note: 'Branded cement, steel & good tiles' },
  { key: 'Premium', label: 'Premium Quality', rate: 2400, note: 'Luxury finish, teak wood & top brands' }
];

function Estimator() {
  const navigate = useNavigate();
  const projects = loadData(KEYS.projects, sampleData.projects);
  const settings = loadData(KEYS.settings, defaultSettings);

  const defaultRate = Number(settings.defaultRate) || 1800;
  const matchedQuality = QUALITY_OPTIONS.find((opt) => opt.rate === defaultRate);

  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || '');
  const [length, setLength] = useState(projects[0]?.length || '40');
  const [width, setWidth] = useState(projects[0]?.width || '30');
  const [floors, setFloors] = useState(projects[0]?.floors || '2');
  const [quality, setQuality] = useState(matchedQuality ? matchedQuality.key : 'Custom');
  const [ratePerSqFt, setRatePerSqFt] = useState(defaultRate);

  // Fill plot size when user picks a saved project
  function handleProjectSelect(e) {
    const id = e.target.value;
    setSelectedProjectId(id);

    const found = projects.find((p) => p.id === id);
    if (found) {
      setLength(found.length);
      setWidth(found.width);
      setFloors(found.floors);
    }
  }

  function handleQualityPick(option) {
    setQuality(option.key);
    setRatePerSqFt(option.rate);
  }

  // Simple construction area & cost formulas
  const singleFloorArea = (Number(length) || 0) * (Number(width) || 0);
  const floorCount = Number(floors) > 0 ? Number(floors) : 0;
  const totalArea = singleFloorArea * floorCount;
  const totalCost = totalArea * (Number(ratePerSqFt) || 0);

  // Approximate material quantities per sq ft (easy thumb rules)
  const materialEstimate = [
    { name: 'Cement', qty: Math.round(totalArea * 0.4), unit: 'Bags' },
    { name: 'Steel (TMT)', qty: Math.round(totalArea * 4), unit: 'Kg' },
    { name: 'Sand', qty: Math.round(totalArea * 1.8), unit: 'CFT' },
    { name: 'Aggregate (Gitti)', qty: Math.round(totalArea * 1.35), unit: 'CFT' },
    { name: 'Bricks', qty: Math.round(totalArea * 8), unit: 'Nos' },
    { name: 'Paint', qty: Math.round(totalArea * 0.18), unit: 'Litres' }
  ];

  // Cost split by construction stage (%)
  const costBreakdown = [
    { name: 'Foundation', percent: 12, value: Math.round(totalCost * 0.12) },
    { name: 'RCC Structure', percent: 28, value: Math.round(totalCost * 0.28) },
    { name: 'Brickwork & Plaster', percent: 18, value: Math.round(totalCost * 0.18) },
    { name: 'Flooring & Tiles', percent: 16, value: Math.round(totalCost * 0.16) },
    { name: 'Electrical & Plumbing', percent: 14, value: Math.round(totalCost * 0.14) },
    { name: 'Paint & Finishing', percent: 12, value: Math.round(totalCost * 0.12) }
  ];

  // Save this estimate directly as a Draft Quotation
  function handleSaveAsQuotation() {
    if (totalArea <= 0) {
      alert('Please enter valid plot dimensions first.');
      return;
    }

    const oldQuotes = loadData(KEYS.quotations, sampleData.quotations);
    const project = projects.find((p) => p.id === selectedProjectId);

    const newQuote = {
      id: makeId('qt'),
      quoteNumber: getNextQuoteNumber(oldQuotes),
      projectId: selectedProjectId || '',
      clientName: project?.ownerName || 'New Client',
      date: new Date().toISOString().slice(0, 10),
      gstPercent: String(settings.defaultGst ?? 18),
      status: 'Draft',
      notes: `Generated from Estimator (${quality} Quality @ ₹${ratePerSqFt}/sq ft).`,
      items: costBreakdown.map((stage) => ({
        description: stage.name,
        qty: totalArea,
        unit: 'sq ft',
        rate: Math.round((ratePerSqFt * stage.percent) / 100)
      }))
    };

    saveData(KEYS.quotations, [newQuote, ...oldQuotes]);
    alert('Estimate saved as Quotation!');
    navigate('/quotations');
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>Cost Estimator</h2>
          <p>Quickly estimate construction budget and rough material quantities.</p>
        </div>

        <button type="button" className="btn-primary" onClick={handleSaveAsQuotation}>
          <FileText size={16} /> Save as Quotation
        </button>
      </div>

      {/* Input Card */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3><Calculator size={17} style={{ marginRight: 6, verticalAlign: 'middle' }} /> Enter Plot Details</h3>
            <p>Choose a project to auto-fill dimensions or type manually.</p>
          </div>
        </div>

        <div className="form-grid-3">
          <div className="form-group">
            <label>Select Project (Optional)</label>
            <select value={selectedProjectId} onChange={handleProjectSelect}>
              <option value="">Custom Plot</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.projectName}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Plot Length (ft)</label>
            <input
              type="number"
              min="0"
              value={length}
              onChange={(e) => setLength(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Plot Width (ft)</label>
            <input
              type="number"
              min="0"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Number of Floors</label>
            <input
              type="number"
              min="1"
              value={floors}
              onChange={(e) => setFloors(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Custom Rate per sq ft (₹)</label>
            <input
              type="number"
              min="0"
              value={ratePerSqFt}
              onChange={(e) => {
                const newRate = Number(e.target.value) || 0;
                const match = QUALITY_OPTIONS.find((opt) => opt.rate === newRate);
                setRatePerSqFt(newRate);
                setQuality(match ? match.key : 'Custom');
              }}
            />
          </div>
        </div>

        <div className="form-group" style={{ marginTop: 18 }}>
          <label>Construction Quality</label>
          <div className="quality-grid">
            {QUALITY_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt.key}
                className={`quality-btn ${quality === opt.key ? 'active' : ''}`}
                onClick={() => handleQualityPick(opt)}
              >
                <strong>{opt.label} — ₹{opt.rate}/sq ft</strong>
                <span>{opt.note}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Result Preview */}
        <div className="preview-box">
          <div>
            <span>Single Floor Area</span>
            <strong>{singleFloorArea.toLocaleString('en-IN')} sq ft</strong>
          </div>
          <div>
            <span>Total Built-Up Area</span>
            <strong>{totalArea.toLocaleString('en-IN')} sq ft</strong>
          </div>
          <div>
            <span>Estimated Total Cost</span>
            <strong>{formatMoney(totalCost)}</strong>
          </div>
        </div>
      </div>

      {/* Estimated Material Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3><Boxes size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} /> Estimated Material Needed</h3>
            <p>Based on standard Indian thumb rules</p>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="data-table" style={{ minWidth: '100%' }}>
            <thead>
              <tr>
                <th>Material</th>
                <th>Estimated Quantity</th>
              </tr>
            </thead>
            <tbody>
              {materialEstimate.map((item) => (
                <tr key={item.name}>
                  <td><strong>{item.name}</strong></td>
                  <td>{item.qty.toLocaleString('en-IN')} {item.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Breakdown Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>Detailed Cost Breakdown</h3>
            <p>Approximate cost for each construction stage</p>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="data-table" style={{ minWidth: '100%' }}>
            <thead>
              <tr>
                <th>Work Stage</th>
                <th>Share (%)</th>
                <th>Estimated Cost</th>
              </tr>
            </thead>
            <tbody>
              {costBreakdown.map((stage) => (
                <tr key={stage.name}>
                  <td><strong>{stage.name}</strong></td>
                  <td>{stage.percent}%</td>
                  <td><strong>{formatMoney(stage.value)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Estimator;

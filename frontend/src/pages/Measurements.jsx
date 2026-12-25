import { useEffect, useState } from 'react';
import { Ruler, Plus, Pencil, Trash2 } from 'lucide-react';
import { KEYS, loadData, saveData, sampleData, makeId } from '../utils/storage';

const emptyForm = {
  projectId: '',
  label: '',
  category: 'Room',
  length: '',
  width: '',
  height: '1',
  unit: 'sq ft'
};

function Measurements() {
  const projects = loadData(KEYS.projects, sampleData.projects);

  const [items, setItems] = useState(() =>
    loadData(KEYS.measurements, sampleData.measurements)
  );
  const [selectedProject, setSelectedProject] = useState('All');
  const [form, setForm] = useState({
    ...emptyForm,
    projectId: projects[0]?.id || ''
  });
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    saveData(KEYS.measurements, items);
  }, [items]);

  // Calculate single measurement value (L x W x H)
  function calcValue(m) {
    const l = Number(m.length) || 0;
    const w = Number(m.width) || 0;
    const h = m.height === '' ? 0 : Number(m.height);
    if (Number.isNaN(h)) return 0;
    return l * w * h;
  }

  const liveTotal = calcValue(form);

  const visibleItems =
    selectedProject === 'All'
      ? items
      : items.filter((item) => item.projectId === selectedProject);

  // Separate totals by unit so sq ft, cu ft and rft are not mixed
  const totalSqFt = visibleItems
    .filter((i) => i.unit === 'sq ft')
    .reduce((sum, i) => sum + calcValue(i), 0);
  const totalCuFt = visibleItems
    .filter((i) => i.unit === 'cu ft')
    .reduce((sum, i) => sum + calcValue(i), 0);
  const totalRft = visibleItems
    .filter((i) => i.unit === 'rft')
    .reduce((sum, i) => sum + calcValue(i), 0);

  function getProjectName(projectId) {
    const found = projects.find((p) => p.id === projectId);
    return found ? found.projectName : 'Unknown Project';
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!form.projectId) {
      alert('Please add a project first.');
      return;
    }

    if (editId) {
      setItems(items.map((i) => (i.id === editId ? { ...i, ...form } : i)));
      setEditId(null);
      alert('Measurement updated!');
    } else {
      setItems([{ id: makeId('ms'), ...form }, ...items]);
      alert('Measurement added!');
    }

    setForm({ ...emptyForm, projectId: form.projectId });
  }

  function handleEdit(item) {
    setEditId(item.id);
    setForm({
      projectId: item.projectId,
      label: item.label,
      category: item.category,
      length: item.length,
      width: item.width,
      height: item.height,
      unit: item.unit
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleDelete(id) {
    if (!window.confirm('Delete this measurement?')) return;
    setItems(items.filter((i) => i.id !== id));
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>Measurements</h2>
          <p>Save room, wall, flooring, plaster and paint measurements.</p>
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

      {/* Add Measurement Form */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>{editId ? 'Edit Measurement' : 'Add New Measurement'}</h3>
            <p>Enter Length × Width × Height (keep Height as 1 for flat floor area).</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid-3">
            <div className="form-group">
              <label>Project</label>
              <select name="projectId" value={form.projectId} onChange={handleChange} required>
                <option value="">Select Project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.projectName}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Label / Area Name</label>
              <input
                name="label"
                value={form.label}
                onChange={handleChange}
                placeholder="e.g. Living Room Floor"
                required
              />
            </div>

            <div className="form-group">
              <label>Category</label>
              <select name="category" value={form.category} onChange={handleChange}>
                <option value="Room">Room</option>
                <option value="Flooring">Flooring</option>
                <option value="Wall">Wall</option>
                <option value="Plaster">Plaster</option>
                <option value="Painting">Painting</option>
                <option value="Slab">Slab</option>
              </select>
            </div>

            <div className="form-group">
              <label>Length (ft)</label>
              <input
                type="number"
                name="length"
                step="any"
                min="0"
                value={form.length}
                onChange={handleChange}
                placeholder="20"
                required
              />
            </div>

            <div className="form-group">
              <label>Width (ft)</label>
              <input
                type="number"
                name="width"
                step="any"
                min="0"
                value={form.width}
                onChange={handleChange}
                placeholder="15"
                required
              />
            </div>

            <div className="form-group">
              <label>Height / Qty</label>
              <input
                type="number"
                name="height"
                step="any"
                min="0"
                value={form.height}
                onChange={handleChange}
                placeholder="1"
                required
              />
            </div>

            <div className="form-group">
              <label>Unit</label>
              <select name="unit" value={form.unit} onChange={handleChange}>
                <option value="sq ft">sq ft</option>
                <option value="cu ft">cu ft</option>
                <option value="rft">rft</option>
              </select>
            </div>
          </div>

          <div className="preview-box">
            <div>
              <span>Calculated Measurement</span>
              <strong>{liveTotal.toFixed(2)} {form.unit}</strong>
            </div>
            <div>
              <span>Total sq ft</span>
              <strong>{totalSqFt.toLocaleString('en-IN', { maximumFractionDigits: 2 })} sq ft</strong>
            </div>
            <div>
              <span>Total cu ft</span>
              <strong>{totalCuFt.toLocaleString('en-IN', { maximumFractionDigits: 2 })} cu ft</strong>
            </div>
            <div>
              <span>Total rft</span>
              <strong>{totalRft.toLocaleString('en-IN', { maximumFractionDigits: 2 })} rft</strong>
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
                Cancel Edit
              </button>
            )}
            <button type="submit" className="btn-primary">
              <Plus size={16} /> {editId ? 'Update Measurement' : 'Add Measurement'}
            </button>
          </div>
        </form>
      </div>

      {/* Measurements Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>Saved Measurements</h3>
            <p>Showing {visibleItems.length} records</p>
          </div>
        </div>

        {visibleItems.length > 0 ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Label</th>
                  <th>Category</th>
                  <th>Dimensions (L × W × H)</th>
                  <th>Total</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{getProjectName(item.projectId)}</strong></td>
                    <td>{item.label}</td>
                    <td><span className="badge badge-blue">{item.category}</span></td>
                    <td>{item.length} × {item.width} × {item.height}</td>
                    <td><strong>{calcValue(item).toFixed(2)} {item.unit}</strong></td>
                    <td>
                      <div className="action-group">
                        <button type="button" className="action-btn edit" onClick={() => handleEdit(item)}>
                          <Pencil size={15} />
                        </button>
                        <button type="button" className="action-btn delete" onClick={() => handleDelete(item.id)}>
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
            <Ruler size={36} />
            <h3>No Measurements Yet</h3>
            <p>Add your first measurement above.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Measurements;

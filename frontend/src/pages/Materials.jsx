import { useEffect, useState } from 'react';
import { Boxes, Plus, Pencil, Trash2, IndianRupee, CheckCircle2, Clock } from 'lucide-react';
import { KEYS, loadData, saveData, sampleData, makeId, formatMoney } from '../utils/storage';

const emptyForm = {
  projectId: '',
  name: '',
  category: 'Cement',
  quantity: '',
  unit: 'Bags',
  rate: '',
  status: 'Ordered'
};

function Materials() {
  const projects = loadData(KEYS.projects, sampleData.projects);

  const [materials, setMaterials] = useState(() =>
    loadData(KEYS.materials, sampleData.materials)
  );
  const [selectedProject, setSelectedProject] = useState('All');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    ...emptyForm,
    projectId: projects[0]?.id || ''
  });
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    saveData(KEYS.materials, materials);
  }, [materials]);

  // Filter by project and search keyword
  const visibleMaterials = materials.filter((item) => {
    const matchProject = selectedProject === 'All' || item.projectId === selectedProject;
    const matchSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());
    return matchProject && matchSearch;
  });

  // Summary calculations
  const totalCost = visibleMaterials.reduce(
    (sum, m) => sum + (Number(m.quantity) || 0) * (Number(m.rate) || 0),
    0
  );
  const deliveredCount = visibleMaterials.filter((m) => m.status === 'Delivered').length;
  const orderedCount = visibleMaterials.filter((m) => m.status === 'Ordered').length;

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

    if (!form.name.trim()) {
      alert('Please enter material name.');
      return;
    }

    const cleanForm = { ...form, name: form.name.trim() };

    if (editId) {
      setMaterials(materials.map((m) => (m.id === editId ? { ...m, ...cleanForm } : m)));
      setEditId(null);
      alert('Material updated!');
    } else {
      setMaterials([{ id: makeId('mat'), ...cleanForm }, ...materials]);
      alert('Material added!');
    }

    setForm({ ...emptyForm, projectId: form.projectId });
  }

  function handleEdit(item) {
    setEditId(item.id);
    setForm({
      projectId: item.projectId,
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      rate: item.rate,
      status: item.status
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleDelete(id) {
    if (!window.confirm('Delete this material entry?')) return;
    setMaterials(materials.filter((m) => m.id !== id));
  }

  function getBadgeClass(status) {
    if (status === 'Delivered') return 'badge badge-green';
    if (status === 'Used') return 'badge badge-blue';
    return 'badge badge-orange';
  }

  const previewCost = (Number(form.quantity) || 0) * (Number(form.rate) || 0);

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>Materials</h2>
          <p>Track site material orders, quantities, rates and total cost.</p>
        </div>

        <div className="toolbar">
          <input
            className="filter-input"
            placeholder="Search material..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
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
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top"><span>Material Items</span><Boxes size={20} /></div>
          <h2>{visibleMaterials.length}</h2>
          <p className="muted">Total entries</p>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>Total Value</span><IndianRupee size={20} /></div>
          <h2>{formatMoney(totalCost)}</h2>
          <p className="muted">Quantity × Rate</p>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>Delivered</span><CheckCircle2 size={20} /></div>
          <h2>{deliveredCount}</h2>
          <p>Received on site</p>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>Pending Orders</span><Clock size={20} /></div>
          <h2>{orderedCount}</h2>
          <p className="muted">Yet to deliver</p>
        </div>
      </div>

      {/* Add Material Form */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>{editId ? 'Edit Material' : 'Add Material Entry'}</h3>
            <p>Total cost is calculated automatically.</p>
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
              <label>Material Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. OPC Cement 50kg"
                required
              />
            </div>

            <div className="form-group">
              <label>Category</label>
              <select name="category" value={form.category} onChange={handleChange}>
                <option value="Cement">Cement</option>
                <option value="Steel">Steel</option>
                <option value="Bricks">Bricks</option>
                <option value="Sand">Sand</option>
                <option value="Aggregate">Aggregate</option>
                <option value="Tiles">Tiles</option>
                <option value="Paint">Paint</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Electrical">Electrical</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Quantity</label>
              <input
                type="number"
                name="quantity"
                step="any"
                min="0"
                value={form.quantity}
                onChange={handleChange}
                placeholder="100"
                required
              />
            </div>

            <div className="form-group">
              <label>Unit</label>
              <select name="unit" value={form.unit} onChange={handleChange}>
                <option value="Bags">Bags</option>
                <option value="Kg">Kg</option>
                <option value="Ton">Ton</option>
                <option value="Nos">Nos</option>
                <option value="CFT">CFT</option>
                <option value="Litres">Litres</option>
                <option value="sq ft">sq ft</option>
              </select>
            </div>

            <div className="form-group">
              <label>Rate per Unit (₹)</label>
              <input
                type="number"
                name="rate"
                step="any"
                min="0"
                value={form.rate}
                onChange={handleChange}
                placeholder="380"
                required
              />
            </div>

            <div className="form-group">
              <label>Status</label>
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="Ordered">Ordered</option>
                <option value="Delivered">Delivered</option>
                <option value="Used">Used</option>
              </select>
            </div>
          </div>

          <div className="preview-box">
            <div>
              <span>Estimated Line Total</span>
              <strong>{formatMoney(previewCost)}</strong>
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
              <Plus size={16} /> {editId ? 'Update Material' : 'Add Material'}
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>Material List</h3>
            <p>Showing {visibleMaterials.length} items</p>
          </div>
        </div>

        {visibleMaterials.length > 0 ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Material</th>
                  <th>Project</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Rate</th>
                  <th>Total Cost</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleMaterials.map((item) => {
                  const rowTotal = (Number(item.quantity) || 0) * (Number(item.rate) || 0);
                  return (
                    <tr key={item.id}>
                      <td><strong>{item.name}</strong></td>
                      <td>{getProjectName(item.projectId)}</td>
                      <td><span className="badge badge-gray">{item.category}</span></td>
                      <td>{item.quantity} {item.unit}</td>
                      <td>{formatMoney(item.rate)}</td>
                      <td><strong>{formatMoney(rowTotal)}</strong></td>
                      <td><span className={getBadgeClass(item.status)}>{item.status}</span></td>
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
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <Boxes size={36} />
            <h3>No Materials Found</h3>
            <p>Add materials using the form above.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Materials;

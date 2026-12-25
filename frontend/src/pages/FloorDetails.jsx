import { useEffect, useState } from 'react';
import { Layers, Plus, Pencil, Trash2, Home, Bath, Maximize2 } from 'lucide-react';
import { KEYS, loadData, saveData, sampleData, makeId } from '../utils/storage';

const emptyForm = {
  projectId: '',
  floorName: 'Ground Floor',
  rooms: '2',
  bathrooms: '1',
  kitchen: '1',
  area: '',
  status: 'Planning'
};

function FloorDetails() {
  const projects = loadData(KEYS.projects, sampleData.projects);

  const [floors, setFloors] = useState(() =>
    loadData(KEYS.floors, sampleData.floors)
  );
  const [selectedProject, setSelectedProject] = useState('All');
  const [form, setForm] = useState({
    ...emptyForm,
    projectId: projects[0]?.id || ''
  });
  const [editId, setEditId] = useState(null);

  // Save floors to localStorage whenever list changes
  useEffect(() => {
    saveData(KEYS.floors, floors);
  }, [floors]);

  // Filter floors by selected project
  const visibleFloors =
    selectedProject === 'All'
      ? floors
      : floors.filter((f) => f.projectId === selectedProject);

  // Summary numbers
  const totalRooms = visibleFloors.reduce((sum, f) => sum + (Number(f.rooms) || 0), 0);
  const totalBaths = visibleFloors.reduce((sum, f) => sum + (Number(f.bathrooms) || 0), 0);
  const totalArea = visibleFloors.reduce((sum, f) => sum + (Number(f.area) || 0), 0);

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

    if (!form.floorName.trim()) {
      alert('Please enter floor name.');
      return;
    }

    const cleanForm = { ...form, floorName: form.floorName.trim() };

    if (editId) {
      setFloors(floors.map((item) => (item.id === editId ? { ...item, ...cleanForm } : item)));
      setEditId(null);
      alert('Floor updated!');
    } else {
      setFloors([{ id: makeId('fl'), ...cleanForm }, ...floors]);
      alert('Floor added!');
    }

    setForm({ ...emptyForm, projectId: form.projectId });
  }

  function handleEdit(floor) {
    setEditId(floor.id);
    setForm({
      projectId: floor.projectId,
      floorName: floor.floorName,
      rooms: floor.rooms,
      bathrooms: floor.bathrooms,
      kitchen: floor.kitchen,
      area: floor.area,
      status: floor.status
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleDelete(id) {
    if (!window.confirm('Delete this floor detail?')) return;
    setFloors(floors.filter((item) => item.id !== id));
  }

  function getBadgeClass(status) {
    if (status === 'Completed') return 'badge badge-blue';
    if (status === 'Running') return 'badge badge-green';
    return 'badge badge-orange';
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>Floor Details</h2>
          <p>Manage floor count, rooms, bathrooms and area for every project.</p>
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

      {/* Summary Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top"><span>Total Floors</span><Layers size={20} /></div>
          <h2>{visibleFloors.length}</h2>
          <p className="muted">Planned floors</p>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>Total Rooms</span><Home size={20} /></div>
          <h2>{totalRooms}</h2>
          <p className="muted">Bedrooms & halls</p>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>Bathrooms</span><Bath size={20} /></div>
          <h2>{totalBaths}</h2>
          <p className="muted">Across floors</p>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>Floor Area</span><Maximize2 size={20} /></div>
          <h2>{totalArea.toLocaleString('en-IN')}</h2>
          <p className="muted">Total sq ft</p>
        </div>
      </div>

      {/* Add / Edit Floor Form */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>{editId ? 'Edit Floor Detail' : 'Add Floor Detail'}</h3>
            <p>Fill simple details below and save.</p>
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
              <label>Floor Name</label>
              <input
                name="floorName"
                value={form.floorName}
                onChange={handleChange}
                placeholder="e.g. Ground Floor"
                required
              />
            </div>

            <div className="form-group">
              <label>Area (sq ft)</label>
              <input
                type="number"
                name="area"
                min="1"
                value={form.area}
                onChange={handleChange}
                placeholder="1200"
                required
              />
            </div>

            <div className="form-group">
              <label>Rooms</label>
              <input
                type="number"
                name="rooms"
                min="0"
                value={form.rooms}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Bathrooms</label>
              <input
                type="number"
                name="bathrooms"
                min="0"
                value={form.bathrooms}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Kitchens</label>
              <input
                type="number"
                name="kitchen"
                min="0"
                value={form.kitchen}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Status</label>
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="Planning">Planning</option>
                <option value="Running">Running</option>
                <option value="Completed">Completed</option>
              </select>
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
              <Plus size={16} /> {editId ? 'Update Floor' : 'Add Floor'}
            </button>
          </div>
        </form>
      </div>

      {/* Floors Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>Floor List</h3>
            <p>Showing {visibleFloors.length} floor entries</p>
          </div>
        </div>

        {visibleFloors.length > 0 ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Floor Name</th>
                  <th>Rooms</th>
                  <th>Bathrooms</th>
                  <th>Kitchen</th>
                  <th>Area</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleFloors.map((floor) => (
                  <tr key={floor.id}>
                    <td><strong>{getProjectName(floor.projectId)}</strong></td>
                    <td>{floor.floorName}</td>
                    <td>{floor.rooms}</td>
                    <td>{floor.bathrooms}</td>
                    <td>{floor.kitchen}</td>
                    <td>{Number(floor.area).toLocaleString('en-IN')} sq ft</td>
                    <td>
                      <span className={getBadgeClass(floor.status)}>{floor.status}</span>
                    </td>
                    <td>
                      <div className="action-group">
                        <button type="button" className="action-btn edit" onClick={() => handleEdit(floor)}>
                          <Pencil size={15} />
                        </button>
                        <button type="button" className="action-btn delete" onClick={() => handleDelete(floor.id)}>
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
            <Layers size={36} />
            <h3>No Floor Details Found</h3>
            <p>Use the form above to add floor information.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default FloorDetails;

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Save, ArrowLeft } from 'lucide-react';
import { KEYS, loadData, saveData, sampleData, makeId } from '../utils/storage';

const initialForm = {
  projectName: '',
  ownerName: '',
  mobile: '',
  address: '',
  length: '',
  width: '',
  floors: '1',
  startDate: '',
  status: 'Planning'
};

function AddProject() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);

  // Live area calculation while typing
  const plotArea = (Number(form.length) || 0) * (Number(form.width) || 0);
  const floorCount = Number(form.floors) > 0 ? Number(form.floors) : 0;
  const totalArea = plotArea * floorCount;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: value
    });
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!form.projectName.trim() || !form.ownerName.trim() || !form.address.trim()) {
      alert('Please fill valid project name, owner name and site address.');
      return;
    }

    // Load old projects and add the new one at the top
    const oldProjects = loadData(KEYS.projects, sampleData.projects);
    const newProject = {
      id: makeId('proj'),
      ...form,
      projectName: form.projectName.trim(),
      ownerName: form.ownerName.trim(),
      address: form.address.trim()
    };

    saveData(KEYS.projects, [newProject, ...oldProjects]);

    alert('Project saved successfully!');
    navigate('/all-projects');
  }

  return (
    <div className="add-project">
      <div className="form-heading">
        <div>
          <h2>Add New Project</h2>
          <p>Enter complete construction project details.</p>
        </div>

        <button
          type="button"
          className="btn-secondary"
          onClick={() => navigate('/all-projects')}
        >
          <ArrowLeft size={16} /> Back to Projects
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Section 1: Basic Info */}
        <div className="form-section">
          <h3><Building2 size={19} /> Basic Information</h3>

          <div className="form-grid">
            <div className="form-group">
              <label>Project Name</label>
              <input
                name="projectName"
                value={form.projectName}
                onChange={handleChange}
                placeholder="e.g. Sharma Villa"
                required
              />
            </div>

            <div className="form-group">
              <label>Owner Name</label>
              <input
                name="ownerName"
                value={form.ownerName}
                onChange={handleChange}
                placeholder="Enter owner name"
                required
              />
            </div>

            <div className="form-group">
              <label>Mobile Number</label>
              <input
                name="mobile"
                type="tel"
                value={form.mobile}
                onChange={handleChange}
                placeholder="10-digit mobile number"
                required
              />
            </div>

            <div className="form-group">
              <label>Site Address</label>
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Enter site address"
                required
              />
            </div>
          </div>
        </div>

        {/* Section 2: Plot & Area */}
        <div className="form-section">
          <h3>Plot & Construction Details</h3>

          <div className="form-grid">
            <div className="form-group">
              <label>Plot Length (Feet)</label>
              <input
                type="number"
                name="length"
                value={form.length}
                onChange={handleChange}
                placeholder="40"
                min="1"
                step="any"
                required
              />
            </div>

            <div className="form-group">
              <label>Plot Width (Feet)</label>
              <input
                type="number"
                name="width"
                value={form.width}
                onChange={handleChange}
                placeholder="30"
                min="1"
                step="any"
                required
              />
            </div>

            <div className="form-group">
              <label>Total Floors</label>
              <input
                type="number"
                name="floors"
                value={form.floors}
                onChange={handleChange}
                placeholder="2"
                min="1"
                required
              />
            </div>

            <div className="form-group">
              <label>Start Date</label>
              <input
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Project Status</label>
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="Planning">Planning</option>
                <option value="Running">Running</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Live Area Preview */}
          <div className="preview-box">
            <div>
              <span>Plot Area (Single Floor)</span>
              <strong>{plotArea.toLocaleString('en-IN')} sq ft</strong>
            </div>

            <div>
              <span>Total Construction Area</span>
              <strong>{totalArea.toLocaleString('en-IN')} sq ft</strong>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="cancel-btn"
            onClick={() => setForm(initialForm)}
          >
            Reset
          </button>

          <button type="submit" className="save-btn">
            <Save size={17} /> Save Project
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddProject;

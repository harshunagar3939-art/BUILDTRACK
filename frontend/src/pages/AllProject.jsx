import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Building2,
  MapPin,
  User,
  Phone,
  CalendarDays,
  Pencil,
  Trash2,
  Eye,
  X,
  Filter,
  FolderOpen,
  ChevronDown
} from 'lucide-react';
import {
  KEYS,
  loadData,
  saveData,
  sampleData,
  formatDate,
  getProjectArea,
  getProjectProgress,
  deleteProjectWithData
} from '../utils/storage';
import './AllProject.css';

const emptyProject = {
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

function AllProjects({ globalSearch = '', setGlobalSearch }) {
  const navigate = useNavigate();

  // Load saved projects and progress from localStorage
  const [projects, setProjects] = useState(() =>
    loadData(KEYS.projects, sampleData.projects)
  );
  const progressMap = loadData(KEYS.progress, sampleData.progress);

  const [statusFilter, setStatusFilter] = useState('All');

  // View & Edit modals
  const [viewProject, setViewProject] = useState(null);
  const [editProject, setEditProject] = useState(null);
  const [editForm, setEditForm] = useState(emptyProject);

  // Save projects whenever list changes
  useEffect(() => {
    saveData(KEYS.projects, projects);
  }, [projects]);

  // Single search text shared with the Header search bar
  const activeSearch = globalSearch.toLowerCase().trim();

  // Filter projects by search text and status
  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      (project.projectName || '').toLowerCase().includes(activeSearch) ||
      (project.ownerName || '').toLowerCase().includes(activeSearch) ||
      (project.address || '').toLowerCase().includes(activeSearch) ||
      (project.mobile || '').includes(activeSearch);

    const matchesStatus =
      statusFilter === 'All' || project.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Quick stats
  const totalProjects = projects.length;
  const planningCount = projects.filter((p) => p.status === 'Planning').length;
  const runningCount = projects.filter((p) => p.status === 'Running').length;
  const completedCount = projects.filter((p) => p.status === 'Completed').length;

  // Open edit modal
  function openEdit(project) {
    setEditProject(project);
    setEditForm({ ...emptyProject, ...project });
  }

  // Handle edit input change
  function handleEditChange(e) {
    const { name, value } = e.target;
    setEditForm({ ...editForm, [name]: value });
  }

  // Save updated project
  function handleUpdateProject(e) {
    e.preventDefault();

    if (!editForm.projectName.trim() || !editForm.ownerName.trim()) {
      alert('Project name and owner name cannot be empty.');
      return;
    }

    const updatedList = projects.map((item) =>
      item.id === editProject.id
        ? {
            ...item,
            ...editForm,
            projectName: editForm.projectName.trim(),
            ownerName: editForm.ownerName.trim()
          }
        : item
    );

    setProjects(updatedList);
    setEditProject(null);
    alert('Project updated successfully!');
  }

  // Delete project and all related records (floors, materials, payments, etc.)
  function handleDeleteProject(id) {
    const ok = window.confirm(
      'Delete this project and all its linked floors, materials, payments and expenses?'
    );
    if (!ok) return;

    deleteProjectWithData(id);
    setProjects(projects.filter((p) => p.id !== id));
  }

  function getStatusClass(status) {
    if (status === 'Running') return 'status-running';
    if (status === 'Completed') return 'status-completed';
    return 'status-planning';
  }

  return (
    <div className="all-projects-page">
      {/* Page Heading */}
      <div className="projects-heading">
        <div>
          <h2>All Projects</h2>
          <p>View, manage and track all your construction projects.</p>
        </div>

        <button
          type="button"
          className="add-btn"
          onClick={() => navigate('/add-project')}
        >
          <Plus size={17} /> Add Project
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="projects-stats-grid">
        <div className="project-stat-card">
          <div className="project-stat-icon blue"><Building2 size={22} /></div>
          <div>
            <p>Total Projects</p>
            <h3>{totalProjects}</h3>
          </div>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon orange"><FolderOpen size={22} /></div>
          <div>
            <p>Planning</p>
            <h3>{planningCount}</h3>
          </div>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon green"><Building2 size={22} /></div>
          <div>
            <p>Running</p>
            <h3>{runningCount}</h3>
          </div>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon purple"><CalendarDays size={22} /></div>
          <div>
            <p>Completed</p>
            <h3>{completedCount}</h3>
          </div>
        </div>
      </div>

      {/* Project Table */}
      <div className="projects-table-container">
        <div className="projects-table-heading">
          <div>
            <h3>Project List</h3>
            <p>Showing {filteredProjects.length} of {totalProjects} projects</p>
          </div>

          <div className="projects-table-actions">
            <div className="projects-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search projects..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
              />
              {globalSearch && (
                <button type="button" onClick={() => setGlobalSearch('')}>
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="projects-filter">
              <Filter size={16} />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Planning">Planning</option>
                <option value="Running">Running</option>
                <option value="Completed">Completed</option>
              </select>
              <ChevronDown size={15} />
            </div>
          </div>
        </div>

        <div className="projects-table-wrapper">
          <table className="projects-table">
            <thead>
              <tr>
                <th>PROJECT NAME</th>
                <th>OWNER DETAILS</th>
                <th>LOCATION</th>
                <th>CONSTRUCTION</th>
                <th>START DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredProjects.length > 0 ? (
                filteredProjects.map((project) => {
                  const realNumber = projects.findIndex((p) => p.id === project.id) + 1;
                  return (
                  <tr key={project.id}>
                    <td>
                      <div className="project-name-cell">
                        <div className="project-small-icon">
                          <Building2 size={19} />
                        </div>
                        <div>
                          <h4>{project.projectName}</h4>
                          <span>Project #{String(realNumber).padStart(3, '0')}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="project-owner-cell">
                        <strong><User size={13} /> {project.ownerName}</strong>
                        <span><Phone size={12} /> {project.mobile || 'N/A'}</span>
                      </div>
                    </td>

                    <td>
                      <div className="project-location-cell">
                        <MapPin size={14} />
                        <span>{project.address || 'N/A'}</span>
                      </div>
                    </td>

                    <td>
                      <div className="project-construction-cell">
                        <strong>{project.length || 0} × {project.width || 0} ft</strong>
                        <span>
                          {project.floors || 1} Floor(s) • {getProjectArea(project).toLocaleString('en-IN')} sq ft
                        </span>
                      </div>
                    </td>

                    <td>
                      <div className="project-date-cell">
                        <CalendarDays size={13} />
                        {formatDate(project.startDate)}
                      </div>
                    </td>

                    <td>
                      <span className={`project-status ${getStatusClass(project.status)}`}>
                        {project.status}
                      </span>
                    </td>

                    <td>
                      <div className="project-action-buttons">
                        <button
                          type="button"
                          className="project-view-btn"
                          title="View Details"
                          onClick={() => setViewProject(project)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          type="button"
                          className="project-edit-btn"
                          title="Edit Project"
                          onClick={() => openEdit(project)}
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          className="project-delete-btn"
                          title="Delete Project"
                          onClick={() => handleDeleteProject(project.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7">
                    <div className="projects-empty-state">
                      <div className="empty-project-icon"><FolderOpen size={34} /></div>
                      <h3>{projects.length === 0 ? 'No Projects Found' : 'No Matching Projects'}</h3>
                      <p>
                        {projects.length === 0
                          ? 'Click "Add Project" to create your first project.'
                          : 'Try changing your search or status filter.'}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="projects-table-footer">
          <p>Total Records: <strong>{filteredProjects.length}</strong></p>
          <p>BUILDTRACK Project Management</p>
        </div>
      </div>

      {/* View Project Details Modal */}
      {viewProject && (
        <div className="modal-overlay" onClick={() => setViewProject(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>{viewProject.projectName}</h3>
                <p style={{ fontSize: 12, color: '#7c8799', marginTop: 4 }}>
                  Complete Project Summary
                </p>
              </div>
              <button
                type="button"
                className="project-modal-close"
                onClick={() => setViewProject(null)}
              >
                <X size={19} />
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-grid">
                <div className="detail-item">
                  <span>Owner Name</span>
                  <strong>{viewProject.ownerName}</strong>
                </div>
                <div className="detail-item">
                  <span>Mobile Number</span>
                  <strong>{viewProject.mobile || 'N/A'}</strong>
                </div>
                <div className="detail-item">
                  <span>Site Address</span>
                  <strong>{viewProject.address || 'N/A'}</strong>
                </div>
                <div className="detail-item">
                  <span>Start Date</span>
                  <strong>{formatDate(viewProject.startDate)}</strong>
                </div>
                <div className="detail-item">
                  <span>Plot Size</span>
                  <strong>{viewProject.length} × {viewProject.width} ft</strong>
                </div>
                <div className="detail-item">
                  <span>Total Construction Area</span>
                  <strong>{getProjectArea(viewProject).toLocaleString('en-IN')} sq ft ({viewProject.floors} floors)</strong>
                </div>
                <div className="detail-item">
                  <span>Status</span>
                  <strong>{viewProject.status}</strong>
                </div>
                <div className="detail-item">
                  <span>Work Progress</span>
                  <strong>{getProjectProgress(progressMap, viewProject.id)}% Complete</strong>
                  <div className="progress-bar-track" style={{ height: 7, marginTop: 6 }}>
                    <div
                      className={`progress-bar-fill ${getProjectProgress(progressMap, viewProject.id) === 100 ? 'done' : ''}`}
                      style={{ width: `${getProjectProgress(progressMap, viewProject.id)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  const chosen = viewProject;
                  setViewProject(null);
                  openEdit(chosen);
                }}
              >
                Edit Project
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setViewProject(null);
                  navigate('/payments');
                }}
              >
                Payments
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setViewProject(null);
                  navigate('/progress');
                }}
              >
                Update Progress
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Project Modal */}
      {editProject && (
        <div className="project-modal-overlay" onClick={() => setEditProject(null)}>
          <div className="project-edit-modal" onClick={(e) => e.stopPropagation()}>
            <div className="project-modal-header">
              <div>
                <h3>Edit Project</h3>
                <p>Update your construction project details.</p>
              </div>
              <button
                type="button"
                onClick={() => setEditProject(null)}
                className="project-modal-close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdateProject}>
              <div className="project-modal-body">
                <div className="project-modal-field">
                  <label>Project Name</label>
                  <input
                    name="projectName"
                    value={editForm.projectName}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="project-modal-field">
                  <label>Owner Name</label>
                  <input
                    name="ownerName"
                    value={editForm.ownerName}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="project-modal-grid">
                  <div className="project-modal-field">
                    <label>Mobile Number</label>
                    <input
                      name="mobile"
                      type="tel"
                      value={editForm.mobile}
                      onChange={handleEditChange}
                    />
                  </div>
                  <div className="project-modal-field">
                    <label>Site Address</label>
                    <input
                      name="address"
                      value={editForm.address}
                      onChange={handleEditChange}
                    />
                  </div>
                  <div className="project-modal-field">
                    <label>Length (Feet)</label>
                    <input
                      type="number"
                      name="length"
                      min="1"
                      step="any"
                      value={editForm.length}
                      onChange={handleEditChange}
                    />
                  </div>
                  <div className="project-modal-field">
                    <label>Width (Feet)</label>
                    <input
                      type="number"
                      name="width"
                      min="1"
                      step="any"
                      value={editForm.width}
                      onChange={handleEditChange}
                    />
                  </div>
                  <div className="project-modal-field">
                    <label>Total Floors</label>
                    <input
                      type="number"
                      name="floors"
                      min="1"
                      value={editForm.floors}
                      onChange={handleEditChange}
                    />
                  </div>
                  <div className="project-modal-field">
                    <label>Start Date</label>
                    <input
                      type="date"
                      name="startDate"
                      value={editForm.startDate}
                      onChange={handleEditChange}
                    />
                  </div>
                </div>

                <div className="project-modal-field">
                  <label>Project Status</label>
                  <select
                    name="status"
                    value={editForm.status}
                    onChange={handleEditChange}
                  >
                    <option value="Planning">Planning</option>
                    <option value="Running">Running</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="project-modal-footer">
                <button
                  type="button"
                  className="project-modal-cancel"
                  onClick={() => setEditProject(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="project-modal-save">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AllProjects;

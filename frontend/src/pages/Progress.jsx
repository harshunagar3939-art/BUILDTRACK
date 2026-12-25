import { useEffect, useState } from 'react';
import { CheckSquare, Building2, MessageCircle } from 'lucide-react';
import {
  KEYS,
  PROGRESS_STAGES,
  loadData,
  saveData,
  sampleData,
  getProjectProgress
} from '../utils/storage';

function Progress() {
  const projects = loadData(KEYS.projects, sampleData.projects);

  const [progressMap, setProgressMap] = useState(() =>
    loadData(KEYS.progress, sampleData.progress)
  );
  const [selectedProjectId, setSelectedProjectId] = useState(
    projects[0]?.id || ''
  );

  useEffect(() => {
    saveData(KEYS.progress, progressMap);
  }, [progressMap]);

  const activeProject = projects.find((p) => p.id === selectedProjectId);
  const completedStages = progressMap[selectedProjectId] || [];
  const percent = getProjectProgress(progressMap, selectedProjectId);

  // Toggle a single stage checkbox on/off
  function toggleStage(stageName) {
    if (!selectedProjectId) return;

    const current = progressMap[selectedProjectId] || [];
    const exists = current.includes(stageName);

    const updated = exists
      ? current.filter((item) => item !== stageName)
      : [...current, stageName];

    setProgressMap({
      ...progressMap,
      [selectedProjectId]: updated
    });
  }

  function markAllComplete() {
    if (!selectedProjectId) return;
    setProgressMap({
      ...progressMap,
      [selectedProjectId]: [...PROGRESS_STAGES]
    });
  }

  function clearStages() {
    if (!selectedProjectId) return;
    if (!window.confirm('Reset all stages for this project?')) return;
    setProgressMap({
      ...progressMap,
      [selectedProjectId]: []
    });
  }

  // Send progress update to client on WhatsApp
  function shareProgressOnWhatsApp() {
    if (!activeProject) return;

    const mobile = (activeProject.mobile || '').replace(/\D/g, '');
    const phone = mobile.length === 10 ? `91${mobile}` : mobile;

    const message = [
      `Hello ${activeProject.ownerName},`,
      `Site Progress Update for ${activeProject.projectName}:`,
      `Overall Progress: ${percent}% Complete`,
      `Completed Stages (${completedStages.length}/${PROGRESS_STAGES.length}):`,
      completedStages.length > 0 ? completedStages.join(', ') : 'Work starting soon',
      '- BUILDTRACK'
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
          <h2>Work Progress</h2>
          <p>Tick completed construction stages to track site progress easily.</p>
        </div>

        {activeProject && (
          <button
            type="button"
            className="btn-whatsapp"
            style={{ padding: '10px 14px', fontSize: 13 }}
            onClick={shareProgressOnWhatsApp}
          >
            <MessageCircle size={16} /> Share Update on WhatsApp
          </button>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <Building2 size={38} />
            <h3>No Projects Available</h3>
            <p>Add a project first to track its stage-wise progress.</p>
          </div>
        </div>
      ) : (
        <>
          {/* All Projects Progress Summary Cards */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3>Select a Project</h3>
                <p>Click any project card to update its checklist</p>
              </div>
            </div>

            <div className="progress-project-grid">
              {projects.map((project) => {
                const projectPercent = getProjectProgress(progressMap, project.id);
                const doneCount = (progressMap[project.id] || []).length;
                const isActive = project.id === selectedProjectId;

                return (
                  <div
                    key={project.id}
                    className={`progress-project-card ${isActive ? 'active' : ''}`}
                    onClick={() => setSelectedProjectId(project.id)}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: 6
                      }}
                    >
                      <strong style={{ fontSize: 14 }}>{project.projectName}</strong>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#2563eb' }}>
                        {projectPercent}%
                      </span>
                    </div>

                    <p style={{ fontSize: 12, color: '#7c8799', marginBottom: 10 }}>
                      {project.ownerName} | {doneCount} of {PROGRESS_STAGES.length} stages
                    </p>

                    <div className="progress-bar-track">
                      <div
                        className={`progress-bar-fill ${projectPercent === 100 ? 'done' : ''}`}
                        style={{ width: `${projectPercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Project Stage Checklist */}
          {activeProject && (
            <div className="card">
              <div className="card-header">
                <div>
                  <h3>
                    <CheckSquare
                      size={17}
                      style={{ marginRight: 6, verticalAlign: 'middle', color: '#2563eb' }}
                    />
                    {activeProject.projectName} — Stage Checklist
                  </h3>
                  <p>
                    {completedStages.length} of {PROGRESS_STAGES.length} stages completed ({percent}%)
                  </p>
                </div>

                <div className="toolbar">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={markAllComplete}
                  >
                    Mark All Done
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={clearStages}
                  >
                    Reset
                  </button>
                </div>
              </div>

              {/* Main Progress Bar */}
              <div className="progress-bar-track" style={{ height: 14, marginBottom: 8 }}>
                <div
                  className={`progress-bar-fill ${percent === 100 ? 'done' : ''}`}
                  style={{ width: `${percent}%` }}
                />
              </div>

              <div className="stage-list">
                {PROGRESS_STAGES.map((stage, index) => {
                  const isDone = completedStages.includes(stage);
                  return (
                    <label
                      key={stage}
                      className={`stage-item ${isDone ? 'completed' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => toggleStage(stage)}
                      />
                      <span>
                        {index + 1}. {stage}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Progress;

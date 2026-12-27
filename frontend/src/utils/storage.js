// Simple helper file to save and load BUILDTRACK data in browser localStorage

// All storage keys in one place
export const KEYS = {
  projects: 'buildtrack_projects',
  floors: 'buildtrack_floors',
  measurements: 'buildtrack_measurements',
  materials: 'buildtrack_materials',
  quotations: 'buildtrack_quotations',
  expenses: 'buildtrack_expenses',
  payments: 'buildtrack_payments',
  progress: 'buildtrack_progress',
  settings: 'buildtrack_settings'
};

// Standard construction stages for Project Progress Tracker
export const PROGRESS_STAGES = [
  'Excavation',
  'Foundation',
  'Pillars & Beams',
  'Slab Casting',
  'Brickwork',
  'Plaster',
  'Flooring & Tiles',
  'Electrical & Plumbing',
  'Painting & Finishing',
  'Handover'
];

// Default company settings
export const defaultSettings = {
  companyName: 'BUILDTRACK Constructions',
  ownerName: 'Rajesh Sharma',
  phone: '9876543210',
  email: 'contact@buildtrack.in',
  address: '42 Civil Lines, Jaipur, Rajasthan',
  defaultRate: 1800,
  defaultGst: 18
};

// Sample data shown only on the very first visit
export const sampleData = {
  projects: [
    {
      id: 'proj-1',
      projectName: 'Sharma Villa',
      ownerName: 'Amit Sharma',
      mobile: '9829012345',
      address: 'Vaishali Nagar, Jaipur',
      length: '40',
      width: '30',
      floors: '2',
      startDate: '2026-10-05',
      status: 'Running'
    },
    {
      id: 'proj-2',
      projectName: 'Green Heights Duplex',
      ownerName: 'Neha Verma',
      mobile: '9811122233',
      address: 'Malviya Nagar, Jaipur',
      length: '50',
      width: '35',
      floors: '3',
      startDate: '2026-11-12',
      status: 'Planning'
    },
    {
      id: 'proj-3',
      projectName: 'Patel Commercial Shop',
      ownerName: 'Suresh Patel',
      mobile: '9785566778',
      address: 'Mansarovar, Jaipur',
      length: '30',
      width: '20',
      floors: '1',
      startDate: '2026-06-01',
      status: 'Completed'
    }
  ],

  floors: [
    {
      id: 'fl-1',
      projectId: 'proj-1',
      floorName: 'Ground Floor',
      rooms: '3',
      bathrooms: '2',
      kitchen: '1',
      area: '1200',
      status: 'Completed'
    },
    {
      id: 'fl-2',
      projectId: 'proj-1',
      floorName: 'First Floor',
      rooms: '3',
      bathrooms: '2',
      kitchen: '0',
      area: '1200',
      status: 'Running'
    },
    {
      id: 'fl-3',
      projectId: 'proj-2',
      floorName: 'Ground Floor',
      rooms: '2',
      bathrooms: '2',
      kitchen: '1',
      area: '1750',
      status: 'Planning'
    }
  ],

  measurements: [
    {
      id: 'ms-1',
      projectId: 'proj-1',
      label: 'Living Room Floor',
      category: 'Flooring',
      length: '20',
      width: '15',
      height: '1',
      unit: 'sq ft'
    },
    {
      id: 'ms-2',
      projectId: 'proj-1',
      label: 'Master Bedroom',
      category: 'Room',
      length: '14',
      width: '12',
      height: '1',
      unit: 'sq ft'
    },
    {
      id: 'ms-3',
      projectId: 'proj-1',
      label: 'Front Compound Wall',
      category: 'Wall',
      length: '40',
      width: '1',
      height: '6',
      unit: 'sq ft'
    }
  ],

  materials: [
    {
      id: 'mat-1',
      projectId: 'proj-1',
      name: 'OPC Cement (50kg Bag)',
      category: 'Cement',
      quantity: '350',
      unit: 'Bags',
      rate: '380',
      status: 'Delivered'
    },
    {
      id: 'mat-2',
      projectId: 'proj-1',
      name: 'TMT Steel Bars (12mm)',
      category: 'Steel',
      quantity: '2500',
      unit: 'Kg',
      rate: '68',
      status: 'Delivered'
    },
    {
      id: 'mat-3',
      projectId: 'proj-1',
      name: 'Red Clay Bricks',
      category: 'Bricks',
      quantity: '15000',
      unit: 'Nos',
      rate: '8',
      status: 'Used'
    },
    {
      id: 'mat-4',
      projectId: 'proj-2',
      name: 'River Sand',
      category: 'Sand',
      quantity: '600',
      unit: 'CFT',
      rate: '55',
      status: 'Ordered'
    }
  ],

  quotations: [
    {
      id: 'qt-1',
      quoteNumber: 'QT-1001',
      projectId: 'proj-1',
      clientName: 'Amit Sharma',
      date: '2026-10-01',
      gstPercent: '18',
      status: 'Approved',
      notes: 'Standard quality materials included. Payment in 4 stages.',
      items: [
        { description: 'Foundation & Excavation', qty: 1200, unit: 'sq ft', rate: 250 },
        { description: 'RCC Structure & Brickwork', qty: 2400, unit: 'sq ft', rate: 850 },
        { description: 'Plaster, Flooring & Paint', qty: 2400, unit: 'sq ft', rate: 450 },
        { description: 'Electrical & Plumbing Work', qty: 2400, unit: 'sq ft', rate: 250 }
      ]
    },
    {
      id: 'qt-2',
      quoteNumber: 'QT-1002',
      projectId: 'proj-2',
      clientName: 'Neha Verma',
      date: '2026-11-10',
      gstPercent: '18',
      status: 'Sent',
      notes: 'Valid for 30 days from date of issue.',
      items: [
        { description: 'Complete Turnkey Construction (Standard)', qty: 5250, unit: 'sq ft', rate: 1800 }
      ]
    }
  ],

  expenses: [
    {
      id: 'exp-1',
      projectId: 'proj-1',
      title: 'Cement & Steel Purchase',
      category: 'Material',
      amount: '303000',
      date: '2026-10-12',
      paymentMode: 'Bank Transfer',
      notes: 'First batch delivery'
    },
    {
      id: 'exp-2',
      projectId: 'proj-1',
      title: 'Mason & Helper Wages',
      category: 'Labour',
      amount: '85000',
      date: '2026-10-25',
      paymentMode: 'UPI',
      notes: 'October fortnightly payment'
    },
    {
      id: 'exp-3',
      projectId: 'proj-1',
      title: 'JCB & Tractor Transport',
      category: 'Transport',
      amount: '24000',
      date: '2026-11-02',
      paymentMode: 'Cash',
      notes: 'Excavation and debris removal'
    },
    {
      id: 'exp-4',
      projectId: 'proj-3',
      title: 'Final Painting & Fixtures',
      category: 'Material',
      amount: '58000',
      date: '2026-08-18',
      paymentMode: 'UPI',
      notes: 'Shop handover complete'
    }
  ],

  // Client installment payments received
  payments: [
    {
      id: 'pay-1',
      projectId: 'proj-1',
      clientName: 'Amit Sharma',
      stage: 'Booking Advance',
      amount: '500000',
      date: '2026-10-05',
      paymentMode: 'Bank Transfer',
      notes: 'First installment received'
    },
    {
      id: 'pay-2',
      projectId: 'proj-1',
      clientName: 'Amit Sharma',
      stage: 'Foundation',
      amount: '750000',
      date: '2026-11-01',
      paymentMode: 'Cheque',
      notes: 'Foundation stage payment'
    },
    {
      id: 'pay-3',
      projectId: 'proj-3',
      clientName: 'Suresh Patel',
      stage: 'Handover',
      amount: '320000',
      date: '2026-08-20',
      paymentMode: 'UPI',
      notes: 'Final settlement done'
    }
  ],

  // Completed stages for each project
  progress: {
    'proj-1': ['Excavation', 'Foundation', 'Pillars & Beams', 'Slab Casting'],
    'proj-2': ['Excavation'],
    'proj-3': [
      'Excavation',
      'Foundation',
      'Pillars & Beams',
      'Slab Casting',
      'Brickwork',
      'Plaster',
      'Flooring & Tiles',
      'Electrical & Plumbing',
      'Painting & Finishing',
      'Handover'
    ]
  },

  settings: defaultSettings
};

// Load data from localStorage safely (checks if saved type matches fallback)
export function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);

    if (saved === null) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }

    const parsed = JSON.parse(saved);

    // Prevent crashes if saved data is corrupted or wrong type
    if (Array.isArray(fallback) && !Array.isArray(parsed)) {
      return fallback;
    }
    if (
      fallback &&
      typeof fallback === 'object' &&
      !Array.isArray(fallback) &&
      (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
    ) {
      return fallback;
    }

    return parsed;
  } catch (error) {
    console.error('Error loading data:', error);
    return fallback;
  }
}

// Convert storage key (e.g. "buildtrack_projects") to backend API key ("projects")
const KEY_TO_API = {
  [KEYS.projects]: 'projects',
  [KEYS.floors]: 'floors',
  [KEYS.measurements]: 'measurements',
  [KEYS.materials]: 'materials',
  [KEYS.quotations]: 'quotations',
  [KEYS.expenses]: 'expenses',
  [KEYS.payments]: 'payments',
  [KEYS.progress]: 'progress',
  [KEYS.settings]: 'settings'
};

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
let backendSynced = false;

// Save data to localStorage AND sync to MongoDB backend (only after initial sync finishes)
export function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Error saving data:', error);
  }

  const apiKey = KEY_TO_API[key];
  if (!apiKey || !backendSynced) return;

  fetch(`${API_BASE}/api/data/${apiKey}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value })
  })
    .then((res) => {
      if (!res.ok) {
        console.error(`Failed to sync ${apiKey} to backend:`, res.status);
      }
    })
    .catch((error) => {
      console.error(`Backend sync error for ${apiKey}:`, error.message);
    });
}

// Sync all data between browser localStorage and MongoDB backend on app start
// Returns: 'connected' | 'db-offline' | 'server-offline'
export async function syncWithBackend() {
  try {
    const healthRes = await fetch(`${API_BASE}/api/health`);
    if (!healthRes.ok) return 'server-offline';

    const health = await healthRes.json();
    if (health.database !== 'connected') {
      return 'db-offline';
    }

    const syncRes = await fetch(`${API_BASE}/api/sync`);
    if (!syncRes.ok) return 'db-offline';

    const result = await syncRes.json();
    const remoteData = result.data || {};

    // For each section: pull from MongoDB if present, otherwise seed MongoDB once
    const entries = Object.entries(KEY_TO_API);
    for (const [storageKey, apiKey] of entries) {
      if (Object.prototype.hasOwnProperty.call(remoteData, apiKey)) {
        localStorage.setItem(storageKey, JSON.stringify(remoteData[apiKey]));
      } else {
        const localValue = loadData(storageKey, sampleData[apiKey]);
        await fetch(`${API_BASE}/api/data/${apiKey}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ value: localValue })
        });
      }
    }

    backendSynced = true;
    return 'connected';
  } catch {
    return 'server-offline';
  }
}

// Restore sample data for all sections
export function resetSampleData() {
  saveData(KEYS.projects, sampleData.projects);
  saveData(KEYS.floors, sampleData.floors);
  saveData(KEYS.measurements, sampleData.measurements);
  saveData(KEYS.materials, sampleData.materials);
  saveData(KEYS.quotations, sampleData.quotations);
  saveData(KEYS.expenses, sampleData.expenses);
  saveData(KEYS.payments, sampleData.payments);
  saveData(KEYS.progress, sampleData.progress);
  saveData(KEYS.settings, sampleData.settings);
}

// Clear all saved data (keep empty arrays/objects)
export function clearAllData() {
  saveData(KEYS.projects, []);
  saveData(KEYS.floors, []);
  saveData(KEYS.measurements, []);
  saveData(KEYS.materials, []);
  saveData(KEYS.quotations, []);
  saveData(KEYS.expenses, []);
  saveData(KEYS.payments, []);
  saveData(KEYS.progress, {});
}

// Delete a project and clean up all linked records in localStorage
export function deleteProjectWithData(projectId) {
  const removeByProject = (key, fallback) => {
    const list = loadData(key, fallback);
    saveData(
      key,
      list.filter((item) => item.projectId !== projectId)
    );
  };

  const projects = loadData(KEYS.projects, sampleData.projects);
  saveData(
    KEYS.projects,
    projects.filter((p) => p.id !== projectId)
  );

  removeByProject(KEYS.floors, sampleData.floors);
  removeByProject(KEYS.measurements, sampleData.measurements);
  removeByProject(KEYS.materials, sampleData.materials);
  removeByProject(KEYS.quotations, sampleData.quotations);
  removeByProject(KEYS.expenses, sampleData.expenses);
  removeByProject(KEYS.payments, sampleData.payments);

  const progressMap = loadData(KEYS.progress, sampleData.progress);
  if (progressMap[projectId]) {
    const updatedProgress = { ...progressMap };
    delete updatedProgress[projectId];
    saveData(KEYS.progress, updatedProgress);
  }
}

// Get next unique quotation number (e.g. QT-1003)
export function getNextQuoteNumber(quotations) {
  let maxNum = 1000;

  quotations.forEach((quote) => {
    const num = Number(String(quote.quoteNumber || '').replace('QT-', ''));
    if (!Number.isNaN(num) && num > maxNum) {
      maxNum = num;
    }
  });

  return `QT-${maxNum + 1}`;
}

// Calculate single project completion percentage from saved stages
export function getProjectProgress(progressMap, projectId) {
  const completed = progressMap?.[projectId] || [];
  if (PROGRESS_STAGES.length === 0) return 0;
  return Math.round((completed.length / PROGRESS_STAGES.length) * 100);
}

// Create a simple unique ID
export function makeId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

// Format number as Indian Rupees
export function formatMoney(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(num);
}

// Format date as "12 Oct 2026"
export function formatDate(dateString) {
  if (!dateString) return 'Not available';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

// Calculate single project total construction area (length x width x floors)
export function getProjectArea(project) {
  const length = Number(project.length) || 0;
  const width = Number(project.width) || 0;
  const floors = Number(project.floors) || 0;
  return length * width * (floors > 0 ? floors : 1);
}

// LocalStorage keys
export const KEYS = {
  PARTIES: 'nrj_parties',
  JOBS: 'nrj_jobs',
  KARIGAR: 'nrj_karigar',
  ASSIGNMENTS: 'nrj_assignments',
  OUTSOURCING: 'nrj_outsourcing',
  DELIVERIES: 'nrj_deliveries',
  INVOICES: 'nrj_invoices',
  COUNTERS: 'nrj_counters',
  SETTINGS: 'nrj_settings',
};

export function getStore(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export function setStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) { console.error('Storage error', e); }
}

export function getObject(key, defaultVal = {}) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : defaultVal;
  } catch { return defaultVal; }
}

export function setObject(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) { console.error('Storage error', e); }
}

// Auto-increment counters
export function getCounter(name) {
  const counters = getObject(KEYS.COUNTERS, {});
  return counters[name] || 0;
}

export function incrementCounter(name) {
  const counters = getObject(KEYS.COUNTERS, {});
  counters[name] = (counters[name] || 0) + 1;
  setObject(KEYS.COUNTERS, counters);
  return counters[name];
}

const year = new Date().getFullYear();

export function generatePartyCode() {
  const n = incrementCounter('party');
  return `NRJ-P-${String(n).padStart(3, '0')}`;
}

export function generateJobCode() {
  const n = incrementCounter('job');
  return `NRJ-JOB-${year}-${String(n).padStart(3, '0')}`;
}

export function generateKarigarCode() {
  const n = incrementCounter('karigar');
  return `NRJ-K-${String(n).padStart(3, '0')}`;
}

export function generateChallanCode() {
  const n = incrementCounter('challan');
  return `NRJ-OC-${String(n).padStart(3, '0')}`;
}

export function generateInvoiceCode() {
  const n = incrementCounter('invoice');
  return `NRJ-INV-${year}-${String(n).padStart(3, '0')}`;
}

// Settings
export const DEFAULT_SETTINGS = {
  companyName: 'New Rajasthan Jewellers',
  tagline: 'Master Gold Craftsmen',
  address: 'Main Market, Jaipur, Rajasthan',
  phone: '+91 98765 43210',
  gstin: '08ABCDE1234F1Z5',
  pan: 'ABCDE1234F',
  lossThresholds: {
    Casting: 3,
    Filing: 1,
    Soldering: 1,
    Polishing: 0.8,
    Setting: 1.5,
    Finishing: 0.5,
  },
  defaultMakingRate: 800,
};

export function getSettings() {
  return getObject(KEYS.SETTINGS, DEFAULT_SETTINGS);
}

export function saveSettings(s) {
  setObject(KEYS.SETTINGS, s);
}

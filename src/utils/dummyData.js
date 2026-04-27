import { KEYS, setStore, setObject, incrementCounter } from './storage';

export function setupDummyData() {
  // Check if data already exists
  const existingParties = localStorage.getItem(KEYS.PARTIES);
  if (existingParties && JSON.parse(existingParties).length > 0) return;

  console.log('Setting up dummy data...');

  const year = new Date().getFullYear();

  // 1. Parties
  const parties = [
    {
      id: 'p1',
      partyCode: 'NRJ-P-001',
      name: 'Aman Jewellers',
      type: 'Wholesale',
      contactPerson: 'Aman Sharma',
      phone: '9876543210',
      city: 'Jaipur',
      state: 'Rajasthan',
      address: 'Shop 12, Johri Bazar',
      createdAt: new Date().toISOString()
    },
    {
      id: 'p2',
      partyCode: 'NRJ-P-002',
      name: 'Rajasthan Emporium',
      type: 'Retailer',
      contactPerson: 'Rajesh Gupta',
      phone: '9988776655',
      city: 'Jodhpur',
      state: 'Rajasthan',
      address: 'Clock Tower Market',
      createdAt: new Date().toISOString()
    }
  ];

  // 2. Karigars
  const karigars = [
    {
      id: 'k1',
      karigarCode: 'NRJ-K-001',
      name: 'Mohan Lal',
      type: 'In-House',
      phone: '9111222333',
      specializations: ['Casting', 'Filing'],
      status: 'Active',
      createdAt: new Date().toISOString()
    },
    {
      id: 'k2',
      karigarCode: 'NRJ-K-002',
      name: 'Suresh Kumar',
      type: 'Freelance',
      phone: '9444555666',
      specializations: ['Polishing', 'Finishing'],
      status: 'Active',
      createdAt: new Date().toISOString()
    }
  ];

  // 3. Jobs
  const jobs = [
    {
      id: 'j1',
      jobCode: `NRJ-JOB-${year}-001`,
      dateReceived: new Date(Date.now() - 5 * 86400000).toISOString().slice(0, 10),
      expectedDelivery: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
      priority: 'Normal',
      partyId: 'p1',
      partyName: 'Aman Jewellers',
      partyPhone: '9876543210',
      partyType: 'Wholesale',
      goldType: '22K',
      purity: 91.6,
      goldForm: 'Purana Zewar',
      grossWeight: '12.500',
      deductions: '0.100',
      netGoldWeight: '12.400',
      itemCategory: 'Ring',
      itemName: 'Diamond Studded Ring',
      quantity: '1',
      finishing: 'Rhodium',
      status: 'In Process',
      createdAt: new Date().toISOString()
    },
    {
      id: 'j2',
      jobCode: `NRJ-JOB-${year}-002`,
      dateReceived: new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10),
      expectedDelivery: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
      priority: 'Urgent',
      partyId: 'p2',
      partyName: 'Rajasthan Emporium',
      partyPhone: '9988776655',
      partyType: 'Retailer',
      goldType: '18K',
      purity: 75.0,
      goldForm: 'Bar',
      grossWeight: '25.000',
      deductions: '0.000',
      netGoldWeight: '25.000',
      itemCategory: 'Necklace',
      itemName: 'Simple Gold Chain',
      quantity: '1',
      finishing: 'Plain Polish',
      status: 'Received - Pending Assignment',
      createdAt: new Date().toISOString()
    }
  ];

  // 4. Assignments
  const assignments = [
    {
      id: 'a1',
      jobId: 'j1',
      karigarId: 'k1',
      stageName: 'Casting',
      assignmentDate: new Date(Date.now() - 4 * 86400000).toISOString().slice(0, 10),
      goldIssued: '12.400',
      goldForm: 'Bar',
      completionStatus: 'Completed',
      goldReturned: '12.100',
      scrapReturned: '0.200',
      completionDate: new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10),
      quality: 'Passed'
    },
    {
      id: 'a2',
      jobId: 'j1',
      karigarId: 'k2',
      stageName: 'Polishing',
      assignmentDate: new Date(Date.now() - 1 * 86400000).toISOString().slice(0, 10),
      goldIssued: '12.100',
      goldForm: 'Mixed',
      completionStatus: 'Pending'
    }
  ];

  // Store data
  setStore(KEYS.PARTIES, parties);
  setStore(KEYS.KARIGAR, karigars);
  setStore(KEYS.JOBS, jobs);
  setStore(KEYS.ASSIGNMENTS, assignments);
  setStore(KEYS.OUTSOURCING, []);
  setStore(KEYS.DELIVERIES, []);
  setStore(KEYS.INVOICES, []);

  // Update counters
  setObject(KEYS.COUNTERS, {
    party: 2,
    karigar: 2,
    job: 2,
    challan: 0,
    invoice: 0
  });

  console.log('Dummy data populated successfully!');
}

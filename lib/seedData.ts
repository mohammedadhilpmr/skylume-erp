// Run this once to seed Firestore with initial data from the Excel file
// Usage: node scripts/seed.mjs (after setting up firebase admin or use client SDK in browser)

export const SEED_PROJECTS = [
  { projectId: 'PRJ-001', projectName: 'Pala-Hostel Permit and Plan', clientName: 'Mr.Shaheer (Contractor)', location: 'Kottayam-Pala', startDate: '2026-04-12', expectedEndDate: '2026-04-30', status: 'Completed', contractValue: 42000 },
  { projectId: 'PRJ-002', projectName: 'Jithesh Apartment-Diseno 3D', clientName: 'Diseno Structurals', location: 'Calicut-Nadakkavu', startDate: '2026-04-14', expectedEndDate: '2026-04-30', status: 'Discussion', contractValue: 12000 },
  { projectId: 'PRJ-003', projectName: 'Anil Residence-Diseno 3D and Permit', clientName: 'Diseno Structurals', location: 'Calicut-Nadakkavu', startDate: '2026-04-14', expectedEndDate: '2026-04-30', status: 'Discussion', contractValue: 25500 },
  { projectId: 'PRJ-004', projectName: 'Perinthalmanna Auditorium-Diseno Permit', clientName: 'Diseno Structurals', location: 'Calicut-Nadakkavu', startDate: '2026-04-14', expectedEndDate: '2026-04-30', status: 'Discussion', contractValue: 50000 },
  { projectId: 'PRJ-005', projectName: 'Appartment Permit', clientName: 'Mr.Shaheer (Contractor)', location: 'Trissur', startDate: '2026-04-16', expectedEndDate: '2026-05-25', status: 'Discussion', contractValue: 18000 },
];

export const SEED_INCOME = [
  { date: '2026-04-13', projectId: 'PRJ-001', clientName: 'Mr. Shaheer', amountReceived: 5000, paymentMode: 'UPI', month: 'Apr-2026' },
  { date: '2026-04-25', projectId: 'PRJ-001', clientName: 'Mr. Shaheer', amountReceived: 20000, paymentMode: 'UPI', month: 'Apr-2026' },
  { date: '2026-05-05', projectId: 'PRJ-001', clientName: 'Mr. Shaheer', amountReceived: 17000, paymentMode: 'UPI', month: 'May-2026' },
];

export const SEED_EXPENSES = [
  { date: '2026-04-12', projectId: 'PRJ-001', category: 'Transport', description: 'Site Visit to Pala', amount: 1908, paidBy: 'Adhil', month: 'Apr-2026' },
  { date: '2026-04-25', projectId: 'PRJ-001', category: 'Labour', description: 'Irfana Drawing Advance', amount: 5000, paidBy: 'Adhil', month: 'Apr-2026' },
  { date: '2026-04-25', projectId: 'PRJ-001', category: 'Labour', description: 'Ksmart Application Fee', amount: 2000, paidBy: 'Adhil', month: 'Apr-2026' },
  { date: '2026-04-26', projectId: 'PRJ-001', category: 'Labour', description: 'Irfana Settled', amount: 4000, paidBy: 'Adhil', month: 'Apr-2026' },
];

export const SEED_COMPANY_EXPENSES = [
  { date: '2026-03-25', category: 'Misc', description: 'Domain Purchase', amount: 706.8, month: 'Mar-2026' },
  { date: '2026-04-01', category: 'Misc', description: 'Recharge-8606773626', amount: 180, month: 'Apr-2026' },
  { date: '2026-04-02', category: 'Marketing', description: 'Meta Ads', amount: 1377, month: 'Apr-2026' },
  { date: '2026-05-02', category: 'Marketing', description: 'Meta Ads', amount: 771.15, month: 'May-2026' },
  { date: '2026-05-02', category: 'Misc', description: 'Recharge-8606773626', amount: 180.9, month: 'May-2026' },
  { date: '2026-05-06', category: 'Marketing', description: 'Meta Ads', amount: 1400, month: 'May-2026' },
  { date: '2026-05-07', category: 'Marketing', description: 'Meta Ads', amount: 1000, month: 'May-2026' },
];

export const SEED_PARTNERS = [
  { name: 'Adhil', role: 'Managing Partner', sharePercent: 0.25, active: true, contactEmail: '' },
  { name: 'Shibil', role: 'Operations Head', sharePercent: 0.25, active: true, contactEmail: '' },
  { name: 'Kasim', role: 'Site Manager', sharePercent: 0.25, active: true, contactEmail: '' },
  { name: 'Dhanish', role: 'Finance Partner', sharePercent: 0.25, active: true, contactEmail: '' },
];

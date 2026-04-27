import React, { useState } from 'react';
import { UserPlus, Edit2, Trash2, Hammer, Users } from 'lucide-react';
import { getStore, setStore, KEYS, generateKarigarCode } from '../utils/storage';
import { Card, CardHeader, GoldButton, GoldInput, GoldSelect, GoldTextarea, StatusBadge, Table, EmptyState } from '../components/UI';
import { useToast } from '../components/Toast';
import ConfirmModal from '../components/ConfirmModal';

const SPECIALIZATIONS = ['Casting', 'Filing', 'Soldering', 'Stone Setting', 'Diamond Setting', 'Polishing', 'Filigree', 'Meenakari', 'Engraving', 'Finishing'];
const TYPES = ['In-House', 'Freelance', 'Workshop (External)'];

const EMPTY = {
  karigarCode: '', name: '', phone: '', address: '', type: 'In-House',
  specializations: [], dailyWage: '', perJobRate: '', bankName: '',
  accountNo: '', ifsc: '', status: 'Active', notes: '',
};

export default function KarigarManagement({ pushSubHistory, clearSubHistory }) {
  const { addToast } = useToast();
  const [karigar, setKarigar] = useState(() => getStore(KEYS.KARIGAR));
  const [view, setView] = useState('list');
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');

  const persist = d => { setKarigar(d); setStore(KEYS.KARIGAR, d); };

  const openNew = () => {
    setForm({ ...EMPTY, karigarCode: generateKarigarCode() });
    setEditId(null); setErrors({}); setView('form');
    pushSubHistory('Karigar', () => setView('list'));
  };

  const openEdit = k => { 
    setForm({ ...k }); setEditId(k.id); setErrors({}); setView('form'); 
    pushSubHistory('Karigar', () => setView('list'));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.phone.trim()) e.phone = 'Phone is required';
    setErrors(e); return Object.keys(e).length === 0;
  };

  const save = () => {
    if (!validate()) return;
    if (editId) {
      persist(karigar.map(k => k.id === editId ? { ...form, id: editId } : k));
      addToast('Karigar updated', 'success');
    } else {
      persist([...karigar, { ...form, id: Date.now().toString(), createdAt: new Date().toISOString() }]);
      addToast('Karigar added', 'success');
    }
    setView('list');
    clearSubHistory();
  };

  const handleDelete = () => { persist(karigar.filter(k => k.id !== deleteId)); setDeleteId(null); addToast('Karigar removed', 'info'); };
  const toggleSpec = s => setForm(f => ({ ...f, specializations: f.specializations.includes(s) ? f.specializations.filter(x => x !== s) : [...f.specializations, s] }));
  const handleSort = key => { if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc'); else { setSortKey(key); setSortDir('asc'); } };

  const assignments = getStore(KEYS.ASSIGNMENTS);
  const getOpenJobs = id => assignments.filter(a => a.karigarId === id && a.completionStatus !== 'Completed').length;
  const getGoldBalance = id => {
    const open = assignments.filter(a => a.karigarId === id && a.completionStatus !== 'Completed');
    return open.reduce((s, a) => s + (parseFloat(a.goldIssued) || 0) - (parseFloat(a.goldReturned) || 0), 0);
  };

  const filtered = karigar
    .filter(k => !search || k.name.toLowerCase().includes(search.toLowerCase()) || k.karigarCode?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sortDir === 'asc' ? String(a[sortKey] || '').localeCompare(String(b[sortKey] || '')) : String(b[sortKey] || '').localeCompare(String(a[sortKey] || '')));

  const columns = [
    { key: 'karigarCode', label: 'ID', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'specializations', label: 'Specialization', render: v => (v || []).join(', ') || '—' },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'phone', label: 'Phone' },
    { key: 'openJobs', label: 'Active Jobs', render: (_, r) => getOpenJobs(r.id) },
    { key: 'goldBalance', label: 'Gold With Them (gm)', render: (_, r) => <span className="font-medium text-[#B8860B]">{getGoldBalance(r.id).toFixed(3)}</span> },
    { key: 'status', label: 'Status', sortable: true, render: v => <StatusBadge status={v} /> },
    {
      key: 'actions', label: 'Actions', render: (_, r) => (
        <div className="flex gap-2">
          <button onClick={e => { e.stopPropagation(); openEdit(r); }} className="text-[#B8860B] hover:text-[#9a7009] cursor-pointer"><Edit2 size={16} /></button>
          <button onClick={e => { e.stopPropagation(); setDeleteId(r.id); }} className="text-red-400 hover:text-red-600 cursor-pointer"><Trash2 size={16} /></button>
        </div>
      )
    },
  ];

  if (view === 'form') {
    const f = (k, v) => setForm(p => ({ ...p, [k]: v }));
    return (
      <div className="fade-in max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => { setView('list'); clearSubHistory(); }} className="text-[#B8860B] text-sm cursor-pointer">Karigar</button>
          <span className="text-[#9E9890]">/</span>
          <span className="text-sm text-[#1A1A1A] font-medium">{editId ? 'Edit Karigar' : 'Add Karigar'}</span>
        </div>
        <Card>
          <CardHeader title={editId ? 'Edit Karigar' : 'Add New Karigar'} />
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <GoldInput label="Karigar ID" value={form.karigarCode} readOnly className="bg-[#FDF8F0]" />
            <GoldInput label="Full Name *" value={form.name} onChange={e => f('name', e.target.value)} error={errors.name} />
            <GoldInput label="Phone *" value={form.phone} onChange={e => f('phone', e.target.value)} error={errors.phone} />
            <GoldSelect label="Type" value={form.type} onChange={e => f('type', e.target.value)}>
              {TYPES.map(t => <option key={t}>{t}</option>)}
            </GoldSelect>
            <GoldSelect label="Status" value={form.status} onChange={e => f('status', e.target.value)}>
              <option>Active</option><option>Inactive</option>
            </GoldSelect>
            <GoldInput label="Daily Wage (₹)" type="number" value={form.dailyWage} onChange={e => f('dailyWage', e.target.value)} />
            <GoldInput label="Per Job Rate (₹)" type="number" value={form.perJobRate} onChange={e => f('perJobRate', e.target.value)} />
            <GoldInput label="Bank Name" value={form.bankName} onChange={e => f('bankName', e.target.value)} />
            <GoldInput label="Account Number" value={form.accountNo} onChange={e => f('accountNo', e.target.value)} />
            <GoldInput label="IFSC Code" value={form.ifsc} onChange={e => f('ifsc', e.target.value)} />
            <div className="md:col-span-2">
              <GoldTextarea label="Address" value={form.address} onChange={e => f('address', e.target.value)} rows={2} />
            </div>
            <div className="md:col-span-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[#6B6560] mb-3">Specializations</p>
              <div className="flex flex-wrap gap-2">
                {SPECIALIZATIONS.map(s => (
                  <button key={s} type="button" onClick={() => toggleSpec(s)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${form.specializations.includes(s) ? 'bg-[#B8860B] text-white border-[#B8860B]' : 'border-[#D4A017]/40 text-[#6B6560] hover:border-[#B8860B] hover:text-[#B8860B]'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div className="md:col-span-2">
              <GoldTextarea label="Notes" value={form.notes} onChange={e => f('notes', e.target.value)} rows={2} />
            </div>
          </div>
          <div className="flex justify-end gap-3 px-6 py-4 border-t border-[#D4A017]/20">
            <GoldButton variant="outline" onClick={() => { setView('list'); clearSubHistory(); }}>Cancel</GoldButton>
            <GoldButton onClick={save}>{editId ? 'Update' : 'Save Karigar'}</GoldButton>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-[#1A1A1A] font-['Cormorant_Garamond']">Karigar Management</h1>
          <p className="text-sm text-[#6B6560] mt-1">{karigar.length} karigar registered</p>
        </div>
        <GoldButton onClick={openNew}><UserPlus size={16} /> Add Karigar</GoldButton>
      </div>
      <Card>
        <div className="p-4 border-b border-[#D4A017]/20">
          <div className="relative max-w-xs">
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search karigar…" className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#D4A017]/40 text-sm bg-white" />
          </div>
        </div>
        {filtered.length === 0
          ? <EmptyState icon={Users} title="No karigar found" message="Add karigar to start assigning work." action={<GoldButton onClick={openNew}><UserPlus size={16} />Add Karigar</GoldButton>} />
          : <Table columns={columns} data={filtered} onSort={handleSort} sortKey={sortKey} sortDir={sortDir} />}
      </Card>
      <ConfirmModal isOpen={!!deleteId} title="Remove Karigar" message="This will permanently delete this karigar record." onConfirm={handleDelete} onCancel={() => setDeleteId(null)} confirmLabel="Delete" />
    </div>
  );
}

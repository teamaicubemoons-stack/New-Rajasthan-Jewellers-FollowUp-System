import React, { useState, useEffect } from 'react';
import { UserPlus, Search, Edit2, Trash2, Users, Phone, MapPin, AlertCircle } from 'lucide-react';
import { getStore, setStore, KEYS, generatePartyCode } from '../utils/storage';
import { Card, CardHeader, GoldButton, GoldInput, GoldSelect, GoldTextarea, StatusBadge, Table, EmptyState } from '../components/UI';
import { useToast } from '../components/Toast';
import ConfirmModal from '../components/ConfirmModal';

const PARTY_TYPES = ['Retailer', 'Sonar', 'Walk-in Customer', 'Wholesale'];

const EMPTY_FORM = {
  partyCode: '', name: '', type: 'Retailer', contactPerson: '', phone: '',
  altPhone: '', email: '', address: '', city: '', state: 'Rajasthan',
  gstin: '', pan: '', notes: '',
};

export default function PartyManagement({ pushSubHistory, clearSubHistory }) {
  const { addToast } = useToast();
  const [parties, setParties] = useState(() => getStore(KEYS.PARTIES));
  const [view, setView] = useState('list'); // list | form
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');

  const persist = (data) => { setParties(data); setStore(KEYS.PARTIES, data); };

  const openNew = () => {
    setForm({ ...EMPTY_FORM, partyCode: generatePartyCode() });
    setEditId(null); setErrors({}); setView('form');
    pushSubHistory('Parties', () => setView('list'));
  };

  const openEdit = (p) => {
    setForm({ ...p }); setEditId(p.id); setErrors({}); setView('form');
    pushSubHistory('Parties', () => setView('list'));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Party name is required';
    if (!form.phone.trim()) e.phone = 'Phone is required';
    if (form.gstin && !/^[0-9A-Z]{15}$/.test(form.gstin)) e.gstin = 'Invalid GSTIN (15 chars)';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = () => {
    if (!validate()) return;
    if (editId) {
      const updated = parties.map(p => p.id === editId ? { ...form, id: editId } : p);
      persist(updated);
      addToast('Party updated successfully', 'success');
    } else {
      const newParty = { ...form, id: Date.now().toString(), createdAt: new Date().toISOString() };
      persist([...parties, newParty]);
      addToast('Party added successfully', 'success');
    }
    setView('list');
    clearSubHistory();
  };

  const handleDelete = () => {
    persist(parties.filter(p => p.id !== deleteId));
    setDeleteId(null);
    addToast('Party deleted', 'info');
  };

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  const jobs = getStore(KEYS.JOBS);
  const invoices = getStore(KEYS.INVOICES);

  const filtered = parties
    .filter(p =>
      (!filterType || p.type === filterType) &&
      (!search || p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.partyCode?.toLowerCase().includes(search.toLowerCase()) ||
        p.city?.toLowerCase().includes(search.toLowerCase()))
    )
    .sort((a, b) => {
      const va = a[sortKey] || ''; const vb = b[sortKey] || '';
      return sortDir === 'asc' ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
    });

  const getPartyJobs = (id) => jobs.filter(j => j.partyId === id).length;
  const getOutstanding = (id) => {
    const inv = invoices.filter(i => i.partyId === id);
    const billed = inv.reduce((s, i) => s + (parseFloat(i.grossTotal) || 0), 0);
    const paid = inv.reduce((s, i) => s + (parseFloat(i.amountCollected) || 0), 0);
    return billed - paid;
  };

  const fmtINR = v => v === 0 ? '—' : `₹${v.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  const columns = [
    { key: 'partyCode', label: 'Code', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'type', label: 'Type', sortable: true, render: v => <StatusBadge status={v} /> },
    { key: 'city', label: 'City', sortable: true },
    { key: 'phone', label: 'Phone' },
    { key: 'totalJobs', label: 'Total Jobs', render: (_, row) => getPartyJobs(row.id) },
    { key: 'outstanding', label: 'Outstanding', render: (_, row) => <span className={getOutstanding(row.id) > 0 ? 'text-red-600 font-medium' : ''}>{fmtINR(getOutstanding(row.id))}</span> },
    {
      key: 'actions', label: 'Actions', render: (_, row) => (
        <div className="flex items-center gap-2">
          <button onClick={e => { e.stopPropagation(); openEdit(row); }} className="text-[#B8860B] hover:text-[#9a7009] cursor-pointer"><Edit2 size={16} /></button>
          <button onClick={e => { e.stopPropagation(); setDeleteId(row.id); }} className="text-red-400 hover:text-red-600 cursor-pointer"><Trash2 size={16} /></button>
        </div>
      )
    },
  ];

  if (view === 'form') {
    const f = (k, v) => setForm(prev => ({ ...prev, [k]: v }));
    return (
      <div className="fade-in max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => { setView('list'); clearSubHistory(); }} className="text-[#B8860B] hover:text-[#9a7009] text-sm cursor-pointer">Parties</button>
          <span className="text-[#9E9890]">/</span>
          <span className="text-sm text-[#1A1A1A] font-medium">{editId ? 'Edit Party' : 'Add New Party'}</span>
        </div>
        <Card>
          <CardHeader title={editId ? 'Edit Party' : 'Add New Party'} subtitle="Party / client details" />
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <GoldInput label="Party Code" value={form.partyCode} readOnly className="bg-[#FDF8F0]" />
            <GoldInput label="Party Name *" value={form.name} onChange={e => f('name', e.target.value)} error={errors.name} placeholder="e.g. Sharma Jewellers" />
            <GoldSelect label="Party Type" value={form.type} onChange={e => f('type', e.target.value)}>
              {PARTY_TYPES.map(t => <option key={t}>{t}</option>)}
            </GoldSelect>
            <GoldInput label="Contact Person" value={form.contactPerson} onChange={e => f('contactPerson', e.target.value)} placeholder="Name of contact person" />
            <GoldInput label="Phone *" value={form.phone} onChange={e => f('phone', e.target.value)} error={errors.phone} placeholder="+91 98765 43210" />
            <GoldInput label="Alternate Phone" value={form.altPhone} onChange={e => f('altPhone', e.target.value)} />
            <GoldInput label="Email" value={form.email} onChange={e => f('email', e.target.value)} type="email" />
            <GoldInput label="City" value={form.city} onChange={e => f('city', e.target.value)} placeholder="e.g. Jaipur" />
            <GoldInput label="State" value={form.state} onChange={e => f('state', e.target.value)} />
            <GoldInput label="GSTIN (Optional)" value={form.gstin} onChange={e => f('gstin', e.target.value.toUpperCase())} error={errors.gstin} placeholder="08ABCDE1234F1Z5" />
            <GoldInput label="PAN (Optional)" value={form.pan} onChange={e => f('pan', e.target.value.toUpperCase())} placeholder="ABCDE1234F" />
            <div className="md:col-span-2">
              <GoldTextarea label="Address" value={form.address} onChange={e => f('address', e.target.value)} rows={2} />
            </div>
            <div className="md:col-span-2">
              <GoldTextarea label="Notes" value={form.notes} onChange={e => f('notes', e.target.value)} rows={2} />
            </div>
          </div>
          <div className="flex justify-end gap-3 px-6 py-4 border-t border-[#D4A017]/20">
            <GoldButton variant="outline" onClick={() => { setView('list'); clearSubHistory(); }}>Cancel</GoldButton>
            <GoldButton onClick={save}>{editId ? 'Update Party' : 'Save Party'}</GoldButton>
          </div>
        </Card>
        <ConfirmModal isOpen={!!deleteId} title="Delete Party" message="This action cannot be undone. All party data will be removed." onConfirm={handleDelete} onCancel={() => setDeleteId(null)} confirmLabel="Delete" />
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-[#1A1A1A] font-['Cormorant_Garamond']">Party Management</h1>
          <p className="text-sm text-[#6B6560] mt-1">{parties.length} parties registered</p>
        </div>
        <GoldButton onClick={openNew}><UserPlus size={16} /> Add New Party</GoldButton>
      </div>
      <Card>
        <div className="p-4 border-b border-[#D4A017]/20 flex flex-col md:flex-row gap-3 bg-[#FFFDF9]/50">
          <div className="relative md:w-[70%]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9E9890]"><Search size={16} /></span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, code, city…" className="w-full pl-9 pr-3 h-10 rounded-lg border border-[#D4A017]/40 text-sm bg-white" />
          </div>
          <div className="md:w-[30%]">
            <GoldSelect value={filterType} onChange={e => setFilterType(e.target.value)} placeholder="All Types" className="h-10">
              <option value="">All Types</option>
              {PARTY_TYPES.map(t => <option key={t}>{t}</option>)}
            </GoldSelect>
          </div>
        </div>
        {filtered.length === 0
          ? <EmptyState icon={Users} title="No parties found" message="Add your first party to get started." action={<GoldButton onClick={openNew}><UserPlus size={16} />Add Party</GoldButton>} />
          : <Table columns={columns} data={filtered} onSort={handleSort} sortKey={sortKey} sortDir={sortDir} />}
      </Card>
      <ConfirmModal isOpen={!!deleteId} title="Delete Party" message="This action cannot be undone." onConfirm={handleDelete} onCancel={() => setDeleteId(null)} confirmLabel="Delete" />
    </div>
  );
}

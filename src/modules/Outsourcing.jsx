import React, { useState } from 'react';
import { Truck, PackageCheck, Plus, Trash2, AlertCircle } from 'lucide-react';
import { getStore, setStore, KEYS, generateChallanCode } from '../utils/storage';
import { Card, CardHeader, GoldButton, GoldInput, GoldSelect, GoldTextarea, StatusBadge, EmptyState } from '../components/UI';
import { useToast } from '../components/Toast';

const today = () => new Date().toISOString().slice(0,10);
const WORK_TYPES = ['Diamond Setting','Hallmarking','Enamel','Rhodium','Laser','Repair','Other'];

export default function Outsourcing() {
  const { addToast } = useToast();
  const [tab, setTab] = useState('send');
  const [records, setRecords] = useState(() => getStore(KEYS.OUTSOURCING));
  const jobs = getStore(KEYS.JOBS).filter(j => j.status !== 'Delivered');

  const persist = d => { setRecords(d); setStore(KEYS.OUTSOURCING, d); };

  // Send form
  const [sForm, setSForm] = useState({
    jobId:'', vendorName:'', vendorAddress:'', vendorPhone:'', workType:'Diamond Setting',
    dateSent: today(), weightSent:'', materials:[],
    expectedReturn:'', challanNo:'', estimatedCharges:'', notes:''
  });
  const [sErrors, setSErrors] = useState({});
  const sf = (k,v) => setSForm(p => ({ ...p, [k]: v }));
  const addMat = () => setSForm(p => ({ ...p, materials: [...p.materials, { id:Date.now(), desc:'', qty:'' }] }));
  const updMat = (i,k,v) => setSForm(p => ({ ...p, materials: p.materials.map((m,idx) => idx===i ? { ...m, [k]:v } : m) }));
  const delMat = (i) => setSForm(p => ({ ...p, materials: p.materials.filter((_,idx) => idx!==i) }));

  const validateSend = () => {
    const e = {};
    if (!sForm.jobId) e.jobId = 'Job required';
    if (!sForm.vendorName.trim()) e.vendorName = 'Vendor name required';
    if (!sForm.weightSent) e.weightSent = 'Weight required';
    setSErrors(e); return !Object.keys(e).length;
  };

  const handleSend = () => {
    if (!validateSend()) return;
    const newRec = { ...sForm, id: Date.now().toString(), challanNo: generateChallanCode(), status: 'Sent', createdAt: new Date().toISOString(), paymentStatus: 'Pending' };
    const updated = [...records, newRec];
    persist(updated);
    const allJobs = getStore(KEYS.JOBS);
    setStore(KEYS.JOBS, allJobs.map(j => j.id === sForm.jobId ? { ...j, status: 'Outsourced' } : j));
    addToast(`Sent to vendor — ${newRec.challanNo}`, 'success');
    setSForm({ jobId:'', vendorName:'', vendorAddress:'', vendorPhone:'', workType:'Diamond Setting', dateSent:today(), weightSent:'', materials:[], expectedReturn:'', challanNo:'', estimatedCharges:'', notes:'' });
  };

  // Receive form
  const [rForm, setRForm] = useState({
    outsourcingId:'', returnDate: today(), weightReceived:'', finalCharges:'', paymentStatus:'Pending', qualityOk:'Yes', receiptNo:'', notes:''
  });
  const rf = (k,v) => setRForm(p => ({ ...p, [k]: v }));
  const selectedRecord = records.find(r => r.id === rForm.outsourcingId);
  const weightDiff = selectedRecord ? (parseFloat(rForm.weightReceived)||0) - (parseFloat(selectedRecord.weightSent)||0) : 0;

  const handleReceive = () => {
    if (!rForm.outsourcingId) return;
    const updated = records.map(r => r.id === rForm.outsourcingId ? {
      ...r, status:'Received', returnDate: rForm.returnDate, weightReceived: rForm.weightReceived,
      finalCharges: rForm.finalCharges, paymentStatus: rForm.paymentStatus,
      qualityOk: rForm.qualityOk, receiptNo: rForm.receiptNo, returnNotes: rForm.notes
    } : r);
    persist(updated);
    addToast('Receipt recorded successfully', 'success');
    setRForm({ outsourcingId:'', returnDate:today(), weightReceived:'', finalCharges:'', paymentStatus:'Pending', qualityOk:'Yes', receiptNo:'', notes:'' });
  };

  const isOverdue = r => r.expectedReturn && new Date(r.expectedReturn) < new Date() && r.status !== 'Received';
  const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }) : '—';

  return (
    <div className="fade-in max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[#1A1A1A] font-['Cormorant_Garamond']">Outsourcing / Sub-contracting</h1>
        <p className="text-sm text-[#6B6560] mt-1">Manage vendor work — send and receive</p>
      </div>

      <div className="flex gap-2 mb-6">
        {[['send','Send to Vendor'],['receive','Receive Back'],['tracker','Tracker']].map(([id,label]) => (
          <button key={id} onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${tab===id ? 'bg-[#B8860B] text-white' : 'bg-white border border-[#D4A017]/40 text-[#6B6560] hover:text-[#B8860B]'}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'send' && (
        <Card>
          <CardHeader title="Send to Vendor" />
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <GoldSelect label="Job Card *" value={sForm.jobId} onChange={e => sf('jobId', e.target.value)} error={sErrors.jobId}>
              <option value="">— Select Job —</option>
              {jobs.map(j => <option key={j.id} value={j.id}>{j.jobCode} — {j.partyName}</option>)}
            </GoldSelect>
            <GoldSelect label="Work Type" value={sForm.workType} onChange={e => sf('workType', e.target.value)}>
              {WORK_TYPES.map(t => <option key={t}>{t}</option>)}
            </GoldSelect>
            <GoldInput label="Vendor Name *" value={sForm.vendorName} onChange={e => sf('vendorName', e.target.value)} error={sErrors.vendorName} />
            <GoldInput label="Vendor Phone" value={sForm.vendorPhone} onChange={e => sf('vendorPhone', e.target.value)} />
            <div className="col-span-2">
              <GoldTextarea label="Vendor Address" value={sForm.vendorAddress} onChange={e => sf('vendorAddress', e.target.value)} rows={2} />
            </div>
            <GoldInput label="Date Sent" type="date" value={sForm.dateSent} onChange={e => sf('dateSent', e.target.value)} />
            <GoldInput label="Weight Sent (gm) *" type="number" step="0.001" value={sForm.weightSent} onChange={e => sf('weightSent', e.target.value)} error={sErrors.weightSent} />
            <GoldInput label="Expected Return" type="date" value={sForm.expectedReturn} onChange={e => sf('expectedReturn', e.target.value)} />
            <GoldInput label="Estimated Charges (₹)" type="number" value={sForm.estimatedCharges} onChange={e => sf('estimatedCharges', e.target.value)} />
            <div className="col-span-2">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">Materials Sent</p>
                <GoldButton size="sm" variant="outline" onClick={addMat}><Plus size={14} /> Add</GoldButton>
              </div>
              {sForm.materials.map((m,i) => (
                <div key={m.id||i} className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-2 p-3 sm:p-0 border border-[#D4A017]/20 sm:border-0 rounded-lg">
                  <input value={m.desc} onChange={e => updMat(i,'desc',e.target.value)} placeholder="Description" className="px-2 py-2 rounded-lg border border-[#D4A017]/40 text-sm bg-white sm:col-span-2" />
                  <div className="flex gap-1">
                    <input value={m.qty} onChange={e => updMat(i,'qty',e.target.value)} placeholder="Qty" className="px-2 py-2 rounded-lg border border-[#D4A017]/40 text-sm bg-white flex-1" />
                    <button onClick={() => delMat(i)} className="text-red-400 hover:text-red-600 cursor-pointer p-1"><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
            <div className="col-span-2">
              <GoldTextarea label="Notes" value={sForm.notes} onChange={e => sf('notes', e.target.value)} rows={2} />
            </div>
          </div>
          <div className="flex justify-end px-6 py-4 border-t border-[#D4A017]/20">
            <GoldButton onClick={handleSend}><Truck size={16} /> Send to Vendor</GoldButton>
          </div>
        </Card>
      )}

      {tab === 'receive' && (
        <Card>
          <CardHeader title="Record Receipt from Vendor" />
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <GoldSelect label="Outgoing Record *" value={rForm.outsourcingId} onChange={e => rf('outsourcingId', e.target.value)}>
              <option value="">— Select Sent Record —</option>
              {records.filter(r => r.status === 'Sent').map(r => {
                const j = jobs.find(j => j.id === r.jobId);
                return <option key={r.id} value={r.id}>{r.challanNo} — {r.vendorName} — {j?.jobCode}</option>;
              })}
            </GoldSelect>
            {selectedRecord && (
              <div className="bg-[#FDF8F0] rounded-lg p-3 text-sm">
                <p className="font-medium">{selectedRecord.vendorName}</p>
                <p className="text-[#6B6560]">Sent: {parseFloat(selectedRecord.weightSent||0).toFixed(3)} gm — {selectedRecord.workType}</p>
              </div>
            )}
            <GoldInput label="Return Date" type="date" value={rForm.returnDate} onChange={e => rf('returnDate', e.target.value)} />
            <GoldInput label="Weight Received (gm)" type="number" step="0.001" value={rForm.weightReceived} onChange={e => rf('weightReceived', e.target.value)} />
            {selectedRecord && rForm.weightReceived && (
              <div className="bg-[#FDF8F0] rounded-lg p-3 text-sm">
                <p className="text-[#6B6560]">Weight Difference: <span className={`font-semibold ${weightDiff < 0 ? 'text-red-600' : 'text-emerald-600'}`}>{weightDiff.toFixed(3)} gm</span></p>
              </div>
            )}
            <GoldInput label="Final Charges (₹)" type="number" value={rForm.finalCharges} onChange={e => rf('finalCharges', e.target.value)} />
            <GoldSelect label="Payment Status" value={rForm.paymentStatus} onChange={e => rf('paymentStatus', e.target.value)}>
              <option>Pending</option><option>Paid</option><option>Partial</option>
            </GoldSelect>
            <GoldSelect label="Quality OK" value={rForm.qualityOk} onChange={e => rf('qualityOk', e.target.value)}>
              <option>Yes</option><option>No</option><option>Partial</option>
            </GoldSelect>
            <GoldInput label="Receipt No" value={rForm.receiptNo} onChange={e => rf('receiptNo', e.target.value)} />
            <div className="col-span-2">
              <GoldTextarea label="Notes" value={rForm.notes} onChange={e => rf('notes', e.target.value)} rows={2} />
            </div>
          </div>
          <div className="flex justify-end px-6 py-4 border-t border-[#D4A017]/20">
            <GoldButton onClick={handleReceive}><PackageCheck size={16} /> Record Receipt</GoldButton>
          </div>
        </Card>
      )}

      {tab === 'tracker' && (
        <Card>
          <CardHeader title="Outsourcing Tracker" subtitle={`${records.length} records`} />
          {records.length === 0 ? (
            <EmptyState icon={Truck} title="No outsourcing records" message="Send items to vendor to track them here." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#D4A017]/20">
                    {['Challan','Vendor','Job','Work Type','Sent','Exp. Return','Wt Sent','Status','Charges','Payment'].map(h => (
                      <th key={h} className="py-3 px-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6B6560]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...records].reverse().map((r, i) => {
                    const j = getStore(KEYS.JOBS).find(j => j.id === r.jobId);
                    const over = isOverdue(r);
                    return (
                      <tr key={r.id} className={`border-b border-[#D4A017]/10 ${over ? 'bg-red-50' : i%2===0 ? 'bg-white' : 'bg-[#FFFDF9]'}`}>
                        <td className="py-3 px-3 font-medium text-[#B8860B]">{r.challanNo}</td>
                        <td className="py-3 px-3">{r.vendorName}</td>
                        <td className="py-3 px-3">{j?.jobCode || '—'}</td>
                        <td className="py-3 px-3">{r.workType}</td>
                        <td className="py-3 px-3 text-[#6B6560]">{fmtDate(r.dateSent)}</td>
                        <td className="py-3 px-3">
                          <span className="flex items-center gap-1">
                            {over && <AlertCircle size={14} className="text-red-500" />}
                            {fmtDate(r.expectedReturn)}
                          </span>
                        </td>
                        <td className="py-3 px-3">{parseFloat(r.weightSent||0).toFixed(3)}</td>
                        <td className="py-3 px-3"><StatusBadge status={r.status} /></td>
                        <td className="py-3 px-3">₹{parseFloat(r.finalCharges||r.estimatedCharges||0).toLocaleString('en-IN')}</td>
                        <td className="py-3 px-3"><StatusBadge status={r.paymentStatus || 'Pending'} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

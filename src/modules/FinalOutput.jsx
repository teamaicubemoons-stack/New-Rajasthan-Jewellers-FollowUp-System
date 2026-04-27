import React, { useState, useMemo } from 'react';
import { FileText, AlertTriangle, Plus, Trash2, CheckCircle, Printer, Copy } from 'lucide-react';
import { getStore, setStore, KEYS, generateInvoiceCode, getSettings } from '../utils/storage';
import { Card, CardHeader, GoldButton, GoldInput, GoldSelect, GoldTextarea, SectionTitle } from '../components/UI';
import { useToast } from '../components/Toast';
import DigitalBill from './DigitalBill';

const today = () => new Date().toISOString().slice(0,10);

export default function FinalOutput({ pushSubHistory, clearSubHistory }) {
  const { addToast } = useToast();
  const [tab, setTab] = useState('output');
  const [selectedJobId, setSelectedJobId] = useState('');
  const [bill, setBill] = useState(null);
  const [form, setForm] = useState({
    finalWeightPerPiece:'', pieces:'1', totalFinalWeight:'', quality:'Passed',
    hallmarkingDone:'No', huid:'', finishingStatus:'Complete',
    extraGoldReturn:'', goldAsMaking:'',
    makingCharges:'', stoneCharges:[], outsourcingCharges:'',
    hallmarkingCharges:'', additionalCharges:[],
    grossTotal:'', advancePaid:'', netDue:'',
    amountCollected:'', collectionMode:'Cash', collectionRef:'', remainingBalance:''
  });

  const f = (k,v) => setForm(p => ({ ...p, [k]: v }));

  const jobs = getStore(KEYS.JOBS).filter(j => !['Draft','Delivered'].includes(j.status));
  const assignments = getStore(KEYS.ASSIGNMENTS);
  const outsourcing = getStore(KEYS.OUTSOURCING);

  const goldSummary = useMemo(() => {
    if (!selectedJobId) return null;
    const job = getStore(KEYS.JOBS).find(j => j.id === selectedJobId);
    if (!job) return null;
    const jobAssignments = assignments.filter(a => a.jobId === selectedJobId);
    const totalIssued = jobAssignments.reduce((s,a) => s + (parseFloat(a.goldIssued)||0), 0);
    const totalReturned = jobAssignments.reduce((s,a) => s + (parseFloat(a.goldReturned)||0), 0);
    const totalScrap = jobAssignments.reduce((s,a) => s + (parseFloat(a.scrapReturned)||0), 0);
    const outSent = outsourcing.filter(o => o.jobId === selectedJobId).reduce((s,o) => s + (parseFloat(o.weightSent)||0), 0);
    const outReceived = outsourcing.filter(o => o.jobId === selectedJobId && o.status === 'Received').reduce((s,o) => s + (parseFloat(o.weightReceived)||0), 0);
    const netUsed = (parseFloat(job.netGoldWeight)||0) - totalReturned - totalScrap - (outReceived - outSent > 0 ? outReceived - outSent : 0);
    const totalLoss = totalIssued - totalReturned - totalScrap;
    const lossPct = totalIssued > 0 ? ((totalLoss / totalIssued)*100).toFixed(2) : '0.00';
    const outsourcingTotal = outsourcing.filter(o => o.jobId === selectedJobId && o.status === 'Received').reduce((s,o) => s + (parseFloat(o.finalCharges)||0), 0);
    return { job, totalIssued, totalReturned, totalScrap, outSent, outReceived, netUsed, totalLoss, lossPct, outsourcingTotal };
  }, [selectedJobId, assignments, outsourcing]);

  // Auto-calc total final weight
  const totalFinal = (parseFloat(form.finalWeightPerPiece)||0) * (parseInt(form.pieces)||1);

  // Auto-calc charges
  const stoneTotal = form.stoneCharges.reduce((s,c) => s + (parseFloat(c.amount)||0), 0);
  const addTotal = form.additionalCharges.reduce((s,c) => s + (parseFloat(c.amount)||0), 0);
  const gross = (parseFloat(form.makingCharges)||0) + stoneTotal + (parseFloat(form.outsourcingCharges)||goldSummary?.outsourcingTotal||0) + (parseFloat(form.hallmarkingCharges)||0) + addTotal;
  const netDue = gross - (parseFloat(form.advancePaid)||0);
  const remaining = netDue - (parseFloat(form.amountCollected)||0);

  const addStoneRow = () => f('stoneCharges', [...form.stoneCharges, { id: Date.now(), desc:'', amount:'' }]);
  const updStone = (i,k,v) => f('stoneCharges', form.stoneCharges.map((c,idx) => idx===i ? { ...c, [k]:v } : c));
  const delStone = (i) => f('stoneCharges', form.stoneCharges.filter((_,idx) => idx!==i));
  const addExtra = () => f('additionalCharges', [...form.additionalCharges, { id:Date.now(), desc:'', amount:'' }]);
  const updExtra = (i,k,v) => f('additionalCharges', form.additionalCharges.map((c,idx) => idx===i ? { ...c, [k]:v } : c));
  const delExtra = (i) => f('additionalCharges', form.additionalCharges.filter((_,idx) => idx!==i));

  const handleGenerateBill = () => {
    if (!selectedJobId) { addToast('Select a job first', 'error'); return; }
    const invoiceNo = generateInvoiceCode();
    const invoiceDate = today();
    const invoiceData = {
      id: Date.now().toString(), invoiceNo, invoiceDate,
      jobId: selectedJobId, partyId: goldSummary?.job?.partyId,
      partyName: goldSummary?.job?.partyName, partyPhone: goldSummary?.job?.partyPhone,
      jobCode: goldSummary?.job?.jobCode,
      goldSummary, form,
      grossTotal: gross.toFixed(2), netDue: netDue.toFixed(2),
      amountCollected: form.amountCollected, remainingBalance: remaining.toFixed(2),
      totalFinalWeight: totalFinal.toFixed(3),
      stoneChargesTotal: stoneTotal, addChargesTotal: addTotal,
      createdAt: new Date().toISOString()
    };
    const invoices = getStore(KEYS.INVOICES);
    setStore(KEYS.INVOICES, [...invoices, invoiceData]);
    const allJobs = getStore(KEYS.JOBS);
    setStore(KEYS.JOBS, allJobs.map(j => j.id === selectedJobId ? { ...j, status: 'Delivered', deliveredAt: new Date().toISOString() } : j));
    addToast(`Invoice ${invoiceNo} generated`, 'success');
    setBill(invoiceData);
    pushSubHistory('Delivery', () => setBill(null));
  };

  if (bill) return <DigitalBill invoice={bill} onClose={() => { setBill(null); clearSubHistory(); }} />;

  const fmt3 = v => parseFloat(v||0).toFixed(3);
  const fmtINR = v => `₹${parseFloat(v||0).toLocaleString('en-IN', { minimumFractionDigits:2 })}`;

  return (
    <div className="fade-in max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[#1A1A1A] font-['Cormorant_Garamond']">Final Output & Delivery</h1>
        <p className="text-sm text-[#6B6560] mt-1">Complete job and generate invoice</p>
      </div>

      <Card className="mb-4">
        <div className="p-6">
          <GoldSelect label="Select Job Card" value={selectedJobId} onChange={e => setSelectedJobId(e.target.value)}>
            <option value="">— Select Job —</option>
            {jobs.map(j => <option key={j.id} value={j.id}>{j.jobCode} — {j.partyName} ({j.itemName})</option>)}
          </GoldSelect>
        </div>
      </Card>

      {goldSummary && (
        <>
          <Card className="mb-4">
            <div className="p-6">
              <SectionTitle>Gold Account Summary</SectionTitle>
              {parseFloat(goldSummary.lossPct) > 5 && (
                <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 text-amber-700 text-sm">
                  <AlertTriangle size={18} /><span>Overall gold loss is {goldSummary.lossPct}% — exceeds 5% threshold</span>
                </div>
              )}
              <div className="space-y-2">
                {[
                  ['Original Gold Received', fmt3(goldSummary.job.netGoldWeight)],
                  ['Total Gold Issued to Karigar', fmt3(goldSummary.totalIssued)],
                  ['Total Gold Returned from Karigar', fmt3(goldSummary.totalReturned)],
                  ['Total Scrap Returned', fmt3(goldSummary.totalScrap)],
                  ['Gold Sent to Outsourcing', fmt3(goldSummary.outSent)],
                  ['Gold Returned from Outsourcing', fmt3(goldSummary.outReceived)],
                  ['Net Gold Used', fmt3(goldSummary.netUsed)],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between py-1.5 border-b border-[#D4A017]/10 text-sm">
                    <span className="text-[#6B6560]">{label}</span>
                    <span className="font-medium text-[#1A1A1A]">{value} gm</span>
                  </div>
                ))}
                <div className="flex justify-between py-2 text-sm font-bold">
                  <span className="text-[#B8860B]">Total Gold Loss</span>
                  <span className={parseFloat(goldSummary.lossPct) > 5 ? 'text-red-600' : 'text-[#B8860B]'}>
                    {fmt3(goldSummary.totalLoss)} gm ({goldSummary.lossPct}%)
                  </span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="mb-4">
            <div className="p-6">
              <SectionTitle>Final Item Details</SectionTitle>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <GoldInput label="Final Weight per Piece (gm)" type="number" step="0.001" value={form.finalWeightPerPiece} onChange={e => f('finalWeightPerPiece', e.target.value)} />
                <GoldInput label="Number of Pieces" type="number" value={form.pieces} onChange={e => f('pieces', e.target.value)} />
                <GoldInput label="Total Final Weight (gm)" value={totalFinal.toFixed(3)} readOnly />
                <GoldSelect label="Quality Check" value={form.quality} onChange={e => f('quality', e.target.value)}>
                  <option>Passed</option><option>Issues</option>
                </GoldSelect>
                <GoldSelect label="Hallmarking Done" value={form.hallmarkingDone} onChange={e => f('hallmarkingDone', e.target.value)}>
                  <option>No</option><option>Yes</option>
                </GoldSelect>
                {form.hallmarkingDone === 'Yes' && (
                  <GoldInput label="HUID Number" value={form.huid} onChange={e => f('huid', e.target.value)} />
                )}
                <GoldSelect label="Finishing Status" value={form.finishingStatus} onChange={e => f('finishingStatus', e.target.value)}>
                  <option>Complete</option><option>Pending</option>
                </GoldSelect>
              </div>
            </div>
          </Card>

          <Card className="mb-4">
            <div className="p-6">
              <SectionTitle>Final Billing</SectionTitle>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <GoldInput label="Making Charges (₹)" type="number" value={form.makingCharges} onChange={e => f('makingCharges', e.target.value)} />
                <GoldInput label="Outsourcing Charges (₹)" type="number" value={form.outsourcingCharges || goldSummary.outsourcingTotal} onChange={e => f('outsourcingCharges', e.target.value)} />
                <GoldInput label="Hallmarking Charges (₹)" type="number" value={form.hallmarkingCharges} onChange={e => f('hallmarkingCharges', e.target.value)} />
              </div>
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">Stone / Material Charges</p>
                  <GoldButton size="sm" variant="outline" onClick={addStoneRow}><Plus size={14} /> Add</GoldButton>
                </div>
                {form.stoneCharges.map((c,i) => (
                  <div key={c.id||i} className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-2 p-3 sm:p-0 border border-[#D4A017]/20 sm:border-0 rounded-lg">
                    <input value={c.desc} onChange={e => updStone(i,'desc',e.target.value)} placeholder="Description" className="px-2 py-2 rounded-lg border border-[#D4A017]/40 text-sm bg-white sm:col-span-2" />
                    <div className="flex gap-1">
                      <input value={c.amount} onChange={e => updStone(i,'amount',e.target.value)} placeholder="₹ Amount" type="number" className="px-2 py-2 rounded-lg border border-[#D4A017]/40 text-sm bg-white flex-1" />
                      <button onClick={() => delStone(i)} className="text-red-400 cursor-pointer p-1"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">Additional Charges</p>
                  <GoldButton size="sm" variant="outline" onClick={addExtra}><Plus size={14} /> Add</GoldButton>
                </div>
                {form.additionalCharges.map((c,i) => (
                  <div key={c.id||i} className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-2 p-3 sm:p-0 border border-[#D4A017]/20 sm:border-0 rounded-lg">
                    <input value={c.desc} onChange={e => updExtra(i,'desc',e.target.value)} placeholder="Description" className="px-2 py-2 rounded-lg border border-[#D4A017]/40 text-sm bg-white sm:col-span-2" />
                    <div className="flex gap-1">
                      <input value={c.amount} onChange={e => updExtra(i,'amount',e.target.value)} placeholder="₹ Amount" type="number" className="px-2 py-2 rounded-lg border border-[#D4A017]/40 text-sm bg-white flex-1" />
                      <button onClick={() => delExtra(i)} className="text-red-400 cursor-pointer p-1"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-1 border-t border-[#D4A017]/20 pt-3">
                {[
                  ['Making Charges', fmtINR(form.makingCharges)],
                  ['Stone / Material Charges', fmtINR(stoneTotal)],
                  ['Outsourcing Charges', fmtINR(form.outsourcingCharges||goldSummary.outsourcingTotal)],
                  ['Hallmarking Charges', fmtINR(form.hallmarkingCharges)],
                  ['Additional Charges', fmtINR(addTotal)],
                ].map(([l,v]) => (
                  <div key={l} className="flex justify-between text-sm py-1">
                    <span className="text-[#6B6560]">{l}</span><span>{v}</span>
                  </div>
                ))}
                <div className="flex justify-between font-bold text-base border-t border-[#D4A017]/20 pt-2">
                  <span>Gross Total</span><span className="text-[#B8860B]">{fmtINR(gross)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <GoldInput label="Less: Advance Paid (₹)" type="number" value={form.advancePaid || goldSummary.job.advanceAmount} onChange={e => f('advancePaid', e.target.value)} />
                </div>
                <div className="flex justify-between font-bold text-lg border-t-2 border-[#B8860B] pt-2 mt-2">
                  <span>Net Balance Due</span><span className="text-[#B8860B]">{fmtINR(netDue)}</span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="mb-6">
            <div className="p-6">
              <SectionTitle>Payment Collection</SectionTitle>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <GoldInput label="Amount Collected (₹)" type="number" value={form.amountCollected} onChange={e => f('amountCollected', e.target.value)} />
                <GoldSelect label="Mode" value={form.collectionMode} onChange={e => f('collectionMode', e.target.value)}>
                  <option>Cash</option><option>Online</option><option>Cheque</option><option>Gold</option>
                </GoldSelect>
                <GoldInput label="Reference No" value={form.collectionRef} onChange={e => f('collectionRef', e.target.value)} />
                <GoldInput label="Remaining Balance (₹)" value={fmtINR(remaining)} readOnly />
              </div>
            </div>
          </Card>

          <div className="flex justify-end">
            <GoldButton size="lg" onClick={handleGenerateBill}>
              <FileText size={18} /> Complete & Generate Bill
            </GoldButton>
          </div>
        </>
      )}
    </div>
  );
}

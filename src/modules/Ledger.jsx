import React, { useState, useMemo } from 'react';
import { BookOpen, Printer, IndianRupee } from 'lucide-react';
import { getStore, KEYS } from '../utils/storage';
import { Card, CardHeader, GoldButton, GoldSelect, StatusBadge } from '../components/UI';

const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }) : '—';
const fmt3 = v => parseFloat(v||0).toFixed(3);
const fmtINR = v => `₹${parseFloat(v||0).toLocaleString('en-IN', { minimumFractionDigits:2 })}`;

export default function Ledger() {
  const [tab, setTab] = useState('party');
  const [partyId, setPartyId] = useState('');
  const [karigarId, setKarigarId] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const parties = getStore(KEYS.PARTIES);
  const karigar = getStore(KEYS.KARIGAR);
  const jobs = getStore(KEYS.JOBS);
  const invoices = getStore(KEYS.INVOICES);
  const assignments = getStore(KEYS.ASSIGNMENTS);
  const outsourcing = getStore(KEYS.OUTSOURCING);

  // Party Ledger
  const partyLedger = useMemo(() => {
    if (!partyId) return [];
    const partyJobs = jobs.filter(j => j.partyId === partyId);
    const rows = [];
    partyJobs.forEach(j => {
      rows.push({
        date: j.dateReceived, jobCode: j.jobCode,
        description: `Gold received — ${j.itemName}`,
        goldDr: parseFloat(j.netGoldWeight||0), goldCr:0, cashDr:0, cashCr:0
      });
      const inv = invoices.find(i => i.jobId === j.id);
      if (inv) {
        rows.push({
          date: inv.invoiceDate, jobCode: j.jobCode,
          description: `Invoice ${inv.invoiceNo} — ${j.itemName}`,
          goldDr:0, goldCr:0, cashDr: parseFloat(inv.grossTotal||0), cashCr:0
        });
        if (parseFloat(inv.amountCollected||0) > 0) {
          rows.push({
            date: inv.invoiceDate, jobCode: j.jobCode,
            description: `Payment received — ${inv.form?.collectionMode||'Cash'}`,
            goldDr:0, goldCr:0, cashDr:0, cashCr: parseFloat(inv.amountCollected||0)
          });
        }
      }
    });
    rows.sort((a,b) => new Date(a.date) - new Date(b.date));
    let goldBal=0, cashBal=0;
    return rows.filter(r => {
      if (dateFrom && new Date(r.date) < new Date(dateFrom)) return false;
      if (dateTo && new Date(r.date) > new Date(dateTo)) return false;
      return true;
    }).map(r => {
      goldBal += r.goldDr - r.goldCr;
      cashBal += r.cashDr - r.cashCr;
      return { ...r, goldBal: goldBal.toFixed(3), cashBal: cashBal.toFixed(2) };
    });
  }, [partyId, jobs, invoices, dateFrom, dateTo]);

  const partySummary = useMemo(() => {
    if (!partyId) return null;
    const partyJobs = jobs.filter(j => j.partyId === partyId);
    const totalGold = partyJobs.reduce((s,j) => s + (parseFloat(j.netGoldWeight)||0), 0);
    const partyInv = invoices.filter(i => i.partyId === partyId);
    const totalBilled = partyInv.reduce((s,i) => s + (parseFloat(i.grossTotal)||0), 0);
    const totalPaid = partyInv.reduce((s,i) => s + (parseFloat(i.amountCollected)||0), 0);
    return { totalGold, totalBilled, totalPaid, outstanding: totalBilled - totalPaid };
  }, [partyId, jobs, invoices]);

  // Karigar Ledger
  const karigarLedger = useMemo(() => {
    if (!karigarId) return [];
    const kAssignments = assignments.filter(a => a.karigarId === karigarId);
    return kAssignments.map(a => {
      const j = jobs.find(j => j.id === a.jobId);
      const issued = parseFloat(a.goldIssued||0);
      const returned = parseFloat(a.goldReturned||0);
      const scrap = parseFloat(a.scrapReturned||0);
      const loss = issued - returned - scrap;
      const lossPct = issued > 0 ? ((loss/issued)*100).toFixed(2) : '0.00';
      return {
        date: a.assignmentDate, jobCode: j?.jobCode||'—', stage: a.stageName,
        issued, returned, scrap, loss: loss.toFixed(3), lossPct,
        status: a.completionStatus || 'Pending'
      };
    }).filter(r => {
      if (dateFrom && r.date && new Date(r.date) < new Date(dateFrom)) return false;
      if (dateTo && r.date && new Date(r.date) > new Date(dateTo)) return false;
      return true;
    });
  }, [karigarId, assignments, jobs, dateFrom, dateTo]);

  const karigarSummary = useMemo(() => {
    if (!karigarId) return null;
    const kA = assignments.filter(a => a.karigarId === karigarId);
    const goldWithKarigar = kA.filter(a => a.completionStatus !== 'Completed').reduce((s,a) => s + (parseFloat(a.goldIssued)||0) - (parseFloat(a.goldReturned)||0), 0);
    const totalLoss = kA.reduce((s,a) => { const i=parseFloat(a.goldIssued||0); const r=parseFloat(a.goldReturned||0); const sc=parseFloat(a.scrapReturned||0); return s + (i - r - sc); }, 0);
    const totalIssued = kA.reduce((s,a) => s + (parseFloat(a.goldIssued)||0), 0);
    const avgLoss = totalIssued > 0 ? ((totalLoss/totalIssued)*100).toFixed(2) : '0.00';
    const pending = kA.filter(a => a.completionStatus !== 'Completed').length;
    return { goldWithKarigar, avgLoss, jobsDone: kA.length, pending };
  }, [karigarId, assignments]);

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-[#1A1A1A] font-['Cormorant_Garamond']">Ledger</h1>
          <p className="text-sm text-[#6B6560] mt-1">Party, karigar and outsourcing accounts</p>
        </div>
        <GoldButton variant="outline" onClick={() => window.print()}><Printer size={16} /> Print</GoldButton>
      </div>

      <div className="flex gap-2 mb-6">
        {[['party','Party Ledger'],['karigar','Karigar Ledger'],['outsourcing','Outsourcing Ledger']].map(([id,label]) => (
          <button key={id} onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${tab===id ? 'bg-[#B8860B] text-white' : 'bg-white border border-[#D4A017]/40 text-[#6B6560] hover:text-[#B8860B]'}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'party' && (
        <>
          <Card className="mb-4">
            <div className="flex flex-wrap gap-3 p-4">
              <GoldSelect label="" value={partyId} onChange={e => setPartyId(e.target.value)} className="flex-1 min-w-[200px]">
                <option value="">— Select Party —</option>
                {parties.map(p => <option key={p.id} value={p.id}>{p.name} ({p.partyCode})</option>)}
              </GoldSelect>
              <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="px-3 py-2 rounded-lg border border-[#D4A017]/40 text-sm bg-white" />
              <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="px-3 py-2 rounded-lg border border-[#D4A017]/40 text-sm bg-white" />
            </div>
          </Card>
          {partySummary && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              {[['Gold With Us', fmt3(partySummary.totalGold)+' gm'], ['Total Billed', fmtINR(partySummary.totalBilled)], ['Total Paid', fmtINR(partySummary.totalPaid)], ['Outstanding', fmtINR(partySummary.outstanding)]].map(([l,v]) => (
                <div key={l} className="bg-white rounded-xl border border-[#D4A017]/20 p-4">
                  <p className="text-xs text-[#9E9890] uppercase tracking-wider">{l}</p>
                  <p className="text-lg font-bold text-[#1A1A1A] font-['DM_Sans'] mt-1 pro-nums">{v}</p>
                </div>
              ))}
            </div>
          )}
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-[#D4A017]/20">
                  {['Date','Job Card','Description','Gold Dr (gm)','Gold Cr (gm)','Gold Balance','Cash Dr (₹)','Cash Cr (₹)','Cash Balance'].map(h => (
                    <th key={h} className="py-3 px-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6B6560]">{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {partyLedger.length === 0 ? (
                    <tr><td colSpan={9} className="py-10 text-center text-[#9E9890]">{partyId ? 'No transactions' : 'Select a party'}</td></tr>
                  ) : partyLedger.map((r,i) => (
                    <tr key={i} className={`border-b border-[#D4A017]/10 ${i%2===0?'bg-white':'bg-[#FFFDF9]'}`}>
                      <td className="py-2.5 px-3 text-[#6B6560] pro-nums">{fmtDate(r.date)}</td>
                      <td className="py-2.5 px-3 font-medium text-[#B8860B] pro-nums">{r.jobCode}</td>
                      <td className="py-2.5 px-3">{r.description}</td>
                      <td className="py-2.5 px-3 pro-nums">{r.goldDr > 0 ? r.goldDr.toFixed(3) : '—'}</td>
                      <td className="py-2.5 px-3 pro-nums">{r.goldCr > 0 ? r.goldCr.toFixed(3) : '—'}</td>
                      <td className="py-2.5 px-3 font-medium pro-nums">{r.goldBal} gm</td>
                      <td className="py-2.5 px-3 pro-nums">{r.cashDr > 0 ? fmtINR(r.cashDr) : '—'}</td>
                      <td className="py-2.5 px-3 pro-nums">{r.cashCr > 0 ? fmtINR(r.cashCr) : '—'}</td>
                      <td className="py-2.5 px-3 font-medium pro-nums">{fmtINR(r.cashBal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {tab === 'karigar' && (
        <>
          <Card className="mb-4">
            <div className="flex flex-wrap gap-3 p-4">
              <GoldSelect label="" value={karigarId} onChange={e => setKarigarId(e.target.value)} className="flex-1 min-w-[200px]">
                <option value="">— Select Karigar —</option>
                {karigar.map(k => <option key={k.id} value={k.id}>{k.name} ({k.karigarCode})</option>)}
              </GoldSelect>
              <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="px-3 py-2 rounded-lg border border-[#D4A017]/40 text-sm bg-white" />
              <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="px-3 py-2 rounded-lg border border-[#D4A017]/40 text-sm bg-white" />
            </div>
          </Card>
          {karigarSummary && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              {[['Gold With Karigar', fmt3(karigarSummary.goldWithKarigar)+' gm'], ['Avg Loss %', karigarSummary.avgLoss+'%'], ['Jobs Done', karigarSummary.jobsDone], ['Pending', karigarSummary.pending]].map(([l,v]) => (
                <div key={l} className="bg-white rounded-xl border border-[#D4A017]/20 p-4">
                  <p className="text-xs text-[#9E9890] uppercase tracking-wider">{l}</p>
                  <p className="text-lg font-bold text-[#1A1A1A] font-['DM_Sans'] mt-1 pro-nums">{v}</p>
                </div>
              ))}
            </div>
          )}
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-[#D4A017]/20">
                  {['Date','Job Card','Stage','Issued (gm)','Returned (gm)','Scrap (gm)','Net Loss','Loss %','Status'].map(h => (
                    <th key={h} className="py-3 px-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6B6560]">{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {karigarLedger.length === 0 ? (
                    <tr><td colSpan={9} className="py-10 text-center text-[#9E9890]">{karigarId ? 'No assignments' : 'Select a karigar'}</td></tr>
                  ) : karigarLedger.map((r,i) => (
                    <tr key={i} className={`border-b border-[#D4A017]/10 ${i%2===0?'bg-white':'bg-[#FFFDF9]'}`}>
                      <td className="py-2.5 px-3 text-[#6B6560] pro-nums">{fmtDate(r.date)}</td>
                      <td className="py-2.5 px-3 font-medium text-[#B8860B] pro-nums">{r.jobCode}</td>
                      <td className="py-2.5 px-3">{r.stage}</td>
                      <td className="py-2.5 px-3 pro-nums">{r.issued.toFixed(3)}</td>
                      <td className="py-2.5 px-3 pro-nums">{r.returned.toFixed(3)}</td>
                      <td className="py-2.5 px-3 pro-nums">{r.scrap.toFixed(3)}</td>
                      <td className="py-2.5 px-3 pro-nums">{r.loss}</td>
                      <td className="py-2.5 px-3 pro-nums"><span className={parseFloat(r.lossPct)>5?'text-red-600 font-semibold':parseFloat(r.lossPct)>2?'text-amber-600':'text-emerald-600'}>{r.lossPct}%</span></td>
                      <td className="py-2.5 px-3"><StatusBadge status={r.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {tab === 'outsourcing' && (
        <Card>
          <CardHeader title="Outsourcing Ledger" />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-[#D4A017]/20">
                {['Date','Challan','Vendor','Job','Work Type','Wt Sent','Wt Received','Diff','Charges','Payment'].map(h => (
                  <th key={h} className="py-3 px-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6B6560]">{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {outsourcing.length === 0 ? (
                  <tr><td colSpan={10} className="py-10 text-center text-[#9E9890]">No outsourcing records</td></tr>
                ) : outsourcing.map((o,i) => {
                  const j = jobs.find(j => j.id === o.jobId);
                  const diff = (parseFloat(o.weightReceived||0) - parseFloat(o.weightSent||0)).toFixed(3);
                  return (
                    <tr key={o.id||i} className={`border-b border-[#D4A017]/10 ${i%2===0?'bg-white':'bg-[#FFFDF9]'}`}>
                      <td className="py-2.5 px-3 text-[#6B6560] pro-nums">{fmtDate(o.dateSent)}</td>
                      <td className="py-2.5 px-3 font-medium text-[#B8860B] pro-nums">{o.challanNo}</td>
                      <td className="py-2.5 px-3">{o.vendorName}</td>
                      <td className="py-2.5 px-3 pro-nums">{j?.jobCode||'—'}</td>
                      <td className="py-2.5 px-3">{o.workType}</td>
                      <td className="py-2.5 px-3 pro-nums">{fmt3(o.weightSent)}</td>
                      <td className="py-2.5 px-3 pro-nums">{fmt3(o.weightReceived)}</td>
                      <td className="py-2.5 px-3 pro-nums"><span className={parseFloat(diff)<0?'text-red-600':'text-emerald-600'}>{diff}</span></td>
                      <td className="py-2.5 px-3 pro-nums">{fmtINR(o.finalCharges||o.estimatedCharges)}</td>
                      <td className="py-2.5 px-3"><StatusBadge status={o.paymentStatus||'Pending'} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

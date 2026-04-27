import React, { useState, useMemo } from 'react';
import { BarChart2, Printer, Briefcase, AlertCircle, TrendingUp, Layers, Users, Truck } from 'lucide-react';
import { getStore, KEYS } from '../utils/storage';
import { Card, CardHeader, GoldButton, StatusBadge, EmptyState } from '../components/UI';

const REPORTS = [
  { id: 'active_jobs', label: 'Active Jobs Summary', icon: Briefcase },
  { id: 'overdue_jobs', label: 'Overdue Jobs Report', icon: AlertCircle },
  { id: 'karigar_perf', label: 'Karigar Performance', icon: TrendingUp },
  { id: 'gold_movement', label: 'Gold Movement', icon: Layers },
  { id: 'outstanding_pay', label: 'Outstanding Payments', icon: Users },
  { id: 'outsourcing_pending', label: 'Outsourcing Pending', icon: Truck },
];

export default function Reports() {
  const [activeReport, setActiveReport] = useState('active_jobs');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const jobs = getStore(KEYS.JOBS);
  const assignments = getStore(KEYS.ASSIGNMENTS);
  const karigar = getStore(KEYS.KARIGAR);
  const parties = getStore(KEYS.PARTIES);
  const invoices = getStore(KEYS.INVOICES);
  const outsourcing = getStore(KEYS.OUTSOURCING);

  const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
  const fmt3 = v => parseFloat(v || 0).toFixed(3);
  const fmtINR = v => `₹${parseFloat(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  const isOverdue = (j) => j.expectedDelivery && new Date(j.expectedDelivery) < new Date() && j.status !== 'Delivered';

  const filterByDate = (dateField) => (item) => {
    if (!item[dateField]) return true;
    const d = new Date(item[dateField]);
    if (dateFrom && d < new Date(dateFrom)) return false;
    if (dateTo && d > new Date(dateTo)) return false;
    return true;
  };

  const renderReportContent = () => {
    switch (activeReport) {
      case 'active_jobs': {
        const active = jobs.filter(j => j.status !== 'Delivered' && j.status !== 'Draft').filter(filterByDate('dateReceived'));
        return (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-[#D4A017]/20">
                {['Job No', 'Party', 'Item', 'Gold Wt', 'Status', 'Date Received', 'Due Date'].map(h => <th key={h} className="py-3 px-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6B6560]">{h}</th>)}
              </tr></thead>
              <tbody>
                {active.map((j, i) => (
                  <tr key={j.id} className={`border-b border-[#D4A017]/10 ${i % 2 === 0 ? 'bg-white' : 'bg-[#FFFDF9]'}`}>
                    <td className="py-2.5 px-3 font-medium text-[#B8860B]">{j.jobCode}</td>
                    <td className="py-2.5 px-3">{j.partyName}</td>
                    <td className="py-2.5 px-3">{j.itemName}</td>
                    <td className="py-2.5 px-3">{fmt3(j.netGoldWeight)} gm</td>
                    <td className="py-2.5 px-3"><StatusBadge status={j.status} /></td>
                    <td className="py-2.5 px-3">{fmtDate(j.dateReceived)}</td>
                    <td className="py-2.5 px-3">{fmtDate(j.expectedDelivery)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      case 'overdue_jobs': {
        const overdue = jobs.filter(isOverdue).filter(filterByDate('expectedDelivery'));
        return (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-[#D4A017]/20">
                 {['Job No', 'Party', 'Item', 'Due Date', 'Days Overdue', 'Status', 'Current Stage'].map(h => <th key={h} className="py-3 px-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6B6560]">{h}</th>)}
              </tr></thead>
              <tbody>
                {overdue.map((j, i) => {
                  const days = Math.floor((new Date() - new Date(j.expectedDelivery)) / 86400000);
                  const activeAssign = assignments.filter(a => a.jobId === j.id && a.completionStatus !== 'Completed');
                  const stage = activeAssign.length > 0 ? activeAssign[0].stageName : 'Pending Assignment';
                  return (
                    <tr key={j.id} className={`border-b border-[#D4A017]/10 ${i % 2 === 0 ? 'bg-white' : 'bg-[#FFFDF9]'}`}>
                      <td className="py-2.5 px-3 font-medium text-[#B8860B]">{j.jobCode}</td>
                      <td className="py-2.5 px-3">{j.partyName}</td>
                      <td className="py-2.5 px-3">{j.itemName}</td>
                      <td className="py-2.5 px-3 text-red-600 font-medium">{fmtDate(j.expectedDelivery)}</td>
                      <td className="py-2.5 px-3 text-red-600">{days} days</td>
                      <td className="py-2.5 px-3"><StatusBadge status={j.status} /></td>
                      <td className="py-2.5 px-3">{stage}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        );
      }
      case 'karigar_perf': {
        const perf = karigar.map(k => {
           const kAssignments = assignments.filter(a => a.karigarId === k.id).filter(filterByDate('assignmentDate'));
           const completed = kAssignments.filter(a => a.completionStatus === 'Completed');
           const goldWith = kAssignments.filter(a => a.completionStatus !== 'Completed').reduce((s, a) => s + (parseFloat(a.goldIssued)||0) - (parseFloat(a.goldReturned)||0), 0);
           const totalIssued = completed.reduce((s, a) => s + (parseFloat(a.goldIssued)||0), 0);
           const totalReturned = completed.reduce((s, a) => s + (parseFloat(a.goldReturned)||0), 0);
           const totalScrap = completed.reduce((s, a) => s + (parseFloat(a.scrapReturned)||0), 0);
           const loss = totalIssued - totalReturned - totalScrap;
           const lossPct = totalIssued > 0 ? ((loss / totalIssued) * 100).toFixed(2) : '0.00';
           return { ...k, jobsDone: completed.length, goldWith, lossPct, totalIssued };
        }).filter(k => k.jobsDone > 0 || k.goldWith > 0);
        return (
          <div className="overflow-x-auto">
             <table className="w-full text-sm">
              <thead><tr className="border-b border-[#D4A017]/20">
                 {['Karigar Name', 'Type', 'Jobs Completed', 'Total Gold Handled', 'Current Gold Bal.', 'Avg Loss %'].map(h => <th key={h} className="py-3 px-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6B6560]">{h}</th>)}
              </tr></thead>
              <tbody>
                {perf.map((k, i) => (
                  <tr key={k.id} className={`border-b border-[#D4A017]/10 ${i % 2 === 0 ? 'bg-white' : 'bg-[#FFFDF9]'}`}>
                    <td className="py-2.5 px-3 font-medium text-[#1A1A1A]">{k.name}</td>
                    <td className="py-2.5 px-3">{k.type}</td>
                    <td className="py-2.5 px-3">{k.jobsDone}</td>
                    <td className="py-2.5 px-3">{fmt3(k.totalIssued)} gm</td>
                    <td className="py-2.5 px-3 font-medium text-[#B8860B]">{fmt3(k.goldWith)} gm</td>
                    <td className="py-2.5 px-3"><span className={parseFloat(k.lossPct) > 5 ? 'text-red-600 font-semibold' : 'text-emerald-600'}>{k.lossPct}%</span></td>
                  </tr>
                ))}
              </tbody>
             </table>
          </div>
        );
      }
      case 'gold_movement': {
        const movement = [];
        jobs.filter(filterByDate('dateReceived')).forEach(j => movement.push({ date: j.dateReceived, desc: `Received for ${j.jobCode}`, in: parseFloat(j.netGoldWeight), out: 0, ref: j.jobCode }));
        assignments.filter(filterByDate('assignmentDate')).forEach(a => {
            const j = jobs.find(x => x.id === a.jobId);
            movement.push({ date: a.assignmentDate, desc: `Issued to Karigar (${a.stageName})`, in: 0, out: parseFloat(a.goldIssued), ref: j?.jobCode });
        });
        assignments.filter(a => a.completionStatus === 'Completed').filter(filterByDate('completionDate')).forEach(a => {
             const j = jobs.find(x => x.id === a.jobId);
             movement.push({ date: a.completionDate, desc: `Returned from Karigar (${a.stageName})`, in: parseFloat(a.goldReturned), out: 0, ref: j?.jobCode });
             if (parseFloat(a.scrapReturned) > 0) {
                 movement.push({ date: a.completionDate, desc: `Scrap Returned (${a.stageName})`, in: parseFloat(a.scrapReturned), out: 0, ref: j?.jobCode });
             }
        });
        movement.sort((a, b) => new Date(b.date) - new Date(a.date));
        return (
          <div className="overflow-x-auto">
             <table className="w-full text-sm">
              <thead><tr className="border-b border-[#D4A017]/20">
                 {['Date', 'Reference', 'Description', 'Gold In (gm)', 'Gold Out (gm)'].map(h => <th key={h} className="py-3 px-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6B6560]">{h}</th>)}
              </tr></thead>
              <tbody>
                {movement.slice(0, 100).map((m, i) => (
                  <tr key={i} className={`border-b border-[#D4A017]/10 ${i % 2 === 0 ? 'bg-white' : 'bg-[#FFFDF9]'}`}>
                    <td className="py-2.5 px-3 text-[#6B6560]">{fmtDate(m.date)}</td>
                    <td className="py-2.5 px-3 font-medium text-[#B8860B]">{m.ref}</td>
                    <td className="py-2.5 px-3">{m.desc}</td>
                    <td className="py-2.5 px-3 text-emerald-600">{m.in > 0 ? fmt3(m.in) : '—'}</td>
                    <td className="py-2.5 px-3 text-red-600">{m.out > 0 ? fmt3(m.out) : '—'}</td>
                  </tr>
                ))}
              </tbody>
             </table>
          </div>
        );
      }
      case 'outstanding_pay': {
         const out = parties.map(p => {
            const pInv = invoices.filter(i => i.partyId === p.id).filter(filterByDate('invoiceDate'));
            const billed = pInv.reduce((s, i) => s + (parseFloat(i.grossTotal)||0), 0);
            const paid = pInv.reduce((s, i) => s + (parseFloat(i.amountCollected)||0), 0);
            return { ...p, billed, paid, balance: billed - paid };
         }).filter(p => p.balance > 0).sort((a,b) => b.balance - a.balance);
         return (
          <div className="overflow-x-auto">
             <table className="w-full text-sm">
              <thead><tr className="border-b border-[#D4A017]/20">
                 {['Party Name', 'Phone', 'Total Billed', 'Total Paid', 'Outstanding Balance'].map(h => <th key={h} className="py-3 px-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6B6560]">{h}</th>)}
              </tr></thead>
              <tbody>
                {out.map((p, i) => (
                  <tr key={p.id} className={`border-b border-[#D4A017]/10 ${i % 2 === 0 ? 'bg-white' : 'bg-[#FFFDF9]'}`}>
                    <td className="py-2.5 px-3 font-medium text-[#1A1A1A]">{p.name}</td>
                    <td className="py-2.5 px-3">{p.phone}</td>
                    <td className="py-2.5 px-3">{fmtINR(p.billed)}</td>
                    <td className="py-2.5 px-3">{fmtINR(p.paid)}</td>
                    <td className="py-2.5 px-3 font-bold text-red-600">{fmtINR(p.balance)}</td>
                  </tr>
                ))}
              </tbody>
             </table>
          </div>
         );
      }
      case 'outsourcing_pending': {
         const pendingOut = outsourcing.filter(o => o.status === 'Sent').filter(filterByDate('dateSent'));
         return (
          <div className="overflow-x-auto">
             <table className="w-full text-sm">
              <thead><tr className="border-b border-[#D4A017]/20">
                 {['Challan No', 'Vendor', 'Job No', 'Work Type', 'Date Sent', 'Expected Return', 'Wt Sent'].map(h => <th key={h} className="py-3 px-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6B6560]">{h}</th>)}
              </tr></thead>
              <tbody>
                {pendingOut.map((o, i) => {
                  const j = jobs.find(x => x.id === o.jobId);
                  const overdue = o.expectedReturn && new Date(o.expectedReturn) < new Date();
                  return (
                  <tr key={o.id} className={`border-b border-[#D4A017]/10 ${i % 2 === 0 ? 'bg-white' : 'bg-[#FFFDF9]'}`}>
                    <td className="py-2.5 px-3 font-medium text-[#B8860B]">{o.challanNo}</td>
                    <td className="py-2.5 px-3">{o.vendorName}</td>
                    <td className="py-2.5 px-3">{j?.jobCode}</td>
                    <td className="py-2.5 px-3">{o.workType}</td>
                    <td className="py-2.5 px-3">{fmtDate(o.dateSent)}</td>
                    <td className={`py-2.5 px-3 ${overdue ? 'text-red-600 font-medium' : ''}`}>{fmtDate(o.expectedReturn)}</td>
                    <td className="py-2.5 px-3">{fmt3(o.weightSent)} gm</td>
                  </tr>
                )})}
              </tbody>
             </table>
          </div>
         );
      }
      default: return null;
    }
  };

  const activeRepObj = REPORTS.find(r => r.id === activeReport);
  const ActiveIcon = activeRepObj?.icon || BarChart2;

  return (
    <div className="fade-in flex flex-col h-[calc(100vh-2rem)]">
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div>
          <h1 className="text-3xl font-bold text-[#1A1A1A] font-['Cormorant_Garamond']">Reports</h1>
          <p className="text-sm text-[#6B6560] mt-1">Analytics and business intelligence</p>
        </div>
        <GoldButton variant="outline" onClick={() => window.print()}><Printer size={16} /> Print Report</GoldButton>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-0">
        <Card className="w-full lg:w-64 shrink-0 flex flex-col overflow-y-auto">
           <div className="p-4 border-b border-[#D4A017]/20 font-semibold text-[#1A1A1A]">Available Reports</div>
           <div className="p-2 flex flex-col gap-1">
              {REPORTS.map(r => {
                 const Icon = r.icon;
                 return (
                   <button key={r.id} onClick={() => setActiveReport(r.id)}
                     className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium cursor-pointer ${activeReport === r.id ? 'bg-[#B8860B] text-white' : 'text-[#6B6560] hover:bg-[#FDF8F0] hover:text-[#B8860B]'}`}>
                     <Icon size={18} /> {r.label}
                   </button>
                 );
              })}
           </div>
        </Card>

        <Card className="flex-1 flex flex-col overflow-hidden">
           <div className="p-4 border-b border-[#D4A017]/20 flex flex-wrap items-center justify-between gap-4 shrink-0 bg-[#FDF8F0]/50">
               <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg border border-[#D4A017]/20"><ActiveIcon size={20} className="text-[#B8860B]" /></div>
                  <h2 className="text-lg font-bold font-['Cormorant_Garamond'] text-[#1A1A1A]">{activeRepObj?.label}</h2>
               </div>
               <div className="flex items-center gap-2">
                 <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="px-3 py-1.5 rounded-lg border border-[#D4A017]/40 text-sm bg-white" />
                 <span className="text-[#9E9890]">to</span>
                 <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="px-3 py-1.5 rounded-lg border border-[#D4A017]/40 text-sm bg-white" />
               </div>
           </div>
           <div className="flex-1 overflow-y-auto p-4 print-area">
              {renderReportContent()}
           </div>
        </Card>
      </div>
    </div>
  );
}

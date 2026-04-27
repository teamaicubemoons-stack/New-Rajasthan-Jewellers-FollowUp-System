import React, { useState, useMemo } from 'react';
import { Search, Eye, Edit2, Printer, Clock, AlertTriangle, ClipboardList } from 'lucide-react';
import { getStore, KEYS } from '../utils/storage';
import { Card, StatusBadge, GoldButton, EmptyState, GoldSelect, GoldDatePicker } from '../components/UI';
import { ChevronUp, ChevronDown } from 'lucide-react';

const STATUSES = ['All','Draft','Received - Pending Assignment','In Process','Outsourced','Ready for Delivery','Delivered'];

export default function JobTracker({ onNavigate, onEditJob, pushSubHistory, clearSubHistory }) {
  const [jobs, setJobs] = useState(() => getStore(KEYS.JOBS));
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterKarigar, setFilterKarigar] = useState('');
  const [filterParty, setFilterParty] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortKey, setSortKey] = useState('dateReceived');
  const [sortDir, setSortDir] = useState('desc');
  const [selectedJob, setSelectedJob] = useState(null);

  const karigar = getStore(KEYS.KARIGAR);
  const assignments = getStore(KEYS.ASSIGNMENTS);
  const parties = getStore(KEYS.PARTIES);

  const getKarigarName = (jobId) => {
    const a = assignments.filter(a => a.jobId === jobId && a.completionStatus !== 'Completed');
    if (!a.length) return '—';
    const k = karigar.find(k => k.id === a[0].karigarId);
    return k ? k.name : '—';
  };

  const getDaysElapsed = (dateStr) => {
    if (!dateStr) return 0;
    return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
  };

  const isOverdue = (j) => j.expectedDelivery && new Date(j.expectedDelivery) < new Date() && j.status !== 'Delivered';
  const isDueToday = (j) => j.expectedDelivery && new Date(j.expectedDelivery).toDateString() === new Date().toDateString();

  const filtered = useMemo(() => {
    return jobs
      .filter(j => {
        if (filterStatus !== 'All' && j.status !== filterStatus) return false;
        if (filterParty && j.partyId !== filterParty) return false;
        if (search && !j.jobCode?.toLowerCase().includes(search.toLowerCase()) && !j.partyName?.toLowerCase().includes(search.toLowerCase())) return false;
        if (dateFrom && new Date(j.dateReceived) < new Date(dateFrom)) return false;
        if (dateTo && new Date(j.dateReceived) > new Date(dateTo)) return false;
        return true;
      })
      .sort((a, b) => {
        const va = a[sortKey] || ''; const vb = b[sortKey] || '';
        return sortDir === 'asc' ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
      });
  }, [jobs, filterStatus, filterParty, search, dateFrom, dateTo, sortKey, sortDir]);

  const handleSort = (k) => { if (sortKey === k) setSortDir(d => d === 'asc' ? 'desc' : 'asc'); else { setSortKey(k); setSortDir('asc'); } };
  const SortIcon = ({ k }) => (
    <span className="inline-flex flex-col ml-1">
      <ChevronUp size={10} className={sortKey === k && sortDir === 'asc' ? 'text-[#B8860B]' : 'text-[#D4A017]/40'} />
      <ChevronDown size={10} className={sortKey === k && sortDir === 'desc' ? 'text-[#B8860B]' : 'text-[#D4A017]/40'} />
    </span>
  );

  const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }) : '—';
  const fmt3 = v => parseFloat(v||0).toFixed(3);

  if (selectedJob) {
    const job = selectedJob;
    const jobAssignments = assignments.filter(a => a.jobId === job.id);
    return (
      <div className="fade-in max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => { setSelectedJob(null); clearSubHistory(); }} className="text-[#B8860B] text-sm cursor-pointer">Job Tracker</button>
          <span className="text-[#9E9890]">/</span>
          <span className="text-sm font-medium text-[#1A1A1A]">{job.jobCode}</span>
        </div>
        <Card className="mb-4">
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold font-['Cormorant_Garamond'] text-[#1A1A1A]">{job.jobCode}</h2>
                <p className="text-[#6B6560] text-sm mt-1">{job.itemName} — {job.itemCategory}</p>
              </div>
              <StatusBadge status={job.status} />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              {[
                ['Party', job.partyName], ['Phone', job.partyPhone],
                ['Date Received', fmtDate(job.dateReceived)], ['Expected Delivery', fmtDate(job.expectedDelivery)],
                ['Gold Type', `${job.goldType} (${job.purity}%)`], ['Net Gold Weight', `${fmt3(job.netGoldWeight)} gm`],
                ['Finishing', job.finishing], ['Priority', job.priority],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-xs text-[#9E9890] uppercase tracking-wider">{label}</p>
                  <p className="font-medium text-[#1A1A1A] mt-0.5">{value || '—'}</p>
                </div>
              ))}
            </div>
            {job.additionalWork?.length > 0 && (
              <div className="mt-4">
                <p className="text-xs text-[#9E9890] uppercase tracking-wider mb-2">Additional Work</p>
                <div className="flex flex-wrap gap-2">{job.additionalWork.map(w => <span key={w} className="px-2 py-1 rounded bg-[#FDF8F0] border border-[#D4A017]/20 text-xs text-[#B8860B]">{w}</span>)}</div>
              </div>
            )}
          </div>
        </Card>

        {/* Stage Timeline */}
        <Card>
          <div className="px-6 py-4 border-b border-[#D4A017]/20">
            <h3 className="text-lg font-semibold font-['Cormorant_Garamond'] text-[#1A1A1A]">Process Timeline</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#D4A017]/20">
                  {['Stage','Karigar','Date Issued','Weight In (gm)','Date Returned','Weight Out (gm)','Scrap (gm)','Loss (gm)','Loss %','Status'].map(h => (
                    <th key={h} className="py-3 px-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6B6560]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {jobAssignments.length === 0 ? (
                  <tr><td colSpan={10} className="py-8 text-center text-[#9E9890]">No stages recorded yet</td></tr>
                ) : jobAssignments.map((a, i) => {
                  const k = karigar.find(k => k.id === a.karigarId);
                  const issued = parseFloat(a.goldIssued)||0;
                  const returned = parseFloat(a.goldReturned)||0;
                  const scrap = parseFloat(a.scrapReturned)||0;
                  const loss = issued - returned - scrap;
                  const lossPct = issued > 0 ? ((loss / issued) * 100).toFixed(2) : '0.00';
                  return (
                    <tr key={a.id || i} className={`border-b border-[#D4A017]/10 ${i%2===0?'bg-white':'bg-[#FFFDF9]'}`}>
                      <td className="py-3 px-3 font-medium text-[#1A1A1A]">{a.stageName}</td>
                      <td className="py-3 px-3">{k?.name || '—'}</td>
                      <td className="py-3 px-3 text-[#6B6560]">{fmtDate(a.assignmentDate)}</td>
                      <td className="py-3 px-3">{fmt3(a.goldIssued)}</td>
                      <td className="py-3 px-3 text-[#6B6560]">{fmtDate(a.completionDate)}</td>
                      <td className="py-3 px-3">{fmt3(a.goldReturned)}</td>
                      <td className="py-3 px-3">{fmt3(a.scrapReturned)}</td>
                      <td className="py-3 px-3">{loss.toFixed(3)}</td>
                      <td className="py-3 px-3">
                        <span className={parseFloat(lossPct) > 5 ? 'text-red-600 font-semibold' : parseFloat(lossPct) > 2 ? 'text-amber-600' : 'text-emerald-600'}>
                          {lossPct}%
                        </span>
                      </td>
                      <td className="py-3 px-3"><StatusBadge status={a.completionStatus || 'Pending'} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
        <div className="flex justify-end mt-4 gap-3">
          <GoldButton variant="outline" onClick={() => { if (onEditJob) onEditJob(job.id); }}>
            <Edit2 size={16} /> Edit Job
          </GoldButton>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-[#1A1A1A] font-['Cormorant_Garamond']">Job Tracker</h1>
          <p className="text-sm text-[#6B6560] mt-1">{jobs.length} total jobs</p>
        </div>
        <GoldButton onClick={() => onNavigate('new-job')}><ClipboardList size={16} /> New Job</GoldButton>
      </div>

      <Card>
        <div className="p-4 border-b border-[#D4A017]/20 bg-[#FFFDF9]/50">
          <div className="flex flex-wrap items-center gap-3">
            {/* Search - Flexible width */}
            <div className="relative flex-1 min-w-[200px]">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9E9890]"><Search size={16} /></span>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search Jobs..." className="w-full pl-9 pr-3 h-10 rounded-lg border border-[#D4A017]/30 text-sm bg-white focus:ring-2 focus:ring-[#D4A017]/10" />
            </div>

            {/* Selects - Consistent width */}
            <div className="flex gap-3 w-full sm:w-auto">
              <div className="flex-1 sm:w-40 lg:w-48">
                <GoldSelect value={filterStatus} onChange={e => setFilterStatus(e.target.value)} placeholder="Status" className="h-10">
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </GoldSelect>
              </div>
              <div className="flex-1 sm:w-40 lg:w-48">
                <GoldSelect value={filterParty} onChange={e => setFilterParty(e.target.value)} placeholder="Party" className="h-10">
                  <option value="">All Parties</option>
                  {parties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </GoldSelect>
              </div>
            </div>

            {/* Dates */}
            <div className="flex gap-3 w-full sm:w-auto items-center">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-[#B8860B] tracking-wider shrink-0">From</span>
                <GoldDatePicker value={dateFrom} onChange={e => setDateFrom(e.target.value)} placeholder="DD-MM-YYYY" className="w-full sm:w-36" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-[#B8860B] tracking-wider shrink-0">To</span>
                <GoldDatePicker value={dateTo} onChange={e => setDateTo(e.target.value)} placeholder="DD-MM-YYYY" className="w-full sm:w-36" />
              </div>
            </div>

            {/* Reset */}
            <GoldButton variant="ghost" size="sm" onClick={() => { setSearch(''); setFilterStatus('All'); setFilterParty(''); setDateFrom(''); setDateTo(''); }} className="h-10 text-[#9E9890] hover:text-[#B8860B] px-2">
              Reset
            </GoldButton>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No jobs found" message="Adjust your filters or create a new job." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-['DM_Sans']">
              <thead>
                <tr className="border-b border-[#D4A017]/20">
                  {[
                    { k:'jobCode', l:'Job Card No' },
                    { k:'partyName', l:'Party' },
                    { k:'itemName', l:'Item' },
                    { k:'netGoldWeight', l:'Gold (gm)' },
                    { k:'karigar', l:'Karigar' },
                    { k:'status', l:'Status' },
                    { k:'daysElapsed', l:'Days' },
                    { k:'expectedDelivery', l:'Due Date' },
                    { k:'actions', l:'Actions' },
                  ].map(col => (
                    <th key={col.k} onClick={() => col.k !== 'actions' && col.k !== 'karigar' && handleSort(col.k)}
                      className={`py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider text-[#6B6560] ${col.k !== 'actions' ? 'cursor-pointer hover:text-[#B8860B]' : ''}`}>
                      {col.l}{col.k !== 'actions' && col.k !== 'karigar' && col.k !== 'daysElapsed' && <SortIcon k={col.k} />}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((j, i) => {
                  const overdue = isOverdue(j);
                  const dueToday = isDueToday(j);
                  const rowBg = overdue ? 'bg-red-50' : dueToday ? 'bg-amber-50' : i%2===0 ? 'bg-white' : 'bg-[#FFFDF9]';
                  return (
                    <tr key={j.id} className={`border-b border-[#D4A017]/10 hover:brightness-95 transition-all ${rowBg}`}>
                      <td className="py-3 px-4 font-medium text-[#B8860B]">{j.jobCode}</td>
                      <td className="py-3 px-4">{j.partyName || '—'}</td>
                      <td className="py-3 px-4 max-w-[120px] truncate">{j.itemName || '—'}</td>
                      <td className="py-3 px-4">{fmt3(j.netGoldWeight)}</td>
                      <td className="py-3 px-4">{getKarigarName(j.id)}</td>
                      <td className="py-3 px-4"><StatusBadge status={j.status} /></td>
                      <td className="py-3 px-4">
                        <span className="flex items-center gap-1">
                          {overdue && <AlertTriangle size={14} className="text-red-500" />}
                          {getDaysElapsed(j.dateReceived)}d
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#6B6560]">{fmtDate(j.expectedDelivery)}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => { setSelectedJob(j); pushSubHistory('Job Tracker', () => setSelectedJob(null)); }} className="text-[#B8860B] hover:text-[#9a7009] cursor-pointer" title="View"><Eye size={16} /></button>
                          <button onClick={() => onEditJob && onEditJob(j.id)} className="text-[#6B6560] hover:text-[#1A1A1A] cursor-pointer" title="Edit"><Edit2 size={16} /></button>
                          <button onClick={() => window.print()} className="text-[#6B6560] hover:text-[#1A1A1A] cursor-pointer" title="Print"><Printer size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

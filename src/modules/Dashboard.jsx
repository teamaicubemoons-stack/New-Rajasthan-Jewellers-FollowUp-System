import React, { useMemo } from 'react';
import { Briefcase, Clock, Hammer, PackageCheck, Layers, IndianRupee, Plus, UserPlus, ClipboardCheck, Eye } from 'lucide-react';
import { getStore, KEYS } from '../utils/storage';
import { StatCard, Card, CardHeader, StatusBadge, GoldButton } from '../components/UI';

export default function Dashboard({ onNavigate }) {
  const jobs = getStore(KEYS.JOBS);
  const deliveries = getStore(KEYS.DELIVERIES);
  const assignments = getStore(KEYS.ASSIGNMENTS);
  const invoices = getStore(KEYS.INVOICES);
  const karigar = getStore(KEYS.KARIGAR);

  const stats = useMemo(() => {
    const activeJobs = jobs.filter(j => j.status !== 'Delivered' && j.status !== 'Draft');
    const pendingAssignment = jobs.filter(j => j.status === 'Received - Pending Assignment');
    const inProcess = jobs.filter(j => j.status === 'In Process');
    const readyDelivery = jobs.filter(j => j.status === 'Ready for Delivery');

    const goldInProcess = activeJobs.reduce((sum, j) => sum + (parseFloat(j.netGoldWeight) || 0), 0);

    const totalBilled = invoices.reduce((sum, inv) => sum + (parseFloat(inv.netDue) || 0), 0);
    const totalPaid = invoices.reduce((sum, inv) => sum + (parseFloat(inv.amountCollected) || 0), 0);
    const outstanding = totalBilled - totalPaid;

    return { activeJobs, pendingAssignment, inProcess, readyDelivery, goldInProcess, outstanding };
  }, [jobs, deliveries, invoices]);

  const recentJobs = useMemo(() => {
    return [...jobs]
      .sort((a, b) => new Date(b.dateReceived) - new Date(a.dateReceived))
      .slice(0, 10);
  }, [jobs]);

  const karigarGold = useMemo(() => {
    return karigar.filter(k => k.status === 'Active').map(k => {
      const openAssignments = assignments.filter(a => a.karigarId === k.id && a.completionStatus !== 'Completed');
      const goldWithKarigar = openAssignments.reduce((sum, a) => sum + (parseFloat(a.goldIssued) || 0), 0);
      const goldReturned = openAssignments.reduce((sum, a) => sum + (parseFloat(a.goldReturned) || 0), 0);
      return { ...k, openJobs: openAssignments.length, goldBalance: goldWithKarigar - goldReturned };
    }).filter(k => k.openJobs > 0);
  }, [karigar, assignments]);

  const fmt3 = v => parseFloat(v || 0).toFixed(3);
  const fmtINR = v => `₹${parseFloat(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  return (
    <div className="fade-in">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[#1A1A1A] font-['Cormorant_Garamond']">Dashboard</h1>
        <p className="text-sm text-[#6B6560] mt-1">Overview of manufacturing operations</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-6">
        <StatCard icon={Briefcase} label="Total Active Jobs" value={stats.activeJobs.length} />
        <StatCard icon={Clock} label="Pending Assignment" value={stats.pendingAssignment.length} color="#D97706" />
        <StatCard icon={Hammer} label="Jobs In Process" value={stats.inProcess.length} color="#2563EB" />
        <StatCard icon={PackageCheck} label="Ready for Delivery" value={stats.readyDelivery.length} color="#059669" />
        <StatCard icon={Layers} label="Gold In Process" value={`${fmt3(stats.goldInProcess)} gm`} />
        <StatCard icon={IndianRupee} label="Outstanding Payments" value={fmtINR(stats.outstanding)} color="#DC2626" />
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3 mb-6">
        <GoldButton onClick={() => onNavigate('new-job')}>
          <Plus size={16} /> New Job
        </GoldButton>
        <GoldButton variant="outline" onClick={() => onNavigate('assignment')}>
          <UserPlus size={16} /> Assign Karigar
        </GoldButton>
        <GoldButton variant="outline" onClick={() => onNavigate('delivery')}>
          <ClipboardCheck size={16} /> Record Output
        </GoldButton>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Recent Jobs */}
        <div className="xl:col-span-2">
          <Card>
            <CardHeader title="Recent Jobs" subtitle="Last 10 job entries" />
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-['DM_Sans']">
                <thead>
                  <tr className="border-b border-[#D4A017]/20">
                    {['Job Card No', 'Party', 'Item', 'Gold (gm)', 'Status', 'Date'].map(h => (
                      <th key={h} className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider text-[#6B6560]">{h}</th>
                    ))}
                    <th className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider text-[#6B6560]">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentJobs.length === 0 ? (
                    <tr><td colSpan={7} className="py-10 text-center text-[#9E9890]">No jobs recorded yet</td></tr>
                  ) : recentJobs.map((j, i) => (
                    <tr key={j.id} className={`border-b border-[#D4A017]/10 hover:bg-[#FDF8F0] transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-[#FFFDF9]'}`}>
                      <td className="py-3 px-4 font-medium text-[#B8860B] pro-nums">{j.jobCode}</td>
                      <td className="py-3 px-4 text-[#2C2C2C]">{j.partyName || '—'}</td>
                      <td className="py-3 px-4 text-[#2C2C2C] max-w-[120px] truncate">{j.itemName || '—'}</td>
                      <td className="py-3 px-4 text-[#2C2C2C] pro-nums">{fmt3(j.netGoldWeight)}</td>
                      <td className="py-3 px-4"><StatusBadge status={j.status} /></td>
                      <td className="py-3 px-4 text-[#6B6560] pro-nums">{fmtDate(j.dateReceived)}</td>
                      <td className="py-3 px-4">
                        <button onClick={() => onNavigate('job-tracker')} className="text-[#B8860B] hover:text-[#9a7009] cursor-pointer">
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Karigar Gold Summary */}
        <div>
          <Card>
            <CardHeader title="Karigar Work Pending" />
            <div className="divide-y divide-[#D4A017]/10">
              {karigarGold.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#9E9890]">No pending karigar work</div>
              ) : karigarGold.map(k => (
                <div key={k.id} className="px-4 py-3 flex items-center justify-between hover:bg-[#FDF8F0] transition-colors">
                  <div>
                    <p className="text-sm font-medium text-[#1A1A1A]">{k.name}</p>
                    <p className="text-xs text-[#6B6560]">{k.openJobs} job{k.openJobs !== 1 ? 's' : ''}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[#B8860B] pro-nums">{fmt3(k.goldBalance)} gm</p>
                    <p className="text-xs text-[#9E9890]">gold balance</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

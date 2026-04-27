import React, { useState, useEffect } from 'react';
import { Send, CheckCircle, AlertTriangle, Plus, Trash2, UserCog } from 'lucide-react';
import { getStore, setStore, KEYS, getSettings } from '../utils/storage';
import { Card, CardHeader, GoldButton, GoldInput, GoldSelect, GoldTextarea, SectionTitle, StatusBadge } from '../components/UI';
import { useToast } from '../components/Toast';

const STAGES = ['Casting','Filing','Soldering','Setting','Polishing','Finishing','QC','Custom'];
const today = () => new Date().toISOString().slice(0,10);

export default function KarigarAssignment() {
  const { addToast } = useToast();
  const settings = getSettings();
  const [tab, setTab] = useState('assign'); // assign | complete
  const jobs = getStore(KEYS.JOBS).filter(j => j.status !== 'Delivered' && j.status !== 'Draft');
  const karigar = getStore(KEYS.KARIGAR).filter(k => k.status === 'Active');
  const [assignments, setAssignments] = useState(() => getStore(KEYS.ASSIGNMENTS));

  // Assignment form
  const [aForm, setAForm] = useState({
    jobId:'', karigarId:'', stageName:'Casting', customStage:'',
    assignmentDate: today(), expectedCompletion:'', goldIssued:'', goldForm:'Bar',
    materials:[], issueNotes:'', completionStatus:'Pending',
    goldReturned:'', scrapReturned:'', completionDate:'', quality:'Passed', completionNotes:''
  });
  const [aErrors, setAErrors] = useState({});

  // Completion form
  const [cForm, setCForm] = useState({ assignmentId:'', completionDate: today(), goldReturned:'', scrapReturned:'', quality:'Passed', notes:'' });
  const [cErrors, setCErrors] = useState({});
  const [warning, setWarning] = useState('');

  const af = (k,v) => setAForm(p => ({ ...p, [k]: v }));
  const cf = (k,v) => setCForm(p => ({ ...p, [k]: v }));

  const persist = (data) => { setAssignments(data); setStore(KEYS.ASSIGNMENTS, data); };

  const getJob = (id) => jobs.find(j => j.id === id);

  const addMat = () => setAForm(p => ({ ...p, materials: [...p.materials, { id: Date.now(), type:'Stone', desc:'', qty:'', weight:'' }] }));
  const updMat = (i, k, v) => setAForm(p => ({ ...p, materials: p.materials.map((m, idx) => idx === i ? { ...m, [k]: v } : m) }));
  const delMat = (i) => setAForm(p => ({ ...p, materials: p.materials.filter((_,idx) => idx !== i) }));

  const validateAssign = () => {
    const e = {};
    if (!aForm.jobId) e.jobId = 'Job required';
    if (!aForm.karigarId) e.karigarId = 'Karigar required';
    if (!aForm.goldIssued) e.goldIssued = 'Gold weight required';
    setAErrors(e); return !Object.keys(e).length;
  };

  const handleAssign = () => {
    if (!validateAssign()) return;
    const stage = aForm.stageName === 'Custom' ? aForm.customStage : aForm.stageName;
    const newAssignment = {
      ...aForm, id: Date.now().toString(), stageName: stage,
      createdAt: new Date().toISOString(), completionStatus: 'Pending',
      goldReturned:'', scrapReturned:'', completionDate:'', quality:'', completionNotes:''
    };
    const updated = [...assignments, newAssignment];
    persist(updated);
    // Update job status
    const allJobs = getStore(KEYS.JOBS);
    setStore(KEYS.JOBS, allJobs.map(j => j.id === aForm.jobId ? { ...j, status: 'In Process' } : j));
    addToast('Gold issued and karigar assigned', 'success');
    setAForm(p => ({ ...p, jobId:'', karigarId:'', goldIssued:'', materials:[], issueNotes:'' }));
  };

  const checkLossWarning = (stageN, lossPct) => {
    const thresholds = settings.lossThresholds || {};
    const threshold = thresholds[stageN];
    if (threshold && parseFloat(lossPct) > threshold) {
      setWarning(`Loss of ${lossPct}% exceeds standard ${threshold}% for ${stageN}`);
    } else setWarning('');
  };

  const selectedAssignment = assignments.find(a => a.id === cForm.assignmentId);
  const goldIssued = parseFloat(selectedAssignment?.goldIssued)||0;
  const goldRet = parseFloat(cForm.goldReturned)||0;
  const scrapRet = parseFloat(cForm.scrapReturned)||0;
  const netLoss = goldIssued - goldRet - scrapRet;
  const lossPct = goldIssued > 0 ? ((netLoss / goldIssued)*100).toFixed(2) : '0.00';

  useEffect(() => {
    if (selectedAssignment) checkLossWarning(selectedAssignment.stageName, lossPct);
  }, [cForm.goldReturned, cForm.scrapReturned, cForm.assignmentId]);

  const handleComplete = () => {
    if (!cForm.assignmentId) { setCErrors({ assignmentId: 'Select assignment' }); return; }
    const updated = assignments.map(a => a.id === cForm.assignmentId ? {
      ...a, goldReturned: cForm.goldReturned, scrapReturned: cForm.scrapReturned,
      completionDate: cForm.completionDate, quality: cForm.quality,
      completionNotes: cForm.notes, completionStatus: 'Completed'
    } : a);
    persist(updated);
    addToast('Stage completion recorded', 'success');
    setCForm({ assignmentId:'', completionDate: today(), goldReturned:'', scrapReturned:'', quality:'Passed', notes:'' });
    setWarning('');
  };

  const pendingAssignments = assignments.filter(a => a.completionStatus !== 'Completed');

  return (
    <div className="fade-in max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[#1A1A1A] font-['Cormorant_Garamond']">Karigar Assignment & Process</h1>
        <p className="text-sm text-[#6B6560] mt-1">Issue gold and track manufacturing stages</p>
      </div>

      <div className="flex gap-2 mb-6">
        {[['assign','Issue & Assign'],['complete','Record Completion']].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${tab === id ? 'bg-[#B8860B] text-white' : 'bg-white border border-[#D4A017]/40 text-[#6B6560] hover:text-[#B8860B]'}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'assign' && (
        <Card>
          <CardHeader title="Issue Gold & Assign Karigar" />
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <GoldSelect label="Job Card *" value={aForm.jobId} onChange={e => af('jobId', e.target.value)} error={aErrors.jobId}>
              <option value="">— Select Job —</option>
              {jobs.map(j => <option key={j.id} value={j.id}>{j.jobCode} — {j.partyName} ({j.itemName})</option>)}
            </GoldSelect>
            {aForm.jobId && (() => {
              const j = getJob(aForm.jobId);
              return j ? (
                <div className="bg-[#FDF8F0] rounded-lg p-3 text-sm">
                  <p className="font-medium text-[#1A1A1A]">{j.itemName}</p>
                  <p className="text-[#6B6560]">Gold: {parseFloat(j.netGoldWeight||0).toFixed(3)} gm — {j.goldType}</p>
                  <StatusBadge status={j.status} />
                </div>
              ) : null;
            })()}
            <GoldSelect label="Karigar *" value={aForm.karigarId} onChange={e => af('karigarId', e.target.value)} error={aErrors.karigarId}>
              <option value="">— Select Karigar —</option>
              {karigar.map(k => <option key={k.id} value={k.id}>{k.name} ({k.karigarCode}) — {k.type}</option>)}
            </GoldSelect>
            <GoldSelect label="Stage" value={aForm.stageName} onChange={e => af('stageName', e.target.value)}>
              {STAGES.map(s => <option key={s}>{s}</option>)}
            </GoldSelect>
            {aForm.stageName === 'Custom' && (
              <GoldInput label="Custom Stage Name" value={aForm.customStage} onChange={e => af('customStage', e.target.value)} />
            )}
            <GoldInput label="Assignment Date" type="date" value={aForm.assignmentDate} onChange={e => af('assignmentDate', e.target.value)} />
            <GoldInput label="Expected Completion" type="date" value={aForm.expectedCompletion} onChange={e => af('expectedCompletion', e.target.value)} />
            <GoldInput label="Gold Issued (gm) *" type="number" step="0.001" value={aForm.goldIssued} onChange={e => af('goldIssued', e.target.value)} error={aErrors.goldIssued} />
            <GoldSelect label="Gold Form" value={aForm.goldForm} onChange={e => af('goldForm', e.target.value)}>
              {['Bar','Tukda','Wire','Mixed'].map(f => <option key={f}>{f}</option>)}
            </GoldSelect>
            <div className="col-span-2">
              <GoldTextarea label="Issue Notes" value={aForm.issueNotes} onChange={e => af('issueNotes', e.target.value)} rows={2} />
            </div>
            <div className="col-span-2">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">Materials Sent</p>
                <GoldButton size="sm" variant="outline" onClick={addMat}><Plus size={14} /> Add</GoldButton>
              </div>
              {aForm.materials.map((m, i) => (
                <div key={m.id || i} className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2 p-3 sm:p-0 border border-[#D4A017]/20 sm:border-0 rounded-lg">
                  <input value={m.type} onChange={e => updMat(i,'type',e.target.value)} placeholder="Type" className="px-2 py-2 rounded-lg border border-[#D4A017]/40 text-sm bg-white" />
                  <input value={m.desc} onChange={e => updMat(i,'desc',e.target.value)} placeholder="Description" className="px-2 py-2 rounded-lg border border-[#D4A017]/40 text-sm bg-white" />
                  <input value={m.qty} onChange={e => updMat(i,'qty',e.target.value)} placeholder="Qty" type="number" className="px-2 py-2 rounded-lg border border-[#D4A017]/40 text-sm bg-white" />
                  <button onClick={() => delMat(i)} className="flex items-center justify-center text-red-400 hover:text-red-600 cursor-pointer py-2 sm:py-0"><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-end px-6 py-4 border-t border-[#D4A017]/20">
            <GoldButton onClick={handleAssign}><Send size={16} /> Issue & Assign</GoldButton>
          </div>
        </Card>
      )}

      {tab === 'complete' && (
        <Card>
          <CardHeader title="Record Stage Completion" />
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <GoldSelect label="Select Assignment *" value={cForm.assignmentId} onChange={e => cf('assignmentId', e.target.value)} error={cErrors.assignmentId}>
              <option value="">— Select Pending Assignment —</option>
              {pendingAssignments.map(a => {
                const j = getStore(KEYS.JOBS).find(j => j.id === a.jobId);
                const k = karigar.find(k => k.id === a.karigarId);
                return <option key={a.id} value={a.id}>{j?.jobCode} — {a.stageName} — {k?.name}</option>;
              })}
            </GoldSelect>
            {selectedAssignment && (
              <div className="bg-[#FDF8F0] rounded-lg p-3 text-sm">
                <p className="text-[#6B6560]">Gold Issued: <span className="font-semibold text-[#1A1A1A]">{parseFloat(selectedAssignment.goldIssued||0).toFixed(3)} gm</span></p>
                <p className="text-[#6B6560]">Stage: <span className="font-semibold">{selectedAssignment.stageName}</span></p>
              </div>
            )}
            <GoldInput label="Completion Date" type="date" value={cForm.completionDate} onChange={e => cf('completionDate', e.target.value)} />
            <GoldInput label="Gold Returned (gm)" type="number" step="0.001" value={cForm.goldReturned} onChange={e => cf('goldReturned', e.target.value)} />
            <GoldInput label="Scrap Returned (gm)" type="number" step="0.001" value={cForm.scrapReturned} onChange={e => cf('scrapReturned', e.target.value)} />
            <GoldSelect label="Quality" value={cForm.quality} onChange={e => cf('quality', e.target.value)}>
              <option>Passed</option><option>Rework</option><option>Rejected</option>
            </GoldSelect>
            <div className="col-span-2 grid grid-cols-3 gap-3 bg-[#FDF8F0] p-3 rounded-lg border border-[#D4A017]/20 text-sm">
              <div><p className="text-xs text-[#9E9890]">Net Loss</p><p className="font-semibold text-[#1A1A1A]">{netLoss.toFixed(3)} gm</p></div>
              <div><p className="text-xs text-[#9E9890]">Loss %</p>
                <p className={`font-semibold ${parseFloat(lossPct) > 5 ? 'text-red-600' : parseFloat(lossPct) > 2 ? 'text-amber-600' : 'text-emerald-600'}`}>{lossPct}%</p>
              </div>
              {warning && (
                <div className="col-span-3 flex items-center gap-2 text-amber-700 bg-amber-50 rounded p-2">
                  <AlertTriangle size={16} className="shrink-0" />
                  <span className="text-xs">{warning}</span>
                </div>
              )}
            </div>
            <div className="col-span-2">
              <GoldTextarea label="Notes" value={cForm.notes} onChange={e => cf('notes', e.target.value)} rows={2} />
            </div>
          </div>
          <div className="flex justify-end px-6 py-4 border-t border-[#D4A017]/20">
            <GoldButton onClick={handleComplete}><CheckCircle size={16} /> Record Completion</GoldButton>
          </div>
        </Card>
      )}

      {/* Recent Assignments Table */}
      <Card className="mt-4">
        <CardHeader title="Process Timeline — All Assignments" />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#D4A017]/20">
                {['Job','Stage','Karigar','Issued (gm)','Returned (gm)','Scrap (gm)','Loss%','Status'].map(h => (
                  <th key={h} className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider text-[#6B6560]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {assignments.length === 0 ? (
                <tr><td colSpan={8} className="py-8 text-center text-[#9E9890]">No assignments yet</td></tr>
              ) : [...assignments].reverse().map((a, i) => {
                const j = getStore(KEYS.JOBS).find(j => j.id === a.jobId);
                const k = karigar.find(k => k.id === a.karigarId);
                const issued = parseFloat(a.goldIssued)||0;
                const ret = parseFloat(a.goldReturned)||0;
                const scrap = parseFloat(a.scrapReturned)||0;
                const loss = issued - ret - scrap;
                const lp = issued > 0 ? ((loss/issued)*100).toFixed(2) : '—';
                return (
                  <tr key={a.id || i} className={`border-b border-[#D4A017]/10 ${i%2===0?'bg-white':'bg-[#FFFDF9]'}`}>
                    <td className="py-3 px-4 font-medium text-[#B8860B]">{j?.jobCode || '—'}</td>
                    <td className="py-3 px-4">{a.stageName}</td>
                    <td className="py-3 px-4">{k?.name || '—'}</td>
                    <td className="py-3 px-4">{parseFloat(a.goldIssued||0).toFixed(3)}</td>
                    <td className="py-3 px-4">{parseFloat(a.goldReturned||0).toFixed(3)}</td>
                    <td className="py-3 px-4">{parseFloat(a.scrapReturned||0).toFixed(3)}</td>
                    <td className="py-3 px-4">
                      {lp !== '—' ? <span className={parseFloat(lp) > 5 ? 'text-red-600 font-semibold' : 'text-[#1A1A1A]'}>{lp}%</span> : '—'}
                    </td>
                    <td className="py-3 px-4"><StatusBadge status={a.completionStatus || 'Pending'} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

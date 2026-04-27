import React, { useState, useEffect } from 'react';
import { Save, ClipboardCheck, Plus, Trash2 } from 'lucide-react';
import { getStore, setStore, KEYS, generateJobCode, getSettings } from '../utils/storage';
import { Card, GoldButton, GoldInput, GoldSelect, GoldTextarea, SectionTitle } from '../components/UI';
import { useToast } from '../components/Toast';

const GOLD_TYPES = ['24K','22K','18K','14K','Other'];
const PURITY_MAP = {'24K':99.9,'22K':91.6,'18K':75.0,'14K':58.5,'Other':0};
const GOLD_FORMS = ['Bar','Tukda','Purana Zewar','Coin','Wire','Mixed'];
const ITEM_CATS = ['Kada','Ring','Necklace','Earring','Bangle','Pendant','Chain','Mangalsutra','Bracelet','Anklet','Maang Tikka','Jhumka','Other'];
const FINISHING = ['Plain Polish','Rhodium','Antique','Matte','Two-Tone','Other'];
const ADD_WORK = ['Meenakari','Filigree','Engraving','Stone Setting','Diamond Setting','Hallmarking','Laser Cutting','Rhodium Plating'];
const MAT_TYPES = ['Diamond','Stone','Pearl','Enamel','Other'];
const today = () => new Date().toISOString().slice(0,10);

const EMPTY = {
  jobCode:'', dateReceived:today(), expectedDelivery:'', priority:'Normal',
  partyId:'', partyName:'', partyPhone:'', partyType:'',
  goldType:'22K', purity:91.6, goldForm:'Purana Zewar',
  grossWeight:'', deductions:'0', netGoldWeight:'', goldNotes:'',
  materials:[],
  itemCategory:'Ring', itemName:'', quantity:'1',
  designReference:'', estimatedFinalWeight:'', finishing:'Plain Polish',
  additionalWork:[], stoneSupply:'N/A', specialInstructions:'',
  makingChargeType:'Per Gram', makingRate:'', fixedAmount:'',
  estimatedMaking:'', paymentMode:'Cash', goldDeductGrams:'',
  advanceYes:false, advanceAmount:'', advanceMode:'Cash', advanceRef:'',
  balanceDue:'On Delivery', status:'Draft',
};

export default function NewJob({ editJobId, onSaved }) {
  const { addToast } = useToast();
  const settings = getSettings();
  const parties = getStore(KEYS.PARTIES);

  const [form, setForm] = useState(() => {
    const baseForm = { ...EMPTY, jobCode: generateJobCode(), makingRate: settings.defaultMakingRate };
    if (editJobId) {
      const found = getStore(KEYS.JOBS).find(j => j.id === editJobId);
      return found ? { ...baseForm, ...found } : baseForm;
    }
    return baseForm;
  });
  const [errors, setErrors] = useState({});

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  useEffect(() => {
    const gross = parseFloat(form.grossWeight)||0;
    const ded = parseFloat(form.deductions)||0;
    f('netGoldWeight', Math.max(0, gross - ded).toFixed(3));
  }, [form.grossWeight, form.deductions]);

  useEffect(() => {
    if (PURITY_MAP[form.goldType]) f('purity', PURITY_MAP[form.goldType]);
  }, [form.goldType]);

  useEffect(() => {
    if (form.makingChargeType === 'Per Gram') {
      const net = parseFloat(form.netGoldWeight)||0;
      const rate = parseFloat(form.makingRate)||0;
      f('estimatedMaking', (net * rate).toFixed(2));
    }
  }, [form.netGoldWeight, form.makingRate, form.makingChargeType]);

  const addMat = () => f('materials', [...form.materials, { id: Date.now(), type:'Stone', description:'', qty:'', weight:'', condition:'' }]);
  const updMat = (i, k, v) => f('materials', form.materials.map((m, idx) => idx === i ? { ...m, [k]: v } : m));
  const delMat = (i) => f('materials', form.materials.filter((_, idx) => idx !== i));
  const toggleWork = (w) => f('additionalWork', form.additionalWork.includes(w) ? form.additionalWork.filter(x => x !== w) : [...form.additionalWork, w]);

  const handleParty = (id) => {
    const p = parties.find(p => p.id === id);
    if (p) { f('partyId', p.id); f('partyName', p.name); f('partyPhone', p.phone); f('partyType', p.type); }
    else { f('partyId',''); f('partyName',''); f('partyPhone',''); f('partyType',''); }
  };

  const validate = () => {
    const e = {};
    if (!form.partyId) e.partyId = 'Party required';
    if (!form.grossWeight) e.grossWeight = 'Required';
    if (!form.itemName.trim()) e.itemName = 'Item name required';
    setErrors(e); return !Object.keys(e).length;
  };

  const saveJob = (status) => {
    if (status !== 'Draft' && !validate()) return;
    const jobs = getStore(KEYS.JOBS);
    const data = { ...form, status, updatedAt: new Date().toISOString() };
    if (editJobId) {
      setStore(KEYS.JOBS, jobs.map(j => j.id === editJobId ? { ...data, id: editJobId } : j));
      addToast('Job updated', 'success');
    } else {
      setStore(KEYS.JOBS, [...jobs, { ...data, id: Date.now().toString(), createdAt: new Date().toISOString() }]);
      addToast(status === 'Draft' ? 'Saved as draft' : `Job ${form.jobCode} created`, 'success');
    }
    if (onSaved) onSaved();
  };

  return (
    <div className="fade-in max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[#1A1A1A] font-['Cormorant_Garamond']">{editJobId ? 'Edit Job' : 'New Job Entry'}</h1>
        <p className="text-sm text-[#6B6560] mt-1">Under Received — Manufacturing Order</p>
      </div>

      {/* Header */}
      <Card className="mb-4">
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <GoldInput label="Job Card Number" value={form.jobCode} readOnly />
          </div>
          <GoldInput label="Date of Receiving" type="date" value={form.dateReceived} onChange={e => f('dateReceived', e.target.value)} />
          <GoldInput label="Expected Delivery" type="date" value={form.expectedDelivery} onChange={e => f('expectedDelivery', e.target.value)} />
          <GoldSelect label="Priority" value={form.priority} onChange={e => f('priority', e.target.value)}>
            <option>Normal</option><option>Urgent</option><option>Rush</option>
          </GoldSelect>
        </div>
      </Card>

      {/* Party */}
      <Card className="mb-4">
        <div className="p-6">
          <SectionTitle>A — Party Details</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <GoldSelect label="Select Party *" value={form.partyId} onChange={e => handleParty(e.target.value)} error={errors.partyId}>
              <option value="">— Select Party —</option>
              {parties.map(p => <option key={p.id} value={p.id}>{p.name} ({p.partyCode})</option>)}
            </GoldSelect>
            <GoldInput label="Party Name" value={form.partyName} readOnly />
            <GoldInput label="Phone" value={form.partyPhone} readOnly />
            <GoldInput label="Type" value={form.partyType} readOnly />
          </div>
        </div>
      </Card>

      {/* Gold */}
      <Card className="mb-4">
        <div className="p-6">
          <SectionTitle>B — Gold Received</SectionTitle>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <GoldSelect label="Gold Type" value={form.goldType} onChange={e => f('goldType', e.target.value)}>
              {GOLD_TYPES.map(t => <option key={t}>{t}</option>)}
            </GoldSelect>
            <GoldInput label="Purity %" type="number" step="0.1" value={form.purity} onChange={e => f('purity', e.target.value)} />
            <GoldSelect label="Gold Form" value={form.goldForm} onChange={e => f('goldForm', e.target.value)}>
              {GOLD_FORMS.map(t => <option key={t}>{t}</option>)}
            </GoldSelect>
            <GoldInput label="Gross Weight (gm) *" type="number" step="0.001" value={form.grossWeight} onChange={e => f('grossWeight', e.target.value)} error={errors.grossWeight} />
            <GoldInput label="Deductions (gm)" type="number" step="0.001" value={form.deductions} onChange={e => f('deductions', e.target.value)} />
            <GoldInput label="Net Gold Weight (gm)" value={form.netGoldWeight} readOnly />
            <div className="col-span-2 md:col-span-3">
              <GoldTextarea label="Gold Condition Notes" value={form.goldNotes} onChange={e => f('goldNotes', e.target.value)} rows={2} />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">Additional Materials</p>
              <GoldButton size="sm" variant="outline" onClick={addMat}><Plus size={14} /> Add</GoldButton>
            </div>
            {form.materials?.map((m, i) => (
              <div key={m.id || i} className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-2 p-3 sm:p-0 border border-[#D4A017]/20 sm:border-0 rounded-lg">
                <div className="col-span-2 sm:col-span-1">
                  <GoldSelect value={m.type} onChange={e => updMat(i,'type',e.target.value)} className="w-full">
                    {MAT_TYPES.map(t => <option key={t}>{t}</option>)}
                  </GoldSelect>
                </div>
                <input value={m.description} onChange={e => updMat(i,'description',e.target.value)} placeholder="Description" className="px-2 py-2 rounded-lg border border-[#D4A017]/40 text-sm bg-white" />
                <input value={m.qty} onChange={e => updMat(i,'qty',e.target.value)} placeholder="Qty" type="number" className="px-2 py-2 rounded-lg border border-[#D4A017]/40 text-sm bg-white" />
                <input value={m.weight} onChange={e => updMat(i,'weight',e.target.value)} placeholder="Weight (gm)" type="number" step="0.001" className="px-2 py-2 rounded-lg border border-[#D4A017]/40 text-sm bg-white" />
                <button onClick={() => delMat(i)} className="flex items-center justify-center text-red-400 hover:text-red-600 cursor-pointer py-2 sm:py-0"><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Manufacturing */}
      <Card className="mb-4">
        <div className="p-6">
          <SectionTitle>C — Manufacturing Order</SectionTitle>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <GoldSelect label="Item Category" value={form.itemCategory} onChange={e => f('itemCategory', e.target.value)}>
              {ITEM_CATS.map(c => <option key={c}>{c}</option>)}
            </GoldSelect>
            <div className="col-span-2 md:col-span-1">
              <GoldInput label="Item Name *" value={form.itemName} onChange={e => f('itemName', e.target.value)} error={errors.itemName} />
            </div>
            <GoldInput label="Quantity" type="number" value={form.quantity} onChange={e => f('quantity', e.target.value)} />
            <GoldInput label="Est. Final Weight (gm)" type="number" step="0.001" value={form.estimatedFinalWeight} onChange={e => f('estimatedFinalWeight', e.target.value)} />
            <GoldSelect label="Finishing" value={form.finishing} onChange={e => f('finishing', e.target.value)}>
              {FINISHING.map(o => <option key={o}>{o}</option>)}
            </GoldSelect>
            <GoldSelect label="Stone Supply" value={form.stoneSupply} onChange={e => f('stoneSupply', e.target.value)}>
              <option>Party Provides</option><option>We Provide</option><option>N/A</option>
            </GoldSelect>
            <div className="col-span-2 md:col-span-3">
              <GoldTextarea label="Design Reference" value={form.designReference} onChange={e => f('designReference', e.target.value)} rows={2} />
            </div>
            <div className="col-span-2 md:col-span-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6B6560] mb-2">Additional Work</p>
              <div className="flex flex-wrap gap-2">
                {ADD_WORK.map(w => (
                  <button key={w} type="button" onClick={() => toggleWork(w)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-all ${form.additionalWork.includes(w) ? 'bg-[#B8860B] text-white border-[#B8860B]' : 'border-[#D4A017]/40 text-[#6B6560] hover:border-[#B8860B]'}`}>
                    {w}
                  </button>
                ))}
              </div>
            </div>
            <div className="col-span-2 md:col-span-3">
              <GoldTextarea label="Special Instructions" value={form.specialInstructions} onChange={e => f('specialInstructions', e.target.value)} rows={2} />
            </div>
          </div>
        </div>
      </Card>

      {/* Payment */}
      <Card className="mb-6">
        <div className="p-6">
          <SectionTitle>D — Payment Terms</SectionTitle>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <GoldSelect label="Making Charge Type" value={form.makingChargeType} onChange={e => f('makingChargeType', e.target.value)}>
              <option>Per Gram</option><option>Fixed</option><option>Decide Later</option>
            </GoldSelect>
            {form.makingChargeType === 'Per Gram' && (
              <GoldInput label="Rate/gm (₹)" type="number" value={form.makingRate} onChange={e => f('makingRate', e.target.value)} />
            )}
            {form.makingChargeType === 'Fixed' && (
              <GoldInput label="Fixed Amount (₹)" type="number" value={form.fixedAmount} onChange={e => f('fixedAmount', e.target.value)} />
            )}
            <GoldInput label="Est. Making Charges (₹)" value={form.estimatedMaking ? `₹ ${parseFloat(form.estimatedMaking).toLocaleString('en-IN')}` : ''} readOnly />
            <GoldSelect label="Payment Mode" value={form.paymentMode} onChange={e => f('paymentMode', e.target.value)}>
              <option>Cash</option><option>Online</option><option>Cheque</option><option>Gold Deduction</option>
            </GoldSelect>
            {form.paymentMode === 'Gold Deduction' && (
              <GoldInput label="Gold to Deduct (gm)" type="number" step="0.001" value={form.goldDeductGrams} onChange={e => f('goldDeductGrams', e.target.value)} />
            )}
            <GoldSelect label="Balance Due" value={form.balanceDue} onChange={e => f('balanceDue', e.target.value)}>
              <option>On Delivery</option><option>Partial</option><option>Custom</option>
            </GoldSelect>
          </div>
          <div className="mt-4 p-4 rounded-lg bg-[#FDF8F0] border border-[#D4A017]/20">
            <label className="flex items-center gap-2 text-sm text-[#1A1A1A] cursor-pointer mb-3">
              <input type="checkbox" checked={form.advanceYes} onChange={e => f('advanceYes', e.target.checked)} className="accent-[#B8860B]" />
              Advance Payment Received
            </label>
            {form.advanceYes && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <GoldInput label="Advance Amount (₹)" type="number" value={form.advanceAmount} onChange={e => f('advanceAmount', e.target.value)} />
                <GoldSelect label="Mode" value={form.advanceMode} onChange={e => f('advanceMode', e.target.value)}>
                  <option>Cash</option><option>Online</option><option>Cheque</option>
                </GoldSelect>
                <GoldInput label="Reference No" value={form.advanceRef} onChange={e => f('advanceRef', e.target.value)} />
              </div>
            )}
          </div>
        </div>
      </Card>

      <div className="flex justify-end gap-3">
        <GoldButton variant="outline" onClick={() => saveJob('Draft')}><Save size={16} /> Save as Draft</GoldButton>
        <GoldButton onClick={() => saveJob('Received - Pending Assignment')}><ClipboardCheck size={16} /> Confirm Job Card</GoldButton>
      </div>
    </div>
  );
}

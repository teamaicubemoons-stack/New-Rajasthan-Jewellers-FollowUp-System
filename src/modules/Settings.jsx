import React, { useState, useEffect } from 'react';
import { Save, Building2, TrendingDown, IndianRupee } from 'lucide-react';
import { getSettings, saveSettings } from '../utils/storage';
import { Card, CardHeader, GoldButton, GoldInput, GoldTextarea, SectionTitle } from '../components/UI';
import { useToast } from '../components/Toast';

export default function Settings() {
  const { addToast } = useToast();
  const [form, setForm] = useState(getSettings());

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const fLoss = (k, v) => setForm(p => ({ ...p, lossThresholds: { ...p.lossThresholds, [k]: parseFloat(v) } }));

  const handleSave = () => {
    saveSettings(form);
    addToast('Settings saved successfully', 'success');
  };

  return (
    <div className="fade-in max-w-4xl mx-auto pb-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[#1A1A1A] font-['Cormorant_Garamond']">Settings</h1>
        <p className="text-sm text-[#6B6560] mt-1">Configure company profile and system defaults</p>
      </div>

      <div className="flex justify-end mb-4">
        <GoldButton onClick={handleSave}><Save size={16} /> Save Changes</GoldButton>
      </div>

      <Card className="mb-6">
        <CardHeader title="Company Profile" subtitle="These details will appear on the Digital Bill header" />
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          <GoldInput label="Company Name" value={form.companyName} onChange={e => f('companyName', e.target.value)} />
          <GoldInput label="Tagline" value={form.tagline} onChange={e => f('tagline', e.target.value)} />
          <GoldInput label="Phone Number" value={form.phone} onChange={e => f('phone', e.target.value)} />
          <GoldInput label="GSTIN" value={form.gstin} onChange={e => f('gstin', e.target.value)} />
          <GoldInput label="PAN" value={form.pan} onChange={e => f('pan', e.target.value)} />
          <div className="col-span-1 md:col-span-2">
             <GoldTextarea label="Full Address" value={form.address} onChange={e => f('address', e.target.value)} rows={3} />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Standard Loss Thresholds" subtitle="Triggers a warning if loss percentage exceeds these values" />
          <div className="p-6 space-y-4">
            {Object.entries(form.lossThresholds || {}).map(([stage, val]) => (
              <div key={stage} className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#2C2C2C]">{stage}</span>
                <div className="flex items-center gap-2">
                  <input type="number" step="0.1" value={val} onChange={e => fLoss(stage, e.target.value)}
                         className="w-20 px-3 py-1.5 rounded-lg border border-[#D4A017]/40 text-sm text-right bg-white focus:outline-none focus:border-[#D4A017] focus:ring-1 focus:ring-[#D4A017]" />
                  <span className="text-[#6B6560] text-sm">%</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Financial Defaults" />
          <div className="p-6">
             <GoldInput label="Default Making Charge Rate (per gram) ₹" type="number" value={form.defaultMakingRate} onChange={e => f('defaultMakingRate', e.target.value)} />
             <p className="mt-2 text-xs text-[#9E9890]">This rate will be auto-filled when creating a new job and selecting 'Per Gram' making charge type.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}

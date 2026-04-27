import React, { useRef } from 'react';
import { Printer, X, Copy, CheckCircle } from 'lucide-react';
import { getSettings } from '../utils/storage';

export default function DigitalBill({ invoice, onClose }) {
  const settings = getSettings();
  const printRef = useRef();
  const fmtINR = v => `₹${parseFloat(v||0).toLocaleString('en-IN', { minimumFractionDigits:2 })}`;
  const fmt3 = v => parseFloat(v||0).toFixed(3);
  const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'long', year:'numeric' }) : '—';

  const gs = invoice.goldSummary || {};
  const fm = invoice.form || {};
  const job = gs.job || {};

  const handlePrint = () => window.print();
  const handleCopy = () => { navigator.clipboard.writeText(invoice.invoiceNo); };

  const stoneCharges = fm.stoneCharges || [];
  const addCharges = fm.additionalCharges || [];
  const gross = parseFloat(invoice.grossTotal||0);
  const advance = parseFloat(fm.advancePaid||job.advanceAmount||0);
  const netDue = parseFloat(invoice.netDue||0);

  return (
    <div className="fixed inset-0 bg-black/60 z-50 overflow-auto flex items-start justify-center py-8 px-4">
      {/* Action Bar */}
      <div className="no-print fixed top-4 right-4 z-50 flex gap-2">
        <button onClick={handleCopy} className="flex items-center gap-1.5 bg-white text-[#B8860B] border border-[#D4A017]/40 px-3 py-2 rounded-lg text-sm font-medium shadow cursor-pointer hover:bg-[#FDF8F0] transition-colors">
          <Copy size={16} /> Copy Invoice No
        </button>
        <button onClick={handlePrint} className="flex items-center gap-1.5 bg-[#B8860B] text-white px-3 py-2 rounded-lg text-sm font-medium shadow cursor-pointer hover:bg-[#9a7009] transition-colors">
          <Printer size={16} /> Print Bill
        </button>
        <button onClick={onClose} className="flex items-center gap-1.5 bg-white text-[#6B6560] border border-gray-200 px-3 py-2 rounded-lg text-sm shadow cursor-pointer hover:text-[#1A1A1A] transition-colors">
          <X size={16} /> Close
        </button>
      </div>

      {/* Bill */}
      <div ref={printRef} className="print-area bg-white w-full max-w-3xl shadow-2xl rounded-xl overflow-hidden" style={{ fontFamily:"'DM Sans', sans-serif" }}>
        {/* Gold rule top */}
        <div style={{ height:'4px', background:'linear-gradient(90deg, #B8860B, #D4A017, #B8860B)' }} />

        {/* Header */}
        <div className="px-12 pt-8 pb-6 text-center border-b" style={{ borderColor:'rgba(212,160,23,0.25)' }}>
          <h1 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:'32px', fontWeight:700, color:'#1A1A1A', margin:0 }}>
            {settings.companyName || 'New Rajasthan Jewellers'}
          </h1>
          <p style={{ fontSize:'11px', letterSpacing:'4px', textTransform:'uppercase', color:'#B8860B', margin:'4px 0 8px' }}>
            {settings.tagline || 'Master Gold Craftsmen'}
          </p>
          <p style={{ fontSize:'12px', color:'#6B6560', margin:0 }}>
            {settings.address} | {settings.phone}
          </p>
          {settings.gstin && <p style={{ fontSize:'11px', color:'#9E9890', margin:'2px 0 0' }}>GSTIN: {settings.gstin}</p>}
          <div style={{ height:'1px', background:'rgba(212,160,23,0.3)', margin:'16px 0 0' }} />
        </div>

        {/* Bill Meta */}
        <div className="px-12 py-5 grid grid-cols-2 gap-4" style={{ borderBottom:'1px solid rgba(212,160,23,0.2)' }}>
          <div>
            <p style={{ fontSize:'10px', color:'#9E9890', textTransform:'uppercase', letterSpacing:'2px', margin:'0 0 6px' }}>Invoice Details</p>
            <p style={{ fontSize:'14px', fontWeight:700, color:'#1A1A1A', margin:'0 0 2px' }}>Invoice No: <span style={{ color:'#B8860B' }}>{invoice.invoiceNo}</span></p>
            <p style={{ fontSize:'13px', color:'#6B6560', margin:0 }}>Invoice Date: {fmtDate(invoice.invoiceDate)}</p>
          </div>
          <div className="text-right">
            <p style={{ fontSize:'10px', color:'#9E9890', textTransform:'uppercase', letterSpacing:'2px', margin:'0 0 6px' }}>Job Reference</p>
            <p style={{ fontSize:'14px', fontWeight:700, color:'#1A1A1A', margin:'0 0 2px' }}>Job Card: <span style={{ color:'#B8860B' }}>{invoice.jobCode}</span></p>
            <p style={{ fontSize:'13px', color:'#6B6560', margin:0 }}>Delivery: {fmtDate(invoice.createdAt)}</p>
          </div>
        </div>

        {/* Bill To */}
        <div className="px-12 py-5" style={{ borderBottom:'1px solid rgba(212,160,23,0.2)' }}>
          <p style={{ fontSize:'10px', color:'#B8860B', textTransform:'uppercase', letterSpacing:'3px', margin:'0 0 8px' }}>Bill To</p>
          <p style={{ fontSize:'16px', fontWeight:700, color:'#1A1A1A', margin:'0 0 2px', fontFamily:"'Cormorant Garamond',serif" }}>{invoice.partyName}</p>
          <p style={{ fontSize:'13px', color:'#6B6560', margin:0 }}>Phone: {invoice.partyPhone || '—'}</p>
        </div>

        {/* Gold Account Table */}
        <div className="px-12 py-5" style={{ borderBottom:'1px solid rgba(212,160,23,0.2)' }}>
          <p style={{ fontSize:'10px', color:'#B8860B', textTransform:'uppercase', letterSpacing:'3px', margin:'0 0 12px' }}>Gold Account</p>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'13px' }}>
            <thead>
              <tr style={{ borderBottom:'1px solid rgba(212,160,23,0.3)' }}>
                <th style={{ textAlign:'left', padding:'6px 0', color:'#6B6560', fontWeight:600, fontSize:'11px', textTransform:'uppercase', letterSpacing:'1px' }}>Particulars</th>
                <th style={{ textAlign:'right', padding:'6px 0', color:'#6B6560', fontWeight:600, fontSize:'11px', textTransform:'uppercase', letterSpacing:'1px' }}>Weight (gm)</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Gold Received from Party', fmt3(job.netGoldWeight)],
                ['Total Gold Issued to Karigar', fmt3(gs.totalIssued)],
                ['Total Gold Returned from Karigar', fmt3(gs.totalReturned)],
                ['Scrap Gold Returned', fmt3(gs.totalScrap)],
                ['Gold Sent to Outsourcing', fmt3(gs.outSent)],
                ['Gold Returned from Outsourcing', fmt3(gs.outReceived)],
              ].map(([label, val]) => (
                <tr key={label} style={{ borderBottom:'1px solid #FAF4E8' }}>
                  <td style={{ padding:'6px 0', color:'#2C2C2C' }}>{label}</td>
                  <td style={{ padding:'6px 0', textAlign:'right', color:'#2C2C2C', fontVariantNumeric:'tabular-nums' }}>{val} gm</td>
                </tr>
              ))}
              <tr style={{ borderTop:'2px solid rgba(212,160,23,0.4)', fontWeight:700 }}>
                <td style={{ padding:'8px 0', color:'#B8860B' }}>Total Gold Loss</td>
                <td style={{ padding:'8px 0', textAlign:'right', color:'#B8860B' }}>{fmt3(gs.totalLoss)} gm ({gs.lossPct}%)</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Item Details */}
        <div className="px-12 py-5" style={{ borderBottom:'1px solid rgba(212,160,23,0.2)' }}>
          <p style={{ fontSize:'10px', color:'#B8860B', textTransform:'uppercase', letterSpacing:'3px', margin:'0 0 12px' }}>Item Details</p>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'13px' }}>
            <thead>
              <tr style={{ borderBottom:'1px solid rgba(212,160,23,0.3)' }}>
                {['Description','Category','Qty','Final Weight','Finishing','Hallmark','HUID'].map(h => (
                  <th key={h} style={{ textAlign:'left', padding:'6px 4px', color:'#6B6560', fontWeight:600, fontSize:'11px', textTransform:'uppercase', letterSpacing:'1px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom:'1px solid #FAF4E8' }}>
                <td style={{ padding:'8px 4px', color:'#2C2C2C' }}>{job.itemName || '—'}</td>
                <td style={{ padding:'8px 4px', color:'#2C2C2C' }}>{job.itemCategory || '—'}</td>
                <td style={{ padding:'8px 4px', color:'#2C2C2C' }}>{fm.pieces || 1}</td>
                <td style={{ padding:'8px 4px', color:'#2C2C2C' }}>{invoice.totalFinalWeight} gm</td>
                <td style={{ padding:'8px 4px', color:'#2C2C2C' }}>{job.finishing || '—'}</td>
                <td style={{ padding:'8px 4px', color:'#2C2C2C' }}>{fm.hallmarkingDone || 'No'}</td>
                <td style={{ padding:'8px 4px', color:'#2C2C2C' }}>{fm.huid || '—'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Charges */}
        <div className="px-12 py-5" style={{ borderBottom:'1px solid rgba(212,160,23,0.2)' }}>
          <p style={{ fontSize:'10px', color:'#B8860B', textTransform:'uppercase', letterSpacing:'3px', margin:'0 0 12px' }}>Charges</p>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'13px' }}>
            <thead>
              <tr style={{ borderBottom:'1px solid rgba(212,160,23,0.3)' }}>
                <th style={{ textAlign:'left', padding:'6px 0', color:'#6B6560', fontWeight:600, fontSize:'11px', textTransform:'uppercase' }}>Description</th>
                <th style={{ textAlign:'right', padding:'6px 0', color:'#6B6560', fontWeight:600, fontSize:'11px', textTransform:'uppercase' }}>Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Making Charges', fmtINR(fm.makingCharges)],
                ...stoneCharges.map(c => [c.desc || 'Stone / Material Charges', fmtINR(c.amount)]),
                ['Outsourcing Charges', fmtINR(fm.outsourcingCharges||gs.outsourcingTotal)],
                ['Hallmarking Charges', fmtINR(fm.hallmarkingCharges)],
                ...addCharges.map(c => [c.desc || 'Additional Charge', fmtINR(c.amount)]),
              ].filter(([,v]) => v !== '₹0.00').map(([label, val]) => (
                <tr key={label} style={{ borderBottom:'1px solid #FAF4E8' }}>
                  <td style={{ padding:'6px 0', color:'#2C2C2C' }}>{label}</td>
                  <td style={{ padding:'6px 0', textAlign:'right', fontVariantNumeric:'tabular-nums' }}>{val}</td>
                </tr>
              ))}
              <tr style={{ borderTop:'1px solid rgba(212,160,23,0.3)', fontWeight:600 }}>
                <td style={{ padding:'8px 0' }}>Gross Total</td>
                <td style={{ padding:'8px 0', textAlign:'right' }}>{fmtINR(gross)}</td>
              </tr>
              <tr>
                <td style={{ padding:'4px 0', color:'#6B6560' }}>Less: Advance Paid</td>
                <td style={{ padding:'4px 0', textAlign:'right', color:'#6B6560' }}>- {fmtINR(advance)}</td>
              </tr>
              <tr style={{ borderTop:'2px solid #B8860B', fontWeight:700, fontSize:'15px' }}>
                <td style={{ padding:'10px 0', color:'#B8860B' }}>Net Amount Due</td>
                <td style={{ padding:'10px 0', textAlign:'right', color:'#B8860B' }}>{fmtINR(netDue)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Payment Received */}
        {fm.amountCollected && parseFloat(fm.amountCollected) > 0 && (
          <div className="px-12 py-4" style={{ borderBottom:'1px solid rgba(212,160,23,0.2)', background:'#FFFDF9' }}>
            <p style={{ fontSize:'10px', color:'#B8860B', textTransform:'uppercase', letterSpacing:'3px', margin:'0 0 8px' }}>Payment Received</p>
            <div style={{ display:'flex', gap:'32px', fontSize:'13px' }}>
              <span style={{ color:'#2C2C2C' }}>Amount: <strong>{fmtINR(fm.amountCollected)}</strong></span>
              <span style={{ color:'#2C2C2C' }}>Mode: <strong>{fm.collectionMode}</strong></span>
              {fm.collectionRef && <span style={{ color:'#2C2C2C' }}>Ref: <strong>{fm.collectionRef}</strong></span>}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="px-12 py-8">
          <div style={{ height:'1px', background:'rgba(212,160,23,0.3)', marginBottom:'20px' }} />
          <p style={{ textAlign:'center', fontStyle:'italic', color:'#6B6560', fontSize:'13px', margin:'0 0 8px', fontFamily:"'Cormorant Garamond',serif" }}>
            Thank you for your trust in {settings.companyName || 'New Rajasthan Jewellers'}
          </p>
          <p style={{ textAlign:'center', fontSize:'11px', color:'#9E9890', margin:'0 0 24px' }}>
            This is a computer-generated bill. Gold weights are measured and verified at time of receiving and delivery.
          </p>
          <div style={{ display:'flex', justifyContent:'flex-end' }}>
            <div style={{ textAlign:'center', width:'160px' }}>
              <div style={{ height:'40px', borderBottom:'1px solid #2C2C2C', marginBottom:'6px' }}></div>
              <p style={{ fontSize:'11px', color:'#6B6560', textTransform:'uppercase', letterSpacing:'1px', margin:0 }}>Authorised Signatory</p>
            </div>
          </div>
        </div>

        {/* Bottom gold rule */}
        <div style={{ height:'4px', background:'linear-gradient(90deg, #B8860B, #D4A017, #B8860B)' }} />
      </div>
    </div>
  );
}

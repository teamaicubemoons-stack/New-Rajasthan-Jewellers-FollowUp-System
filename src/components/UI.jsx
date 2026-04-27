import React, { useState, useRef, useEffect } from 'react';
import { ChevronUp, ChevronDown, Check, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

export function Table({ columns, data, onSort, sortKey, sortDir, onRowClick, rowClassName }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm font-['DM_Sans']">
        <thead>
          <tr className="border-b border-[#D4A017]/20">
            {columns.map(col => (
              <th
                key={col.key}
                className={`py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider text-[#6B6560] select-none ${col.sortable ? 'cursor-pointer hover:text-[#B8860B] transition-colors' : ''}`}
                onClick={() => col.sortable && onSort && onSort(col.key)}
              >
                <span className="flex items-center gap-1">
                  {col.label}
                  {col.sortable && (
                    <span className="flex flex-col">
                      <ChevronUp size={10} className={sortKey === col.key && sortDir === 'asc' ? 'text-[#B8860B]' : 'text-[#D4A017]/40'} />
                      <ChevronDown size={10} className={sortKey === col.key && sortDir === 'desc' ? 'text-[#B8860B]' : 'text-[#D4A017]/40'} />
                    </span>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="py-12 text-center text-[#9E9890]">
                No records found
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr
                key={row.id || i}
                className={`border-b border-[#D4A017]/10 transition-colors hover:bg-[#FDF8F0] ${i % 2 === 0 ? 'bg-white' : 'bg-[#FFFDF9]'} ${onRowClick ? 'cursor-pointer' : ''} ${rowClassName ? rowClassName(row) : ''}`}
                onClick={() => onRowClick && onRowClick(row)}
              >
                {columns.map(col => (
                  <td key={col.key} className="py-3 px-4 text-[#2C2C2C] pro-nums">
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function StatusBadge({ status }) {
  const map = {
    'Received - Pending Assignment': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
    'In Process': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    'Outsourced': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
    'Ready for Delivery': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
    'Delivered': { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200' },
    'Draft': { bg: 'bg-[#FDF8F0]', text: 'text-[#6B6560]', border: 'border-[#D4A017]/30' },
    'Active': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
    'Inactive': { bg: 'bg-gray-50', text: 'text-gray-500', border: 'border-gray-200' },
    'Sent': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    'Received': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
    'Overdue': { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
    'Completed': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
    'Pending': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
    'Cancelled': { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200' },
  };
  const s = map[status] || { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200' };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${s.bg} ${s.text} ${s.border}`}>
      {status}
    </span>
  );
}

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-white rounded-xl shadow-sm border border-[#D4A017]/20 ${className}`}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, actions }) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-[#D4A017]/20">
      <div>
        <h2 className="text-xl font-semibold text-[#1A1A1A] font-['Cormorant_Garamond']">{title}</h2>
        {subtitle && <p className="text-sm text-[#6B6560] mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export function GoldInput({ label, id, error, ...props }) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label htmlFor={id} className="text-xs font-medium uppercase tracking-wider text-[#6B6560]">{label}</label>}
      <input
        id={id}
        className={`w-full px-3 py-2.5 rounded-lg border text-sm text-[#1A1A1A] bg-white transition-all placeholder:text-[#C4BDB6] ${error ? 'border-red-400' : 'border-[#D4A017]/40'}`}
        {...props}
      />
      {error && <span className="text-xs text-red-500 flex items-center gap-1">{error}</span>}
    </div>
  );
}

export function GoldSelect({ label, id, error, children, value, onChange, placeholder, ...props }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Extract options from children (which are usually <option> elements)
  const options = React.Children.map(children, child => {
    if (!child) return null;
    return {
      value: child.props.value !== undefined ? child.props.value : child.props.children,
      label: child.props.children
    };
  }).filter(Boolean);

  const selectedOption = options.find(opt => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (val) => {
    if (onChange) {
      // Mock the event object to maintain compatibility
      onChange({ target: { value: val, name: props.name } });
    }
    setIsOpen(false);
  };

  return (
    <div className="flex flex-col gap-1" ref={containerRef}>
      {label && <label className="text-xs font-medium uppercase tracking-wider text-[#6B6560]">{label}</label>}
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-sm text-[#1A1A1A] bg-white transition-all cursor-pointer ${isOpen ? 'border-[#B8860B] ring-2 ring-[#B8860B]/10' : error ? 'border-red-400' : 'border-[#D4A017]/40'} ${props.disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-[#B8860B]'}`}
          disabled={props.disabled}
        >
          <span className={!selectedOption ? 'text-[#C4BDB6]' : ''}>
            {selectedOption ? selectedOption.label : placeholder || 'Select option'}
          </span>
          <ChevronDown size={16} className={`text-[#B8860B] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && (
          <div className="absolute top-full right-0 md:right-auto md:left-0 min-w-full w-max max-w-[calc(100vw-2rem)] mt-1 bg-white border border-[#D4A017]/30 rounded-lg shadow-xl z-50 overflow-hidden fade-in max-h-60 overflow-y-auto">
            {options.map((opt, i) => (
              <div
                key={i}
                onClick={() => handleSelect(opt.value)}
                className={`flex items-center justify-between px-4 py-2.5 text-sm cursor-pointer transition-colors whitespace-nowrap gap-4 ${opt.value === value ? 'bg-[#FDF8F0] text-[#B8860B] font-medium' : 'text-[#1A1A1A] hover:bg-[#FFFDF9]'}`}
              >
                {opt.label}
                {opt.value === value && <Check size={14} className="shrink-0" />}
              </div>
            ))}
          </div>
        )}
      </div>
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}

export function GoldTextarea({ label, id, error, ...props }) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label htmlFor={id} className="text-xs font-medium uppercase tracking-wider text-[#6B6560]">{label}</label>}
      <textarea
        id={id}
        className={`w-full px-3 py-2.5 rounded-lg border text-sm text-[#1A1A1A] bg-white transition-all placeholder:text-[#C4BDB6] ${error ? 'border-red-400' : 'border-[#D4A017]/40'}`}
        rows={3}
        {...props}
      />
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}

export function GoldButton({ children, variant = 'solid', size = 'md', className = '', ...props }) {
  const base = 'inline-flex items-center gap-2 font-medium rounded-lg transition-all cursor-pointer disabled:opacity-50';
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2 text-sm', lg: 'px-6 py-3 text-base' };
  const variants = {
    solid: 'bg-[#B8860B] hover:bg-[#9a7009] text-white shadow-sm',
    outline: 'border border-[#B8860B] text-[#B8860B] hover:bg-[#FDF8F0]',
    ghost: 'text-[#B8860B] hover:bg-[#FDF8F0]',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
  };
  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function SectionTitle({ children }) {
  return (
    <h3 className="text-sm font-semibold uppercase tracking-widest text-[#B8860B] mb-4 flex items-center gap-2">
      <span className="flex-1 h-px bg-[#D4A017]/20"></span>
      {children}
      <span className="flex-1 h-px bg-[#D4A017]/20"></span>
    </h3>
  );
}

export function StatCard({ icon: Icon, label, value, sub, color = '#B8860B' }) {
  return (
    <div className="bg-white rounded-xl border border-[#D4A017]/20 shadow-sm p-3 sm:p-5 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-2 sm:gap-4 card-accent">
      <div className="p-2 sm:p-2.5 rounded-lg bg-[#FDF8F0] shrink-0">
        <Icon size={20} className="sm:w-[24px] sm:h-[24px]" color={color} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[9px] sm:text-[11px] font-bold uppercase tracking-widest text-[#9E9890]">{label}</p>
        <p className="text-lg sm:text-2xl font-bold text-[#1A1A1A] font-['DM_Sans'] mt-0.5 leading-tight pro-nums">{value}</p>
        {sub && <p className="text-[9px] sm:text-xs text-[#B8860B] mt-1 font-medium truncate pro-nums">{sub}</p>}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
      <div className="p-4 rounded-full bg-[#FDF8F0] mb-4">
        <Icon size={36} className="text-[#D4A017]/60" />
      </div>
      <h3 className="text-lg font-semibold text-[#2C2C2C] font-['Cormorant_Garamond']">{title}</h3>
      <p className="text-sm text-[#9E9890] mt-1 max-w-xs">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/**
 * Custom Themed Date Picker
 */
export function GoldDatePicker({ value, onChange, placeholder = "Select Date", className = "" }) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(value ? new Date(value) : new Date());
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
  };

  const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const handleDateClick = (day) => {
    const selected = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
    onChange({ target: { value: selected.toISOString().split('T')[0] } });
    setIsOpen(false);
  };

  const changeMonth = (offset) => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + offset, 1));
  };

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const days = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3 h-10 rounded-lg border border-[#D4A017]/30 bg-white text-sm hover:border-[#D4A017] transition-all"
      >
        <span className={value ? "text-[#1A1A1A]" : "text-[#9E9890]"}>
          {value ? formatDate(value) : placeholder}
        </span>
        <Calendar size={14} className="text-[#B8860B]" />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-1 bg-white border border-[#D4A017]/30 rounded-xl shadow-2xl z-[100] w-64 p-4 fade-in">
          <div className="flex items-center justify-between mb-4">
            <button type="button" onClick={() => changeMonth(-1)} className="p-1 hover:bg-[#FDF8F0] rounded text-[#B8860B]"><ChevronLeft size={16} /></button>
            <div className="text-sm font-bold text-[#1A1A1A]">
              {monthNames[viewDate.getMonth()]} {viewDate.getFullYear()}
            </div>
            <button type="button" onClick={() => changeMonth(1)} className="p-1 hover:bg-[#FDF8F0] rounded text-[#B8860B]"><ChevronRight size={16} /></button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {days.map(d => (
              <div key={d} className="text-[10px] font-bold text-[#9E9890] text-center uppercase">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDayOfMonth(viewDate.getFullYear(), viewDate.getMonth()) }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth(viewDate.getFullYear(), viewDate.getMonth()) }).map((_, i) => {
              const day = i + 1;
              const isSelected = value && new Date(value).getDate() === day && new Date(value).getMonth() === viewDate.getMonth() && new Date(value).getFullYear() === viewDate.getFullYear();
              const isToday = new Date().getDate() === day && new Date().getMonth() === viewDate.getMonth() && new Date().getFullYear() === viewDate.getFullYear();

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleDateClick(day)}
                  className={`h-8 w-full text-xs rounded-md transition-all flex items-center justify-center
                    ${isSelected ? 'bg-[#B8860B] text-white font-bold' : 'text-[#1A1A1A] hover:bg-[#FDF8F0]'}
                    ${isToday && !isSelected ? 'border border-[#D4A017] text-[#B8860B]' : ''}
                  `}
                >
                  {day}
                </button>
              );
            })}
          </div>
          
          <div className="mt-4 pt-3 border-t border-[#D4A017]/10 flex justify-between">
            <button type="button" onClick={() => { onChange({ target: { value: '' } }); setIsOpen(false); }} className="text-[10px] font-bold text-[#9E9890] hover:text-red-500 uppercase">Clear</button>
            <button type="button" onClick={() => { 
              const today = new Date();
              onChange({ target: { value: today.toISOString().split('T')[0] } });
              setIsOpen(false);
            }} className="text-[10px] font-bold text-[#B8860B] uppercase">Today</button>
          </div>
        </div>
      )}
    </div>
  );
}

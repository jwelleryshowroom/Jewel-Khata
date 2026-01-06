import React, { useState } from 'react';
import { FileText, FileSpreadsheet, X, Calendar as CalendarIcon } from 'lucide-react';
import { startOfMonth, endOfMonth, subMonths, startOfYear, endOfYear, subDays } from 'date-fns';

const ExportModal = ({ isOpen, onClose, onExport }) => {
    const [activeTab, setActiveTab] = useState('quick'); // 'quick' or 'custom'
    const [customStart, setCustomStart] = useState('');
    const [customEnd, setCustomEnd] = useState('');

    if (!isOpen) return null;

    const ranges = [
        { label: 'Today 📅', getValue: () => ({ start: new Date(), end: new Date() }) },
        { label: 'Yesterday ⏮️', getValue: () => ({ start: subDays(new Date(), 1), end: subDays(new Date(), 1) }) },
        { label: 'This Month 🗓️', getValue: () => ({ start: startOfMonth(new Date()), end: endOfMonth(new Date()) }) },
        { label: 'Last 3 Months 📉', getValue: () => ({ start: subMonths(new Date(), 3), end: new Date() }) },
        { label: 'This Year 📆', getValue: () => ({ start: startOfYear(new Date()), end: endOfYear(new Date()) }) },
        { label: 'All Data 📦', getValue: () => ({ start: new Date(0), end: new Date() }) },
    ];

    const handleQuickExport = (rangeGetter, type) => {
        const { start, end } = rangeGetter();
        onExport(start, end, type);
    };

    const handleCustomExport = (type) => {
        if (!customStart || !customEnd) return;
        onExport(new Date(customStart), new Date(customEnd), type);
    };

    const themeColor = '#B8860B'; // Gold

    return (
        <div className="modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 2000,
            backdropFilter: 'blur(5px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
            <div className="modal-glass" style={{
                width: '90%', maxWidth: '450px',
                borderRadius: '32px',
                color: 'var(--color-text-main)',
                overflow: 'hidden',
                fontFamily: "'Outfit', sans-serif"
            }}>
                {/* Header */}
                <div style={{ padding: '24px 24px 0', textAlign: 'center', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'linear-gradient(90deg, transparent, #B8860B, transparent)', opacity: 0.5 }}></div>

                    <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 600, fontFamily: "'Playfair Display', serif" }}>Export Transactions 📤</h3>
                    <button
                        onClick={onClose}
                        className="btn-anim"
                        style={{ position: 'absolute', right: '24px', top: '24px', background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}
                    >
                        <X size={24} />
                    </button>

                    {/* Tabs */}
                    <div style={{ display: 'flex', marginTop: '24px', borderBottom: '1px solid var(--color-border)' }}>
                        <button
                            onClick={() => setActiveTab('quick')}
                            style={{
                                flex: 1, padding: '12px', background: 'none', border: 'none',
                                color: activeTab === 'quick' ? themeColor : 'var(--color-text-muted)',
                                borderBottom: activeTab === 'quick' ? `2px solid ${themeColor}` : '2px solid transparent',
                                fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                                fontFamily: "'Playfair Display', serif", fontSize: '1.05rem'
                            }}
                        >
                            Quick Range ⚡
                        </button>
                        <button
                            onClick={() => setActiveTab('custom')}
                            style={{
                                flex: 1, padding: '12px', background: 'none', border: 'none',
                                color: activeTab === 'custom' ? themeColor : 'var(--color-text-muted)',
                                borderBottom: activeTab === 'custom' ? `2px solid ${themeColor}` : '2px solid transparent',
                                fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                                fontFamily: "'Playfair Display', serif", fontSize: '1.05rem'
                            }}
                        >
                            Custom Range 🛠️
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div style={{ padding: '24px' }}>
                    {activeTab === 'quick' ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {ranges.map((range, index) => (
                                <div key={index} style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    background: 'var(--color-bg-input)',
                                    padding: '12px 16px', borderRadius: '16px',
                                    border: '1px solid var(--color-border)',
                                    transition: 'transform 0.1s', cursor: 'default',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                                }}>
                                    <span style={{ fontWeight: 500, color: 'var(--color-text-main)' }}>{range.label}</span>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        {/* CSV Action */}
                                        <div className="custom-tooltip-container">
                                            <button
                                                onClick={() => handleQuickExport(range.getValue, 'csv')}
                                                className="btn-anim btn-shadow-primary"
                                                style={{
                                                    background: 'rgba(184, 134, 11, 0.1)', border: `1px solid ${themeColor}`, borderRadius: '8px',
                                                    height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                                                    cursor: 'pointer', color: themeColor, padding: '0 12px', fontSize: '0.8rem', fontWeight: 600
                                                }}
                                            >
                                                <FileSpreadsheet size={16} /> CSV
                                            </button>
                                            {/* Tooltip removed as text is explicit */}
                                        </div>

                                        {/* PDF Action */}
                                        <div className="custom-tooltip-container">
                                            <button
                                                onClick={() => handleQuickExport(range.getValue, 'pdf')}
                                                className="btn-anim btn-shadow-danger"
                                                style={{
                                                    background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', borderRadius: '8px',
                                                    height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                                                    cursor: 'pointer', color: '#ef4444', padding: '0 12px', fontSize: '0.8rem', fontWeight: 600
                                                }}
                                            >
                                                <FileText size={16} /> PDF
                                            </button>
                                            {/* Tooltip removed as text is explicit */}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--color-text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>Start Date</label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type="date"
                                        value={customStart}
                                        max={customEnd || new Date().toISOString().split('T')[0]}
                                        onChange={(e) => setCustomStart(e.target.value)}
                                        style={{
                                            width: '100%', padding: '12px', paddingRight: '40px',
                                            background: 'var(--color-bg-input)', border: '1px solid var(--color-border)',
                                            borderRadius: '12px', color: 'var(--color-text-main)', fontFamily: 'inherit',
                                            boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.05)'
                                        }}
                                    />
                                    <CalendarIcon size={18} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }} />
                                </div>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--color-text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>End Date</label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type="date"
                                        value={customEnd}
                                        min={customStart}
                                        max={new Date().toISOString().split('T')[0]}
                                        onChange={(e) => setCustomEnd(e.target.value)}
                                        style={{
                                            width: '100%', padding: '12px', paddingRight: '40px',
                                            background: 'var(--color-bg-input)', border: '1px solid var(--color-border)',
                                            borderRadius: '12px', color: 'var(--color-text-main)', fontFamily: 'inherit',
                                            boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.05)'
                                        }}
                                    />
                                    <CalendarIcon size={18} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }} />
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '10px' }}>
                                <div className="custom-tooltip-container">
                                    <button
                                        onClick={() => handleCustomExport('csv')}
                                        disabled={!customStart || !customEnd}
                                        className="btn-anim"
                                        style={{
                                            background: 'var(--color-bg-input)', border: `1px solid ${themeColor}`, cursor: 'pointer',
                                            opacity: (!customStart || !customEnd) ? 0.5 : 1,
                                            padding: '16px', borderRadius: '16px',
                                            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}
                                    >
                                        <FileSpreadsheet size={32} color={themeColor} />
                                    </button>
                                    <div className="custom-tooltip">CSV</div>
                                </div>
                                <div className="custom-tooltip-container">
                                    <button
                                        onClick={() => handleCustomExport('pdf')}
                                        disabled={!customStart || !customEnd}
                                        className="btn-anim"
                                        style={{
                                            background: 'var(--color-bg-input)', border: '1px solid #ef4444', cursor: 'pointer',
                                            opacity: (!customStart || !customEnd) ? 0.5 : 1,
                                            padding: '16px', borderRadius: '16px',
                                            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}
                                    >
                                        <FileText size={32} color="#ef4444" />
                                    </button>
                                    <div className="custom-tooltip">PDF</div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div style={{ padding: '16px 24px 24px', borderTop: '1px solid var(--color-border)' }}>
                    <button
                        onClick={onClose}
                        className="btn-anim btn-secondary btn-shadow-neutral"
                        style={{
                            width: '100%', padding: '12px'
                        }}
                    >
                        Close
                    </button>
                </div>


            </div>
        </div>
    );
};

export default ExportModal;

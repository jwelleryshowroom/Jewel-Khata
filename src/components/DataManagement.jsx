import React, { useState, useMemo } from 'react';
import { useInventory } from '../context/InventoryContext';
import { useAuth } from '../context/AuthContext';
import { format, parseISO, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, getISOWeek, getYear } from 'date-fns';
import { Trash2, AlertTriangle, PackageX, History, Database, CheckCircle2, FileText, ShieldAlert } from 'lucide-react';

const DataManagement = () => {
    // Switch to useInventory to access logs and products
    const { logs, deleteLogsByRange, clearLogs, clearProducts, resetDatabase } = useInventory();
    const { isAdmin } = useAuth();
    const [confirmModal, setConfirmModal] = useState({ show: false, action: null, title: '', message: '' });
    const [accessDenied, setAccessDenied] = useState(false);
    const [loading, setLoading] = useState(false);
    const [viewMode, setViewMode] = useState('day'); // 'day', 'week', 'month'

    // Group logs dynamically based on viewMode
    // Note: logs in InventoryContext are flat objects { date: ISOString, ... }
    const groups = useMemo(() => {
        const grouped = {};
        logs.forEach(t => {
            if (!t.date) return;
            const date = parseISO(t.date);
            let key, label, start, end;

            if (viewMode === 'day') {
                key = format(date, 'yyyy-MM-dd');
                label = format(date, 'MMMM d, yyyy');
                start = startOfDay(date);
                end = endOfDay(date);
            } else if (viewMode === 'week') {
                start = startOfWeek(date, { weekStartsOn: 1 });
                end = endOfWeek(date, { weekStartsOn: 1 });
                key = `${getYear(date)}-W${getISOWeek(date)}`;
                label = `Week ${getISOWeek(date)} (${format(start, 'MMM d')} - ${format(end, 'MMM d')})`;
            } else {
                key = format(date, 'yyyy-MM');
                label = format(date, 'MMMM yyyy');
                start = startOfMonth(date);
                end = endOfMonth(date);
            }

            if (!grouped[key]) {
                grouped[key] = { label, count: 0, start, end };
            }
            grouped[key].count += 1;
        });

        // Convert to array and sort descending
        return Object.values(grouped).sort((a, b) => b.start - a.start);
    }, [logs, viewMode]);

    const requestConfirmation = (actionType, data = null) => {
        if (!isAdmin) {
            setAccessDenied(true);
            return;
        }

        let title = '';
        let message = '';

        if (actionType === 'range') {
            title = `Delete ${viewMode === 'day' ? 'Day' : viewMode === 'week' ? 'Week' : 'Month'}?`;
            message = `Deleting: ${data.label}. This will remove ${data.count} log(s).`;
        } else if (actionType === 'clearLogs') {
            title = 'Clear All Logs?';
            message = 'This will generate a clean slate for transaction history. Product selection will remain.';
        } else if (actionType === 'clearProducts') {
            title = 'Clear All Products?';
            message = 'This will remove ALL items from inventory. Logs will remain but may refer to missing items.';
        } else if (actionType === 'reset') {
            title = 'Factory Reset?';
            message = 'DANGER: This will wipe EVERYTHING (Logs & Products). Using this looks like a new install.';
        }

        setConfirmModal({
            show: true,
            action: actionType,
            data,
            title,
            message
        });
    };

    const handleConfirm = async () => {
        setLoading(true);
        try {
            const { action, data } = confirmModal;

            if (action === 'range') {
                await deleteLogsByRange(data.start.toISOString(), data.end.toISOString());
            } else if (action === 'clearLogs') {
                await clearLogs();
            } else if (action === 'clearProducts') {
                await clearProducts();
            } else if (action === 'reset') {
                await resetDatabase();
            }

            setConfirmModal({ show: false, action: null, title: '', message: '' });
        } catch (error) {
            console.error(error);
        }
        setLoading(false);
    };

    return (
        <div style={{ padding: '0 4px', height: '100%', overflowY: 'auto', paddingBottom: '100px' }}>

            {/* Header */}
            <div className="card" style={{ marginBottom: '20px', padding: '20px', textAlign: 'center' }}>
                <h2 style={{ fontSize: '1.5rem', fontFamily: "'Playfair Display', serif", color: 'var(--color-primary)', marginBottom: '8px' }}>
                    Data Management
                </h2>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                    Manage your database storage and cleanup options.
                </p>
                {!isAdmin && (
                    <div style={{
                        marginTop: '12px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 12px',
                        borderRadius: '20px',
                        background: 'rgba(113, 128, 150, 0.1)',
                        color: 'var(--color-text-muted)',
                        fontSize: '0.8rem'
                    }}>
                        <ShieldAlert size={14} /> Read Only Mode
                    </div>
                )}
            </div>

            {/* Bulk Actions Section Used Requested */}
            <h3 style={{ fontSize: '1rem', color: 'var(--color-text-main)', marginBottom: '12px', paddingLeft: '8px' }}>Bulk Actions</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', marginBottom: '30px' }}>

                {/* Clear Logs */}
                <div className="card" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '4px solid var(--color-info)' }}>
                    <div style={{ background: 'var(--color-bg-input)', padding: '10px', borderRadius: '50%' }}>
                        <History size={24} color="var(--color-info)" />
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>Clear History</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Remove all transaction logs</div>
                    </div>
                    <button onClick={() => requestConfirmation('clearLogs')} className="btn-anim" style={{ padding: '8px 16px', background: 'var(--color-bg-input)', color: 'var(--color-text-main)', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600 }}>
                        Clear
                    </button>
                </div>

                {/* Clear Products */}
                <div className="card" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '4px solid var(--color-warning)' }}>
                    <div style={{ background: 'var(--color-bg-input)', padding: '10px', borderRadius: '50%' }}>
                        <PackageX size={24} color="var(--color-warning)" />
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>Clear Inventory</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Remove all products</div>
                    </div>
                    <button onClick={() => requestConfirmation('clearProducts')} className="btn-anim" style={{ padding: '8px 16px', background: 'var(--color-bg-input)', color: 'var(--color-text-main)', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600 }}>
                        Clear
                    </button>
                </div>

                {/* Confirm Reset */}
                <div className="card" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '4px solid var(--color-danger)' }}>
                    <div style={{ background: 'rgba(220, 38, 38, 0.1)', padding: '10px', borderRadius: '50%' }}>
                        <Database size={24} color="var(--color-danger)" />
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>Factory Reset</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Wipe everything & start fresh</div>
                    </div>
                    <button onClick={() => requestConfirmation('reset')} className="btn-anim btn-shadow-danger" style={{ padding: '8px 16px', background: 'var(--color-danger)', color: 'white', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600 }}>
                        Reset
                    </button>
                </div>
            </div>

            {/* Granular Management */}
            <h3 style={{ fontSize: '1rem', color: 'var(--color-text-main)', marginBottom: '12px', paddingLeft: '8px' }}>History Cleanup</h3>

            {/* Toggle Switch */}
            <div style={{ display: 'flex', marginBottom: '16px', backgroundColor: 'var(--color-bg-surface)', padding: '4px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                {['day', 'week', 'month'].map(mode => (
                    <button
                        key={mode}
                        onClick={() => setViewMode(mode)}
                        style={{
                            flex: 1,
                            padding: '8px',
                            borderRadius: 'var(--radius-sm)',
                            backgroundColor: viewMode === mode ? 'var(--color-primary)' : 'transparent',
                            color: viewMode === mode ? 'white' : 'var(--color-text-muted)',
                            fontWeight: 600,
                            textTransform: 'capitalize',
                            fontSize: '0.9rem',
                            transition: 'all 0.2s',
                            cursor: 'pointer'
                        }}
                    >
                        {mode}
                    </button>
                ))}
            </div>

            {/* Log List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {groups.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-muted)' }}>
                        <FileText size={48} style={{ marginBottom: '10px', opacity: 0.3 }} />
                        <p>No log history found.</p>
                    </div>
                ) : (
                    groups.map((group, index) => (
                        <div key={index} className="card" style={{ padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderLeft: '3px solid var(--color-border)' }}>
                            <div>
                                <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--color-text-main)' }}>
                                    {group.label}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                                    {group.count} Log Entry
                                </div>
                            </div>
                            <button
                                onClick={() => requestConfirmation('range', group)}
                                className="btn-anim"
                                style={{
                                    padding: '8px',
                                    color: 'var(--color-danger)',
                                    backgroundColor: 'var(--color-bg-input)',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer'
                                }}
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    ))
                )}
            </div>

            {/* Access Denied Modal */}
            {accessDenied && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1000,
                    backdropFilter: 'blur(5px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <div className="modal-glass" style={{ width: '85%', maxWidth: '320px', padding: '30px', borderRadius: '24px', textAlign: 'center' }}>
                        <div style={{ color: 'var(--color-danger)', marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
                            <div style={{ padding: '16px', background: 'rgba(220, 38, 38, 0.1)', borderRadius: '50%' }}>
                                <ShieldAlert size={36} />
                            </div>
                        </div>
                        <h3 style={{ fontSize: '1.25rem', marginBottom: '12px', color: 'var(--color-text-main)', fontFamily: "'Playfair Display', serif" }}>Access Denied</h3>
                        <p style={{ color: 'var(--color-text-muted)', marginBottom: '28px' }}>
                            Only Administrators can delete data. Please contact the owner.
                        </p>
                        <button
                            onClick={() => setAccessDenied(false)}
                            className="btn-anim"
                            style={{ width: '100%', backgroundColor: 'var(--color-bg-input)', color: 'var(--color-text-main)', borderRadius: '50px', padding: '12px', fontWeight: 600 }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* Confirmation Modal */}
            {confirmModal.show && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1000,
                    backdropFilter: 'blur(5px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <div className="modal-glass" style={{ width: '85%', maxWidth: '320px', padding: '30px', borderRadius: '24px', textAlign: 'center' }}>
                        <div style={{ color: 'var(--color-danger)', marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
                            <div style={{ padding: '16px', background: 'rgba(220, 38, 38, 0.1)', borderRadius: '50%' }}>
                                <AlertTriangle size={36} />
                            </div>
                        </div>
                        <h3 style={{ fontSize: '1.25rem', marginBottom: '12px', color: 'var(--color-text-main)', fontFamily: "'Playfair Display', serif" }}>
                            {confirmModal.title}
                        </h3>
                        <p style={{ color: 'var(--color-text-muted)', marginBottom: '28px', lineHeight: 1.5, fontSize: '0.95rem' }}>
                            {confirmModal.message}
                        </p>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button
                                onClick={() => setConfirmModal({ show: false, action: null, title: '', message: '' })}
                                className="btn-anim"
                                style={{ flex: 1, backgroundColor: 'var(--color-bg-input)', color: 'var(--color-text-main)', borderRadius: '50px', padding: '12px', fontWeight: 600, border: '1px solid var(--color-border)' }}
                                disabled={loading}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirm}
                                className="btn-anim btn-shadow-danger"
                                style={{ flex: 1, backgroundColor: 'var(--color-danger)', color: 'white', borderRadius: '50px', padding: '12px', fontWeight: 600 }}
                                disabled={loading}
                            >
                                {loading ? 'Processing...' : 'Confirm'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DataManagement;

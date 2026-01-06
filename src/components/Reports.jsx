import React, { useState, useMemo } from 'react';
import { useInventory } from '../context/InventoryContext';
import { format, isSameDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subDays, subWeeks, subMonths, isWithinInterval } from 'date-fns';
import { Download, Calendar as CalendarIcon, FileSpreadsheet, FileText, ChevronDown, Search, X } from 'lucide-react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import ExportModal from './ExportModal';



const Reports = () => {
    const { products, logs } = useInventory();
    const [dateRange, setDateRange] = useState({ start: new Date(), end: new Date() });
    const [filterLabel, setFilterLabel] = useState('Today');
    // --- Filter Logic ---
    const [activeTab, setActiveTab] = useState('today');
    const [showCalendar, setShowCalendar] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearchFocused, setIsSearchFocused] = useState(false);

    const applyFilter = (type) => {
        const now = new Date();
        let start = now, end = now;
        let label = 'Today';

        if (type === 'today') {
            start = now; end = now; label = 'Today';
            setActiveTab('today');
        } else if (type === 'week') {
            start = startOfWeek(now, { weekStartsOn: 1 }); end = endOfWeek(now, { weekStartsOn: 1 }); label = 'This Week';
            setActiveTab('week');
        } else if (type === 'month') {
            start = startOfMonth(now); end = endOfMonth(now); label = 'This Month';
            setActiveTab('month');
        } else if (type === 'custom') {
            setActiveTab('custom');
            setShowCalendar(true);
            return; // Don't set range yet, wait for selection
        }

        setDateRange({ start, end });
        setFilterLabel(label);
        setShowCalendar(false);
    };

    const handleCustomDate = (date) => {
        setDateRange({ start: date, end: date });
        setFilterLabel(format(date, 'dd MMM yyyy'));
        setActiveTab('custom');
        setShowCalendar(false);
    };

    // --- Core Calculation Logic ---
    const getLedgerData = (start, end) => {
        const startDate = new Date(start); startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(end); endDate.setHours(23, 59, 59, 999);
        const isDaily = isSameDay(startDate, endDate);

        if (isDaily) {
            // Daily View: Product Summary (1 row per product)
            // Fix: derived from logs + products to include deleted items
            const relevantIds = new Set(products.map(p => p.id));
            logs.forEach(log => {
                const logDate = new Date(log.timestamp ? log.timestamp.seconds * 1000 : log.date);
                if (isSameDay(logDate, startDate)) {
                    relevantIds.add(log.productId);
                }
            });

            return Array.from(relevantIds).map(pid => {
                const product = products.find(p => p.id === pid);

                // Closing = Stock - (Future Logs > End of Today)
                const futureLogs = logs.filter(log => {
                    const logDate = new Date(log.timestamp ? log.timestamp.seconds * 1000 : log.date).getTime();
                    return logDate > endDate.getTime() && log.productId === pid;
                });

                let closingStock = product ? product.quantity : 0; // If deleted, assume 0 current stock unless calc proves otherwise
                futureLogs.forEach(log => {
                    if (log.type === 'add') closingStock -= log.quantityChange;
                    else if (log.type === 'sell') closingStock += log.quantityChange;
                });

                // Activity Today
                const rangeLogs = logs.filter(log => {
                    const logDate = new Date(log.timestamp ? log.timestamp.seconds * 1000 : log.date);
                    return isWithinInterval(logDate, { start: startDate, end: endDate }) && log.productId === pid;
                });
                const added = rangeLogs.filter(l => l.type === 'add').reduce((sum, l) => sum + l.quantityChange, 0);
                const sold = rangeLogs.filter(l => l.type === 'sell').reduce((sum, l) => sum + l.quantityChange, 0);
                const openingStock = closingStock - added + sold;

                // Name/Category Resolution
                // Find any log for this product to get snapshot if product is missing
                const anyLog = logs.find(l => l.productId === pid);
                const name = product?.name || anyLog?.productName || 'Unknown Item';
                const category = product?.category || anyLog?.category || '-';
                const isDeleted = !product;

                return {
                    id: pid,
                    date: startDate,
                    name,
                    category,
                    isDeleted,
                    opening: openingStock,
                    added,
                    sold,
                    closing: closingStock
                };
            }).filter(row => row.added > 0 || row.sold > 0); // Only show items with activity today 
            // Line 95: .filter(row => row.added > 0 || row.sold > 0);
            // So yes, Daily View is an ACTIVITY view.
            // So I will keep that filter.


        } else {
            // Range View: Daily Breakdown (Row per Date + Product)
            // 1. Identify Days with Activity
            const activityMap = {}; // "yyyy-MM-dd-productId": { date, product, added, sold }

            logs.forEach(log => {
                const logDate = new Date(log.timestamp ? log.timestamp.seconds * 1000 : log.date);
                if (isWithinInterval(logDate, { start: startDate, end: endDate })) {
                    const dateKey = format(logDate, 'yyyy-MM-dd');
                    const key = `${dateKey}-${log.productId}`;

                    if (!activityMap[key]) {
                        const product = products.find(p => p.id === log.productId);
                        // Use Snapshot -> Live Data -> Fallback
                        const name = log.productName || product?.name || 'Unknown Item';
                        const category = log.category || product?.category || '-';
                        // If we have a snapshot but no live product, it's deleted
                        const isDeleted = !product && log.productName;

                        activityMap[key] = {
                            id: key,
                            date: logDate, // Store actual date obj
                            productId: log.productId,
                            name: name,
                            category: category,
                            isDeleted: isDeleted, // Flag for UI styling
                            added: 0,
                            sold: 0
                        };
                    }
                    if (log.type === 'add') activityMap[key].added += log.quantityChange;
                    else if (log.type === 'sell') activityMap[key].sold += log.quantityChange;
                }
            });

            // 2. Convert to Array and Calc Stocks
            return Object.values(activityMap).map(row => {
                // Determine End of THIS Day
                const rowDateEnd = new Date(row.date); rowDateEnd.setHours(23, 59, 59, 999);

                // Get Product Current Qty
                const product = products.find(p => p.id === row.productId);
                const currentQty = product ? product.quantity : 0;

                // Steps back from NOW to End of Row Date
                const futureLogs = logs.filter(log => {
                    const logDate = new Date(log.timestamp ? log.timestamp.seconds * 1000 : log.date).getTime();
                    return logDate > rowDateEnd.getTime() && log.productId === row.productId;
                });

                let closingStock = currentQty;
                futureLogs.forEach(log => {
                    if (log.type === 'add') closingStock -= log.quantityChange;
                    else if (log.type === 'sell') closingStock += log.quantityChange;
                });

                const openingStock = closingStock - row.added + row.sold;

                return {
                    ...row,
                    opening: openingStock,
                    closing: closingStock
                };
            }).sort((a, b) => b.date - a.date); // Newest Date First
        }
    };

    const ledgerData = useMemo(() => getLedgerData(dateRange.start, dateRange.end), [products, logs, dateRange]);


    // --- Calendar Activity Indicators ---
    const getTileContent = ({ date, view }) => {
        if (view !== 'month') return null;

        // Check if any log exists for this date
        const hasActivity = logs.some(log => {
            const logDate = new Date(log.timestamp ? log.timestamp.seconds * 1000 : log.date);
            return isSameDay(logDate, date);
        });

        if (hasActivity) {
            return (
                <div style={{
                    position: 'absolute',
                    bottom: '6px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-primary)',
                    boxShadow: '0 0 4px rgba(184, 134, 11, 0.6)'
                }} />
            );
        }
        return null;
    };


    // --- Export Functions ---
    const handleExport = (start, end, type) => {
        const data = getLedgerData(start, end);
        const label = isSameDay(start, end) ? format(start, 'dd MMM yyyy') : `${format(start, 'dd MMM')} - ${format(end, 'dd MMM')}`;
        const isDaily = isSameDay(start, end);

        if (type === 'pdf') {
            const doc = new jsPDF();
            doc.text(`Stock Report: ${label}`, 14, 15);

            let tableColumn = ["Product", "Category", "Opening", "In", "Out", "Closing"];
            if (!isDaily) tableColumn.unshift("Date");

            const tableRows = data.map(row => {
                const r = [row.name, row.category.toUpperCase(), row.opening, row.added, row.sold, row.closing];
                if (!isDaily) r.unshift(format(row.date, 'dd MMM'));
                return r;
            });

            autoTable(doc, {
                head: [tableColumn],
                body: tableRows,
                startY: 20,
                headStyles: { fillColor: [184, 134, 11] }
            });
            doc.save(`stock_report_${format(start, 'yyyy-MM-dd')}.pdf`);
        } else {
            let headers = "Product,Category,Opening,In,Out,Closing\n";
            if (!isDaily) headers = "Date," + headers;

            const rows = data.map(row => {
                let r = `${row.name},${row.category.toUpperCase()},${row.opening},${row.added},${row.sold},${row.closing}`;
                if (!isDaily) r = `${format(row.date, 'dd MMM')},` + r;
                return r;
            }).join("\n");

            const blob = new Blob([headers + rows], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `stock_report_${format(start, 'yyyy-MM-dd')}.csv`;
            a.click();
        }
        setShowExportModal(false);
    };

    const isDailyView = isSameDay(dateRange.start, dateRange.end);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>

            {/* Header / Filter Tabs */}
            <div style={{ marginBottom: '20px', flexShrink: 0 }}>
                {/* Tabs */}
                <div className="reports-filter-wrapper" style={{
                    display: 'flex',
                    background: 'var(--color-bg-surface)',
                    borderRadius: '50px',
                    padding: '8px', // Increased padding to prevent hover clipping
                    boxShadow: 'var(--shadow-sm)',
                    marginBottom: '16px',
                    border: '1px solid var(--color-border)',
                    overflowX: 'auto'
                }}>
                    {[
                        { id: 'today', label: 'Today ☀️' },
                        { id: 'week', label: 'Week 📅' },
                        { id: 'month', label: 'Month 🗓️' },
                        { id: 'custom', label: (activeTab === 'custom' && !showCalendar) ? filterLabel : 'Select Date 📆' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => applyFilter(tab.id)}
                            className="btn-anim reports-filter-btn"
                            style={{
                                flex: 1,
                                whiteSpace: 'nowrap',
                                padding: '10px 16px',
                                border: 'none',
                                borderRadius: '50px',
                                background: activeTab === tab.id ? 'var(--color-primary)' : 'transparent',
                                color: activeTab === tab.id ? 'white' : 'var(--color-text-muted)',
                                fontWeight: 600,
                                cursor: 'pointer',
                                // transition: 'all 0.3s ease',
                                minWidth: 'fit-content'
                            }}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Range Display & Actions with Expanding Search */}
                <div className={`reports-actions-bar ${isSearchFocused || searchQuery ? 'search-active' : ''}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '4px', transition: 'all 0.3s ease' }}>

                    {/* Date Information */}
                    <div className="date-info" style={{ flexShrink: 0, transition: 'all 0.3s ease' }}>
                        <div className="responsive-subtitle" style={{ color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            Currently Viewing
                        </div>
                        <div className="responsive-title" style={{
                            fontWeight: 'bold',
                            color: 'var(--color-text-main)',
                            fontFamily: "'Playfair Display', serif",
                            display: 'flex', alignItems: 'center', gap: '8px',
                            whiteSpace: 'nowrap'
                        }}>
                            {isSameDay(dateRange.start, dateRange.end)
                                ? format(dateRange.start, 'dd MMM yyyy')
                                : `${format(dateRange.start, 'dd MMM')} - ${format(dateRange.end, 'dd MMM yyyy')}`
                            }
                        </div>
                    </div>

                    {/* Expanding Search Bar */}
                    <div style={{
                        flex: 1,
                        display: 'flex',
                        justifyContent: 'flex-end',
                        margin: '0 8px'
                    }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            background: 'var(--color-bg-input)',
                            borderRadius: '50px',
                            padding: '0 10px',
                            height: '40px',
                            boxShadow: isSearchFocused ? '0 4px 12px rgba(0,0,0,0.1)' : '0 2px 4px rgba(0,0,0,0.05)',
                            border: isSearchFocused ? '1px solid var(--color-primary)' : '1px solid transparent',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            width: isSearchFocused || searchQuery ? '100%' : '40px',
                            maxWidth: '500px',
                            cursor: 'text',
                            overflow: 'hidden'
                        }}
                            onClick={() => {
                                const input = document.getElementById('reports-search-input');
                                if (input) input.focus();
                            }}
                        >
                            <Search
                                size={18}
                                color={isSearchFocused ? "var(--color-primary)" : "var(--color-text-muted)"}
                                style={{ minWidth: '18px' }}
                            />
                            <input
                                id="reports-search-input"
                                type="text"
                                placeholder="Search..."
                                value={searchQuery}
                                onFocus={() => setIsSearchFocused(true)}
                                onBlur={() => !searchQuery && setIsSearchFocused(false)}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{
                                    border: 'none',
                                    outline: 'none',
                                    marginLeft: '10px',
                                    width: '100%',
                                    fontSize: '0.9rem',
                                    color: 'var(--color-text-main)',
                                    background: 'transparent',
                                    opacity: isSearchFocused || searchQuery ? 1 : 0,
                                    transition: 'opacity 0.2s ease 0.1s'
                                }}
                            />
                            {searchQuery && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setSearchQuery('');
                                    }}
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'var(--color-text-muted)', minWidth: '16px' }}
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Export Button */}
                    <div className="custom-tooltip-container" style={{ flexShrink: 0 }}>
                        <button
                            onClick={() => setShowExportModal(true)}
                            className="btn btn-anim btn-shadow-primary export-btn"
                            style={{
                                padding: '0 20px',
                                height: '40px', // Uniform height
                                borderRadius: '50px',
                                background: 'var(--color-primary)',
                                color: 'white',
                                border: 'none',
                                display: 'flex', alignItems: 'center', gap: '8px',
                                boxShadow: '0 4px 12px rgba(184, 134, 11, 0.3)',
                                cursor: 'pointer',
                                fontWeight: 600,
                                fontSize: '0.9rem',
                            }}
                        >
                            <Download size={18} />
                            <span className="btn-text">Export</span>
                        </button>
                        <div className="custom-tooltip">Export Data</div>
                    </div>
                </div>
            </div>

            {/* Calendar Overlay (Transparent Theme) */}
            {showCalendar && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
                    <div style={{ background: 'var(--color-bg-card)', backdropFilter: 'blur(20px)', padding: '20px', borderRadius: '24px', maxWidth: '350px', width: '90%', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
                        <h4 style={{ textAlign: 'center', margin: '0 0 16px', color: 'var(--color-primary)', fontFamily: "'Playfair Display', serif" }}>Select Date 📆</h4>
                        <Calendar
                            onChange={handleCustomDate}
                            value={dateRange.start}
                            maxDate={new Date()}
                            tileContent={getTileContent}
                        />
                        <button onClick={() => setShowCalendar(false)} className="btn-anim btn-secondary btn-shadow-neutral" style={{ width: '100%', padding: '12px', marginTop: '16px' }}>Cancel</button>
                    </div>
                </div>
            )}

            {/* Export Modal */}
            <ExportModal
                isOpen={showExportModal}
                onClose={() => setShowExportModal(false)}
                onExport={handleExport}
            />

            {/* Data Table */}
            <div className="card" style={{ padding: 0, overflow: 'hidden', flex: 1, display: 'flex', flexDirection: 'column', borderTop: '4px solid var(--color-primary)' }}>
                <div style={{ overflowY: 'auto' }}>
                    <table className="reports-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                        <thead style={{ position: 'sticky', top: 0, backgroundColor: 'var(--color-bg-surface)', zIndex: 5, boxShadow: '0 1px 0 var(--color-border)' }}>
                            <tr style={{ textAlign: 'left', color: 'var(--color-text-muted)' }}>
                                {!isDailyView && <th style={{ padding: '12px' }}>Date</th>}
                                <th style={{ padding: '12px' }}>Product</th>
                                <th style={{ padding: '12px', textAlign: 'center' }}>Opening</th>
                                <th style={{ padding: '12px', textAlign: 'center', color: 'var(--color-success)' }}>In</th>
                                <th style={{ padding: '12px', textAlign: 'center', color: 'var(--color-danger)' }}>Out</th>
                                <th style={{ padding: '12px', textAlign: 'center', fontWeight: 'bold' }}>Closing</th>
                            </tr>
                        </thead>
                        <tbody>
                            {ledgerData.filter(row => row.name.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 ? (
                                <tr><td colSpan={!isDailyView ? "6" : "5"} style={{ padding: '20px', textAlign: 'center' }}>
                                    {ledgerData.length === 0 ? "No activity found for this period." : "No matching products found."}
                                </td></tr>
                            ) : (
                                ledgerData.filter(row => row.name.toLowerCase().includes(searchQuery.toLowerCase())).map((row, index) => (
                                    <tr key={index} style={{ borderBottom: '1px solid var(--color-bg-body)' }}>
                                        {!isDailyView && (
                                            <td style={{ padding: '12px', whiteSpace: 'nowrap', fontWeight: 500, color: 'var(--color-primary)' }}>
                                                {format(row.date, 'dd MMM')}
                                            </td>
                                        )}
                                        <td style={{ padding: '12px' }}>
                                            <div style={{ fontWeight: 600, color: 'var(--color-text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                {row.name}
                                                {row.isDeleted && (
                                                    <span style={{
                                                        fontSize: '0.65em',
                                                        padding: '2px 6px',
                                                        borderRadius: '4px',
                                                        background: 'rgba(239, 68, 68, 0.1)',
                                                        color: 'var(--color-danger)',
                                                        border: '1px solid rgba(239, 68, 68, 0.2)',
                                                        textTransform: 'uppercase',
                                                        letterSpacing: '0.5px'
                                                    }}>
                                                        Deleted
                                                    </span>
                                                )}
                                            </div>
                                            <div className="product-subtitle" style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>{row.category}</div>
                                        </td>
                                        <td style={{ padding: '12px', textAlign: 'center' }}>{row.opening}</td>
                                        <td style={{ padding: '12px', textAlign: 'center', color: 'var(--color-success)' }}>
                                            {row.added > 0 ? `+${row.added}` : '-'}
                                        </td>
                                        <td style={{ padding: '12px', textAlign: 'center', color: 'var(--color-danger)' }}>
                                            {row.sold > 0 ? `-${row.sold}` : '-'}
                                        </td>
                                        <td style={{ padding: '12px', textAlign: 'center', fontWeight: 'bold', color: 'var(--color-primary)' }}>
                                            {row.closing}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Reports;

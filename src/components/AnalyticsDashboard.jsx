import React, { useState, useMemo } from 'react';
import { useInventory } from '../context/InventoryContext';
import { useTheme } from '../context/ThemeContext';
import {
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { X, TrendingUp, Award, PieChart as PieIcon, Calendar } from 'lucide-react';
import { format, subDays, startOfDay, isSameDay, parseISO } from 'date-fns';

const AnalyticsDashboard = ({ onClose }) => {
    const { theme } = useTheme();
    const { products, logs } = useInventory();

    // Initial state setup
    const [timeRange, setTimeRange] = useState(7); // 1, 7, 30 days

    // Hybrid Palette: Stock vs Sold
    const CHART_COLORS = {
        'Gold (Stock)': '#FFD700',   // Bright Gold
        'Gold (Sold)': '#B8860B',    // Dark Goldenrod
        'Silver (Stock)': '#E0E0E0', // Light Silver
        'Silver (Sold)': '#757575',  // Dark Gray
        'Other': '#4CAF50'
    };

    const themeColor = theme === 'dark' ? '#E2E8F0' : '#2D3748';
    const gridColor = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';

    // Custom Tooltip Style (Dark Mode Friendly)
    const tooltipContentStyle = {
        backgroundColor: theme === 'dark' ? '#1E293B' : '#FFFFFF',
        borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : '#E2E8F0',
        borderRadius: '12px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        padding: '12px'
    };

    const tooltipItemStyle = {
        color: theme === 'dark' ? '#F8FAFC' : '#1E293B',
        fontSize: '0.9rem',
        fontWeight: 500
    };

    // --- Data Processing ---

    // 1. Sales Trend (Line Chart)
    const salesTrendData = useMemo(() => {
        const data = [];
        const daysToProcess = timeRange;
        for (let i = daysToProcess - 1; i >= 0; i--) {
            const date = subDays(new Date(), i);

            const dailySells = logs.filter(log =>
                log.type === 'sell' &&
                isSameDay(parseISO(log.date), date)
            ).reduce((sum, log) => sum + log.quantityChange, 0);

            data.push({
                date: format(date, 'MMM d'),
                quantity: dailySells
            });
        }
        return data;
    }, [logs, timeRange]);

    // 2. Top Sellers Helper
    const getTopSellers = (categoryFilter) => {
        const itemSales = {};
        logs.forEach(log => {
            if (log.type === 'sell') {
                const product = products.find(p => p.id === log.productId);

                // Determine Category: Log snapshot > Live Product > 'Other'
                const rawCat = log.category || product?.category || 'Other';
                const pCat = rawCat.trim().toLowerCase();
                const filter = categoryFilter ? categoryFilter.toLowerCase() : null;

                if (!filter || pCat === filter) {
                    // Determine Name: Log snapshot > Live Product
                    const name = log.productName || product?.name;

                    if (name) {
                        if (!itemSales[name]) itemSales[name] = 0;
                        itemSales[name] += log.quantityChange;
                    }
                }
            }
        });

        return Object.entries(itemSales)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 5);
    };

    const topGoldData = useMemo(() => getTopSellers('Gold'), [logs, products, timeRange]);
    const topSilverData = useMemo(() => getTopSellers('Silver'), [logs, products, timeRange]);

    // 3. Hybrid Pie Data (Stock + Sales)
    const hybridPieData = useMemo(() => {
        let goldStock = 0, silverStock = 0;
        let goldSold = 0, silverSold = 0;

        // Calculate Stock (Snapshot)
        products.forEach(p => {
            const cat = (p.category || 'Other').toLowerCase();
            if (cat === 'gold') goldStock += p.quantity;
            if (cat === 'silver') silverStock += p.quantity;
        });

        // Calculate Sales (In Selected Range)
        const cutoff = subDays(new Date(), timeRange);
        logs.forEach(log => {
            if (log.type === 'sell' && parseISO(log.date) >= cutoff) {
                const product = products.find(p => p.id === log.productId);
                // Stock vs Sold should also account for deleted items if logs exist
                const rawCat = log.category || product?.category || 'Other';
                const cat = rawCat.toLowerCase();
                if (cat === 'gold') goldSold += log.quantityChange;
                if (cat === 'silver') silverSold += log.quantityChange;
            }
        });

        // If no sales, filtering removes 0 values to keep chart clean
        const data = [
            { name: 'Gold (Stock)', value: goldStock },
            { name: 'Silver (Stock)', value: silverStock },
            { name: 'Gold (Sold)', value: goldSold },
            { name: 'Silver (Sold)', value: silverSold }
        ].filter(d => d.value > 0);

        return data;
    }, [products, logs, timeRange]);


    return (
        <div className="modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 1100,
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '10px'
        }}>
            <div className="modal-glass" style={{
                width: '100%', maxWidth: '1000px', height: '90vh',
                borderRadius: '24px', position: 'relative',
                display: 'flex', flexDirection: 'column',
                overflow: 'hidden',
                background: theme === 'dark' ? 'rgba(30, 41, 59, 0.95)' : 'rgba(255, 255, 255, 0.95)'
            }}>
                {/* Header */}
                <div style={{
                    padding: '20px',
                    borderBottom: '1px solid var(--color-border)',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                }}>
                    <h2 style={{
                        margin: 0, fontFamily: "'Playfair Display', serif",
                        color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '10px'
                    }}>
                        <TrendingUp size={24} /> Analytics Dashboard
                    </h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}>
                        <X size={24} />
                    </button>
                </div>

                {/* Content (Scrollable) */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>

                    {/* Time Range Selector (Ascending Order) */}
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '30px', gap: '10px' }}>
                        {[
                            { label: 'Today', value: 1 },
                            { label: '7 Days', value: 7 },
                            { label: '30 Days', value: 30 }
                        ].map((btn) => (
                            <button
                                key={btn.value}
                                onClick={() => setTimeRange(btn.value)}
                                className="btn-anim"
                                style={{
                                    padding: '8px 16px',
                                    borderRadius: '20px',
                                    border: timeRange === btn.value ? 'none' : '1px solid var(--color-border)',
                                    background: timeRange === btn.value ? 'var(--color-primary)' : 'transparent',
                                    color: timeRange === btn.value ? 'white' : 'var(--color-text-muted)',
                                    cursor: 'pointer',
                                    fontWeight: 600,
                                    fontSize: '0.9rem'
                                }}
                            >
                                {btn.label}
                            </button>
                        ))}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', paddingBottom: '40px' }}>

                        {/* Sales Trend Chart (Collapsible) */}
                        <div className="card" style={{
                            padding: '20px',
                            borderRadius: '20px',
                            border: '1px solid var(--color-border)',
                            /* Smart Layout: Expand only on 30 Days view */
                            gridColumn: timeRange === 30 ? '1 / -1' : 'auto'
                        }}>
                            <h3 style={{ marginTop: 0, marginBottom: '20px', fontSize: '1.1rem', color: themeColor, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Calendar size={18} color="var(--color-primary)" /> Sales Trend
                            </h3>
                            <div style={{ height: '300px', width: '100%' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={salesTrendData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                                        <XAxis dataKey="date" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                                        <YAxis stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                                        <Tooltip
                                            contentStyle={tooltipContentStyle}
                                            itemStyle={tooltipItemStyle}
                                            cursor={{ stroke: 'var(--color-text-muted)', strokeWidth: 1, strokeDasharray: '4 4' }}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="quantity"
                                            name="Sold"
                                            stroke="#B8860B"
                                            strokeWidth={3}
                                            dot={{ r: 4, fill: '#B8860B', strokeWidth: 0 }}
                                            activeDot={{ r: 7, strokeWidth: 0 }}
                                            animationDuration={1500}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Hybrid Stock/Sales Mix */}
                        <div className="card" style={{ padding: '20px', borderRadius: '20px', border: '1px solid var(--color-border)' }}>
                            <h3 style={{ marginTop: 0, marginBottom: '20px', fontSize: '1.1rem', color: themeColor, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <PieIcon size={18} color="var(--color-primary)" /> Stock vs Sold
                            </h3>
                            <div style={{ height: '300px', width: '100%' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={hybridPieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={3}
                                            minAngle={5}
                                            dataKey="value"
                                            nameKey="name"
                                        >
                                            {hybridPieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={CHART_COLORS[entry.name] || '#999'} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={tooltipContentStyle}
                                            itemStyle={tooltipItemStyle}
                                        />
                                        <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '0.8rem' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Top Gold Sellers */}
                        <div className="card" style={{ padding: '20px', borderRadius: '20px', border: '1px solid var(--color-border)' }}>
                            <h3 style={{ marginTop: 0, marginBottom: '20px', fontSize: '1.1rem', color: themeColor, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Award size={18} color="#FFD700" /> Top Gold Sold
                            </h3>
                            <div style={{ height: '300px', width: '100%' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={topGoldData} layout="vertical" margin={{ left: 0, right: 30, top: 0, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                                        <XAxis type="number" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} hide />
                                        <YAxis dataKey="name" type="category" width={90} stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                                        <Tooltip
                                            cursor={{ fill: 'transparent' }}
                                            contentStyle={tooltipContentStyle}
                                            itemStyle={tooltipItemStyle}
                                        />
                                        <Bar dataKey="value" name="Qty" fill="#FFD700" radius={[0, 4, 4, 0]} barSize={24} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Top Silver Sellers */}
                        <div className="card" style={{ padding: '20px', borderRadius: '20px', border: '1px solid var(--color-border)' }}>
                            <h3 style={{ marginTop: 0, marginBottom: '20px', fontSize: '1.1rem', color: themeColor, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Award size={18} color="#C0C0C0" /> Top Silver Sold
                            </h3>
                            <div style={{ height: '300px', width: '100%' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={topSilverData} layout="vertical" margin={{ left: 0, right: 30, top: 0, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                                        <XAxis type="number" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} hide />
                                        <YAxis dataKey="name" type="category" width={90} stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                                        <Tooltip
                                            cursor={{ fill: 'transparent' }}
                                            contentStyle={tooltipContentStyle}
                                            itemStyle={tooltipItemStyle}
                                        />
                                        <Bar dataKey="value" name="Qty" fill="#C0C0C0" radius={[0, 4, 4, 0]} barSize={24} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                    </div>

                    <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.8rem', paddingBottom: '20px' }}>
                        <strong>Stock vs Sold</strong> compares current inventory with sales in selected period.<br />
                        Bright colors = Stock, Darker colors = Sold.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsDashboard;

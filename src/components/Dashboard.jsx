import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { useTheme } from '../context/ThemeContext';
import SmartTooltip from './SmartTooltip';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import { Plus, Minus, Search, Trash2, Filter, ChevronDown, Check, X, TrendingDown, Package } from 'lucide-react';

const Dashboard = () => {
    const { products, addProduct, updateStock, deleteProduct, loading } = useInventory(); // Added deleteProduct
    const [activeTab, setActiveTab] = useState('gold');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showActionModal, setShowActionModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearchFocused, setIsSearchFocused] = useState(false);

    // Action Modal State
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [actionType, setActionType] = useState('add');
    const [actionAmount, setActionAmount] = useState('');

    // Delete Modal State
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [productToDelete, setProductToDelete] = useState(null);
    const [duplicateProduct, setDuplicateProduct] = useState(null);

    // New Product State
    const [newProduct, setNewProduct] = useState({
        name: '',
        quantity: '',
        minLimit: ''
    });
    const [errors, setErrors] = useState({});
    const [actionError, setActionError] = useState('');

    const filteredProducts = products.filter(p =>
        p.category === activeTab &&
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleAddProduct = async (e) => {
        e.preventDefault();
        const newErrors = {};

        // Custom Validation
        if (!newProduct.name.trim()) newErrors.name = "Name is required";
        if (!newProduct.quantity) newErrors.quantity = "Initial Quantity is required";

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        // 1. Check for Duplicate (Backup in case onBlur missed it)
        const existing = products.find(p =>
            p.name.toLowerCase() === newProduct.name.trim().toLowerCase() &&
            p.category === activeTab
        );

        if (existing) {
            setDuplicateProduct(existing);
            return; // Intercept!
        }

        // 2. Proceed if New
        // Default Min Limit to 1 if empty
        const finalMinLimit = newProduct.minLimit ? Number(newProduct.minLimit) : 1;

        const success = await addProduct({
            name: newProduct.name,
            quantity: Number(newProduct.quantity),
            minLimit: finalMinLimit,
            category: activeTab
        });
        if (success) {
            setShowAddModal(false);
            setNewProduct({ name: '', quantity: '', minLimit: '' });
            setErrors({});
        }
    };

    const handleNameBlur = () => {
        if (!newProduct.name.trim()) return;

        const existing = products.find(p =>
            p.name.toLowerCase() === newProduct.name.trim().toLowerCase() &&
            p.category === activeTab
        );

        if (existing) {
            setDuplicateProduct(existing);
        }
    };

    const handleSmartAction = (type) => {
        // Transition to Action Modal
        setShowAddModal(false);
        setDuplicateProduct(null);
        setNewProduct({ name: '', quantity: '', minLimit: '' });

        // Open Action Modal for the existing item
        openActionModal(duplicateProduct, type);
    };

    const handleStockAction = async (e) => {
        e.preventDefault();
        if (!selectedProduct) return;

        if (!actionAmount || Number(actionAmount) <= 0) {
            setActionError("Please enter a valid amount");
            return;
        }

        const success = await updateStock(
            selectedProduct.id,
            selectedProduct.quantity,
            Number(actionAmount),
            actionType
        );

        if (success) {
            setShowActionModal(false);
            setActionAmount('');
            setActionError('');
            setSelectedProduct(null);
        }
    };

    const handleDeleteClick = (product) => {
        setProductToDelete(product);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (productToDelete) {
            await deleteProduct(productToDelete.id);
            setShowDeleteModal(false);
            setProductToDelete(null);
        }
    };

    const openActionModal = (product, type) => {
        setSelectedProduct(product);
        setActionType(type);
        setActionError(''); // Clear previous errors
        setShowActionModal(true);
    };

    if (loading) return <div style={{ padding: '20px', textAlign: 'center' }}>Loading Inventory...</div>;

    const themeColor = activeTab === 'gold' ? '#B8860B' : '#718096';
    const gradient = activeTab === 'gold'
        ? 'linear-gradient(135deg, #B8860B 0%, #FFD700 100%)'
        : 'linear-gradient(135deg, #718096 0%, #A0AEC0 100%)';

    return (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100%', overflow: 'hidden' }}>

            {/* Toolbar: Tabs & Actions */}
            <div className={`dashboard-controls-wrapper ${isSearchFocused || searchQuery ? 'search-active' : ''}`} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '4px',
                marginBottom: '16px',
                gap: '16px',
            }}>
                {/* Left: Tabs */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {['gold', 'silver'].map(cat => (
                        <button
                            key={cat}
                            onClick={() => setActiveTab(cat)}
                            className="btn-anim dashboard-cat-tab"
                            style={{
                                padding: '8px 20px',
                                borderRadius: '50px',
                                border: activeTab === cat ? 'none' : '1px solid var(--color-border)',
                                background: activeTab === cat ? gradient : 'var(--color-bg-surface)',
                                color: activeTab === cat ? 'white' : 'var(--color-text-muted)',
                                fontWeight: '600',
                                textTransform: 'capitalize',
                                fontSize: '0.9rem',
                                cursor: 'pointer',
                                minWidth: '80px',
                                boxShadow: activeTab === cat ? '0 4px 10px rgba(0,0,0,0.15)' : '0 2px 4px rgba(0,0,0,0.02)'
                            }}
                        >
                            <span className="dashboard-tab-label">{cat}</span>
                            <span className="dashboard-tab-symbol" style={{ display: 'none', fontSize: '1.2rem', fontWeight: 'bold' }}>
                                {cat === 'gold' ? 'G' : 'S'}
                            </span>
                        </button>
                    ))}
                </div>

                {/* Right: Search & Add */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1 1 auto', justifyContent: 'flex-end' }}>
                    {/* Expanding Search Bar */}
                    <div className="dashboard-search-bar" style={{
                        display: 'flex',
                        alignItems: 'center',
                        background: 'var(--color-bg-input)',
                        backdropFilter: 'blur(10px)',
                        borderRadius: '50px',
                        padding: '0 10px',
                        height: '44px',
                        boxShadow: isSearchFocused ? '0 4px 12px rgba(0,0,0,0.1)' : '0 2px 4px rgba(0,0,0,0.05)',
                        border: isSearchFocused ? `1px solid ${themeColor}` : '1px solid transparent',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        width: isSearchFocused || searchQuery ? '220px' : '44px',
                        cursor: 'text',
                        overflow: 'hidden'
                    }}
                        onClick={() => {
                            const input = document.getElementById('dashboard-search-input');
                            if (input) input.focus();
                        }}
                    >
                        <Search
                            size={20}
                            color={isSearchFocused ? themeColor : "var(--color-text-muted)"}
                            style={{ minWidth: '20px', marginLeft: '2px' }}
                        />
                        <input
                            id="dashboard-search-input"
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
                                fontSize: '0.95rem',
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
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    <button
                        onClick={() => setShowAddModal(true)}
                        className="btn btn-anim btn-shadow-primary dashboard-add-btn"
                        style={{
                            background: gradient,
                            color: 'white',
                            padding: '0 20px',
                            height: '44px',
                            fontSize: '0.9rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            borderRadius: '50px',
                            fontWeight: 600,
                            boxShadow: '0 4px 12px rgba(184, 134, 11, 0.25)',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        <Plus size={18} /> <span className="dashboard-action-label">New Item</span>
                    </button>
                </div>
            </div>
            {/* Compact List */}
            <div style={{ flex: 1, overflowY: 'auto', paddingBottom: '20px' }}>
                {filteredProducts.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-muted)' }}>
                        <Package size={48} style={{ opacity: 0.2, marginBottom: '10px' }} />
                        <p>No {activeTab} items yet.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {filteredProducts.map(product => {
                            const isLowStock = product.quantity <= product.minLimit;
                            return (
                                <div key={product.id} className="card" style={{
                                    padding: '12px 16px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    borderLeft: isLowStock ? '4px solid var(--color-danger)' : `4px solid ${themeColor}`,
                                    backgroundColor: isLowStock ? 'var(--color-bg-card-error)' : 'var(--color-bg-card)',
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                                    marginBottom: 0
                                }}>
                                    {/* Left: Product Info */}
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ fontWeight: '600', fontSize: '1rem', color: 'var(--color-text-main)' }}>{product.name}</span>
                                            {isLowStock && (
                                                <div style={{ marginLeft: '6px' }}>
                                                    <SmartTooltip text="Low Stock Warning">
                                                        <TrendingDown size={16} color="var(--color-danger)" strokeWidth={2.5} />
                                                    </SmartTooltip>
                                                </div>
                                            )}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                                            Min: {product.minLimit}
                                        </div>
                                    </div>

                                    {/* Center: Quantity */}
                                    <div style={{ textAlign: 'center', padding: '0 20px' }}>
                                        <div style={{ fontSize: '1.25rem', fontWeight: '800', color: themeColor }}>
                                            {product.quantity}
                                        </div>
                                        <div style={{ fontSize: '0.6rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', letterSpacing: '0.5px' }}>Stock</div>
                                    </div>

                                    {/* Right: Actions */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <SmartTooltip text="Add Stock">
                                            <button
                                                onClick={() => openActionModal(product, 'add')}
                                                className="btn-anim btn-shadow-success"
                                                style={{
                                                    width: '32px', height: '32px',
                                                    borderRadius: '50%',
                                                    border: '1px solid var(--color-success)',
                                                    color: 'var(--color-success)',
                                                    backgroundColor: 'rgba(46, 125, 50, 0.05)',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <Plus size={16} />
                                            </button>
                                        </SmartTooltip>
                                        <SmartTooltip text="Sell Item">
                                            <button
                                                onClick={() => openActionModal(product, 'sell')}
                                                className="btn-anim btn-shadow-danger"
                                                style={{
                                                    width: '32px', height: '32px',
                                                    borderRadius: '50%',
                                                    border: '1px solid var(--color-danger)',
                                                    color: 'var(--color-danger)',
                                                    backgroundColor: 'rgba(198, 40, 40, 0.05)',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <Minus size={16} />
                                            </button>
                                        </SmartTooltip>
                                        <div style={{ width: '1px', height: '20px', backgroundColor: 'var(--color-border)', margin: '0 4px' }}></div>
                                        <SmartTooltip text="Delete">
                                            <button
                                                onClick={() => handleDeleteClick(product)}
                                                style={{
                                                    color: 'var(--color-text-muted)',
                                                    background: 'none', border: 'none',
                                                    cursor: 'pointer',
                                                    opacity: 0.6,
                                                    padding: '4px'
                                                }}
                                                onMouseEnter={e => e.currentTarget.style.color = 'var(--color-danger)'}
                                                onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-muted)'}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </SmartTooltip>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Glassmorphism Add Modal */}
            {showAddModal && (
                <div className="modal-overlay" style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1000,
                    backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <div className="modal-glass" style={{
                        width: '90%', maxWidth: '350px', padding: '30px',
                        borderRadius: '20px',
                        position: 'relative'
                    }}>
                        <button
                            onClick={() => {
                                setShowAddModal(false);
                                setDuplicateProduct(null);
                            }}
                            style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}
                        >
                            <X size={20} />
                        </button>

                        <h3 style={{ marginTop: 0, color: themeColor, fontFamily: "'Playfair Display', serif", textAlign: 'center' }}>
                            {duplicateProduct ? 'Found in Inventory' : `Add ${activeTab} Item`}
                        </h3>

                        {duplicateProduct ? (
                            <div style={{ textAlign: 'center', marginTop: '20px', animation: 'fadeIn 0.3s' }}>
                                <div style={{
                                    background: activeTab === 'gold' ? 'rgba(184, 134, 11, 0.1)' : 'rgba(113, 128, 150, 0.1)',
                                    padding: '16px',
                                    borderRadius: '16px',
                                    marginBottom: '20px',
                                    border: activeTab === 'gold' ? '1px solid rgba(184, 134, 11, 0.2)' : '1px solid rgba(113, 128, 150, 0.2)'
                                }}>
                                    <p style={{ margin: '0 0 8px 0', fontSize: '1.1rem', fontWeight: 600, color: themeColor }}>
                                        {duplicateProduct.name}
                                    </p>
                                    <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                                        Current Stock: <strong style={{ color: 'var(--color-text-main)', fontSize: '1rem' }}>{duplicateProduct.quantity}</strong>
                                    </div>
                                </div>

                                <p style={{ fontSize: '0.9rem', marginBottom: '20px', color: 'var(--color-text-muted)' }}>
                                    This item is already in your inventory.<br />Would you like to add stock or sell it instead?
                                </p>

                                <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                                    <button
                                        onClick={() => handleSmartAction('add')}
                                        className="btn-anim"
                                        style={{
                                            flex: 1,
                                            padding: '12px',
                                            borderRadius: '12px',
                                            background: 'rgba(46, 125, 50, 0.1)',
                                            color: 'var(--color-success)',
                                            border: '1px solid var(--color-success)',
                                            fontWeight: 600,
                                            cursor: 'pointer'
                                        }}>
                                        + Add Stock
                                    </button>
                                    <button
                                        onClick={() => handleSmartAction('sell')}
                                        className="btn-anim"
                                        style={{
                                            flex: 1,
                                            padding: '12px',
                                            borderRadius: '12px',
                                            background: 'rgba(198, 40, 40, 0.1)',
                                            color: 'var(--color-danger)',
                                            border: '1px solid var(--color-danger)',
                                            fontWeight: 600,
                                            cursor: 'pointer'
                                        }}>
                                        - Sell Item
                                    </button>
                                </div>

                                <button
                                    onClick={() => setDuplicateProduct(null)}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: 'var(--color-text-muted)',
                                        fontSize: '0.85rem',
                                        cursor: 'pointer',
                                        padding: '5px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '6px',
                                        width: '100%',
                                        marginTop: '8px'
                                    }}
                                >
                                    <span style={{ fontSize: '1.2em' }}>←</span> Continue Editing Name
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleAddProduct} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '20px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>Product Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={newProduct.name}
                                        onChange={e => {
                                            setNewProduct({ ...newProduct, name: e.target.value });
                                            if (errors.name) setErrors({ ...errors, name: null });
                                        }}
                                        onBlur={handleNameBlur}
                                        style={{
                                            width: '100%', padding: '12px', borderRadius: '12px',
                                            border: errors.name ? '1px solid var(--color-danger)' : '1px solid var(--color-border)',
                                            backgroundColor: 'var(--color-bg-input)', color: 'var(--color-text-main)',
                                            transition: 'border-color 0.2s'
                                        }}
                                        placeholder="e.g. Diamond Ring"
                                    />
                                    {errors.name && <div style={{ color: 'var(--color-danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.name}</div>}
                                </div>
                                <div style={{ display: 'flex', gap: '12px' }}>
                                    <div style={{ flex: 1 }}>
                                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>Initial Qty</label>
                                        <input
                                            type="number" inputMode="decimal"
                                            required
                                            value={newProduct.quantity}
                                            onChange={e => {
                                                setNewProduct({ ...newProduct, quantity: e.target.value });
                                                if (errors.quantity) setErrors({ ...errors, quantity: null });
                                            }}
                                            style={{
                                                width: '100%', padding: '12px', borderRadius: '12px',
                                                border: errors.quantity ? '1px solid var(--color-danger)' : '1px solid var(--color-border)',
                                                backgroundColor: 'var(--color-bg-input)', color: 'var(--color-text-main)'
                                            }}
                                        />
                                        {errors.quantity && <div style={{ color: 'var(--color-danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.quantity}</div>}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <label style={{ marginBottom: '6px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            Low Stock Alert
                                        </label>
                                        <input
                                            type="number" inputMode="decimal"
                                            value={newProduct.minLimit}
                                            onChange={e => setNewProduct({ ...newProduct, minLimit: e.target.value })}
                                            placeholder="Default: 1"
                                            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-input)', color: 'var(--color-text-main)' }}
                                        />
                                    </div>
                                </div>
                                <button type="submit" className="btn btn-anim btn-shadow-primary" style={{
                                    marginTop: '10px',
                                    padding: '12px',
                                    background: gradient,
                                    color: 'white',
                                    borderRadius: '50px',
                                    fontWeight: 600,
                                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                                }}>
                                    Add Item
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}

            {/* Glassmorphism Action Modal */}
            {showActionModal && selectedProduct && (
                <div className="modal-overlay" style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1000,
                    backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <div className="modal-glass" style={{
                        width: '90%', maxWidth: '300px', padding: '30px',
                        borderRadius: '20px',
                        textAlign: 'center'
                    }}>
                        <h3 style={{ marginTop: 0, color: actionType === 'add' ? 'var(--color-success)' : 'var(--color-danger)', fontFamily: "'Playfair Display', serif" }}>
                            {actionType === 'add' ? 'Restock' : 'Sell Item'}
                        </h3>
                        <p style={{ margin: '0 0 20px', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                            {selectedProduct.name} <br />
                            <span style={{ fontSize: '0.8rem' }}>(Current: {selectedProduct.quantity})</span>
                        </p>

                        <form onSubmit={handleStockAction} noValidate>
                            <input
                                type="number" inputMode="decimal"
                                autoFocus
                                required
                                min="1"
                                value={actionAmount}
                                onChange={e => {
                                    setActionAmount(e.target.value);
                                    if (actionError) setActionError('');
                                }}
                                style={{
                                    width: '100%', padding: '12px',
                                    borderRadius: '12px',
                                    border: actionError ? '1px solid var(--color-danger)' : '1px solid var(--color-border)',
                                    marginBottom: actionError ? '8px' : '20px',
                                    fontSize: '1.5rem', textAlign: 'center', fontWeight: 'bold',
                                    backgroundColor: 'var(--color-bg-input)',
                                    color: 'var(--color-text-main)'
                                }}
                            />
                            {actionError && <div style={{ color: 'var(--color-danger)', fontSize: '0.8rem', marginBottom: '16px', fontWeight: 500 }}>{actionError}</div>}

                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button type="button" onClick={() => setShowActionModal(false)} className="btn-anim btn-secondary btn-shadow-neutral" style={{ flex: 1, padding: '10px' }}>Cancel</button>
                                <button
                                    type="submit"
                                    className={`btn btn-anim ${actionType === 'add' ? 'btn-shadow-success' : 'btn-shadow-danger'}`}
                                    style={{
                                        flex: 1,
                                        padding: '10px',
                                        backgroundColor: actionType === 'add' ? 'var(--color-success)' : 'var(--color-danger)',
                                        color: 'white',
                                        borderRadius: '50px'
                                    }}
                                >
                                    Confirm
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modern Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={showDeleteModal}
                productName={productToDelete?.name}
                onConfirm={confirmDelete}
                onCancel={() => setShowDeleteModal(false)}
            />
        </div>
    );
};

export default Dashboard;

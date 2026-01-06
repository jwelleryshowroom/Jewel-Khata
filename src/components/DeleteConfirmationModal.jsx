import React from 'react';
import { Trash2 } from 'lucide-react';

const DeleteConfirmationModal = ({ isOpen, productName, onConfirm, onCancel }) => {
    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1100,
            backdropFilter: 'blur(5px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
        }} onClick={onCancel}>
            <div
                className="modal-content modal-glass"
                style={{
                    width: '90%', maxWidth: '320px', padding: '30px',
                    borderRadius: '32px',
                    textAlign: 'center',
                    position: 'relative',
                    overflow: 'hidden'
                }}
                onClick={e => e.stopPropagation()}
            >
                {/* Decorative Gold sheen/glow via pseudo-element simulation or simple gradient border top */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'linear-gradient(90deg, transparent, #B8860B, transparent)', opacity: 0.5 }}></div>

                <div style={{
                    width: '72px', height: '72px',
                    borderRadius: '50%',
                    background: 'rgba(220, 38, 38, 0.1)',
                    color: '#DC2626',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 20px',
                    boxShadow: '0 10px 20px rgba(220, 38, 38, 0.1)'
                }}>
                    <Trash2 size={32} strokeWidth={1.5} />
                </div>

                <h3 style={{ margin: '0 0 12px', fontFamily: "'Playfair Display', serif", fontSize: '1.5rem', color: 'var(--color-text-main)' }}>Delete Item?</h3>

                <p style={{ margin: '0 0 28px', color: 'var(--color-text-muted)', lineHeight: '1.6' }}>
                    Are you sure you want to delete <br />
                    <span style={{ fontWeight: 700, color: 'var(--color-primary-dark)', fontSize: '1.1rem' }}>"{productName}"</span>?
                    <br /><span style={{ fontSize: '0.85rem', opacity: 0.8 }}>This action cannot be undone.</span>
                </p>

                <div style={{ display: 'flex', gap: '16px' }}>
                    <button
                        onClick={onCancel}
                        className="btn-anim btn-shadow-neutral"
                        style={{
                            flex: 1, padding: '14px',
                            background: 'var(--color-bg-input)',
                            border: '1px solid var(--color-primary)',
                            borderRadius: '50px',
                            fontWeight: 600,
                            color: 'var(--color-primary)',
                            cursor: 'pointer',
                            fontSize: '0.95rem'
                        }}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className="btn-anim btn-shadow-danger"
                        style={{
                            flex: 1, padding: '14px',
                            background: 'linear-gradient(135deg, #DC2626 0%, #B91C1C 100%)',
                            border: 'none',
                            borderRadius: '50px',
                            fontWeight: 600,
                            color: 'white',
                            cursor: 'pointer',
                            boxShadow: '0 8px 20px rgba(220, 38, 38, 0.25)',
                            fontSize: '0.95rem'
                        }}
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DeleteConfirmationModal;

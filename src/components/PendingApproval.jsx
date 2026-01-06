import React from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, LogOut } from 'lucide-react';

const PendingApproval = () => {
    const { user, logout } = useAuth();
    const bgImage = '/jewellery_bg.png';
    const bgImageSmall = '/jewellery_bg_small.png';

    return (
        <div style={{
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundImage: `url("${bgImage}"), url("${bgImageSmall}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            position: 'relative'
        }}>
            {/* Overlay */}
            <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)'
            }}></div>

            <div style={{
                animation: 'fadeIn 0.8s ease-out',
                backgroundColor: 'rgba(20, 20, 20, 0.4)',
                backdropFilter: 'blur(12px)',
                padding: '40px',
                borderRadius: 'var(--radius-lg)',
                boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
                width: '90%', maxWidth: '400px',
                textAlign: 'center', zIndex: 10,
                border: '1px solid rgba(255, 215, 0, 0.3)'
            }}>
                <div style={{ color: '#F59E0B', marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
                    <ShieldAlert size={48} strokeWidth={1.5} />
                </div>
                <h1 style={{
                    fontFamily: "'Playfair Display', serif",
                    color: 'var(--color-primary)',
                    marginBottom: '10px',
                    fontSize: '1.8rem'
                }}>Access Pending</h1>

                <p style={{ color: '#d1d5db', marginBottom: '30px' }}>
                    Hello <b>{user.displayName}</b>,<br /><br />
                    Your account is waiting for administrator approval.
                    <br />
                    <code style={{
                        background: 'rgba(255, 255, 255, 0.1)',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        display: 'block',
                        margin: '16px 0',
                        color: '#fbbf24',
                        border: '1px solid rgba(255, 255, 255, 0.1)'
                    }}>{user.email}</code>
                </p>

                <button
                    onClick={logout}
                    className="btn"
                    style={{
                        width: '100%',
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        color: 'white',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        padding: '12px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                        borderRadius: '50px',
                        transition: 'all 0.2s ease',
                        cursor: 'pointer'
                    }}
                    onMouseOver={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseOut={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                        e.currentTarget.style.transform = 'translateY(0)';
                    }}
                >
                    <LogOut size={18} /> Logout
                </button>
            </div>
        </div>
    );
};

export default PendingApproval;

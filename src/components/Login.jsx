import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const { login } = useAuth();
    const [error, setError] = useState('');
    // Using the generated luxury jewellery showroom background
    const bgImage = '/jewellery_bg.png';
    const bgImageSmall = '/jewellery_bg_small.png';

    const handleLogin = async () => {
        try {
            setError('');
            await login();
        } catch (err) {
            console.error(err);
            setError('Failed to sign in. Please check your internet or configuration.');
        }
    };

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
            {/* Overlay for readability */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.6)', // Darker overlay for luxury feel
                backdropFilter: 'blur(4px)'
            }}></div>

            <div style={{
                animation: 'fadeIn 0.8s ease-out',
                backgroundColor: 'rgba(20, 20, 20, 0.4)', // Dark transparent
                backdropFilter: 'blur(12px)', // Heavy blur
                padding: '40px',
                borderRadius: 'var(--radius-lg)',
                boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
                width: '90%',
                maxWidth: '400px',
                textAlign: 'center',
                zIndex: 10,
                border: '1px solid rgba(255, 215, 0, 0.3)' // Subtle Gold border
            }}>
                <div style={{ marginBottom: '24px' }}>
                    <h1 style={{
                        fontFamily: "'Playfair Display', serif",
                        fontSize: '2.5rem',
                        color: 'var(--color-primary)',
                        marginBottom: '8px'
                    }}>Jewel Khata</h1>
                    <p style={{ color: 'var(--color-text-muted)' }}>Inventory Management</p>
                </div>

                {error && (
                    <div style={{
                        backgroundColor: '#fee2e2',
                        color: '#991b1b',
                        padding: '12px',
                        borderRadius: '12px',
                        marginBottom: '24px',
                        fontSize: '0.9rem',
                        border: '1px solid #fecaca'
                    }}>
                        {error}
                    </div>
                )}

                <button
                    onClick={handleLogin}
                    className="btn"
                    style={{
                        width: '100%',
                        backgroundColor: '#ffffff',
                        color: '#374151',
                        border: '1px solid #e5e7eb',
                        padding: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '12px',
                        borderRadius: '50px', // Pill shape
                        fontSize: '1rem',
                        fontWeight: 500,
                        transition: 'all 0.2s ease',
                        boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                        cursor: 'pointer'
                    }}
                    onMouseOver={(e) => {
                        e.currentTarget.style.backgroundColor = '#f9fafb';
                        e.currentTarget.style.borderColor = '#d1d5db';
                        e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
                    }}
                    onMouseOut={(e) => {
                        e.currentTarget.style.backgroundColor = '#ffffff';
                        e.currentTarget.style.borderColor = '#e5e7eb';
                        e.currentTarget.style.boxShadow = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';
                    }}
                >
                    <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style={{ width: '18px', height: '18px' }} />
                    Continue with Google
                </button>
            </div>
        </div>
    );
};

export default Login;

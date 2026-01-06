import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { LogOut, User, PieChart } from 'lucide-react';
import AnalyticsDashboard from './AnalyticsDashboard';

const Header = ({ setCurrentView }) => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [showMenu, setShowMenu] = useState(false);
    const [showAnalytics, setShowAnalytics] = useState(false);
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [showBanner, setShowBanner] = useState(true);
    const [isIOS, setIsIOS] = useState(false);

    React.useEffect(() => {
        // Check if the event fired before this component mounted
        if (window.deferredPrompt) {
            setDeferredPrompt(window.deferredPrompt);
        }

        const handler = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
            window.deferredPrompt = e;
        };
        window.addEventListener('beforeinstallprompt', handler);

        // iOS detection
        const userAgent = window.navigator.userAgent.toLowerCase();
        const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;

        if (isIosDevice && !isStandalone) {
            setIsIOS(true);
        }

        return () => window.removeEventListener('beforeinstallprompt', handler);
    }, []);

    const handleInstallClick = () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            deferredPrompt.userChoice.then((choiceResult) => {
                if (choiceResult.outcome === 'accepted') {
                    setDeferredPrompt(null);
                }
            });
        } else if (isIOS) {
            // Simple alert for iOS instructions
            alert("To install on iOS:\n1. Tap the 'Share' button at the bottom\n2. Scroll down and tap 'Add to Home Screen' ➕");
        }
    };

    return (
        <>
            <header className="layout-header" style={{
                padding: '20px 0',
                marginBottom: '10px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexShrink: 0
            }}>
                <div>
                    <h1 style={{
                        fontSize: '2rem',
                        fontWeight: '700',
                        background: 'linear-gradient(135deg, #B8860B 0%, #D4AF37 100%)', // Gold Gradient
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        lineHeight: 1.1,
                        fontFamily: '"Playfair Display", serif',
                        letterSpacing: '-0.5px',
                        margin: 0,
                        filter: 'drop-shadow(0 2px 4px rgba(184, 134, 11, 0.2))' // Subtle animated glow
                    }}>
                        Jewel Khata
                    </h1>
                    <p style={{
                        margin: '2px 0 0 0',
                        fontSize: '0.75rem',
                        color: 'var(--color-text-muted)',
                        letterSpacing: '0.1em',
                        fontWeight: 500,
                        textTransform: 'uppercase',
                        opacity: 0.8
                    }}>Inventory Management</p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    {/* Analytics Button */}
                    <button
                        onClick={() => setShowAnalytics(true)}
                        className="btn-anim"
                        style={{
                            fontSize: '1.2rem',
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            background: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(255, 255, 255, 0.8)',
                            backdropFilter: 'blur(8px)',
                            border: '1px solid var(--color-border)',
                            color: 'var(--color-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer'
                        }}
                    >
                        <PieChart size={20} />
                    </button>

                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="btn-anim"
                        style={{
                            fontSize: '1.2rem',
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            background: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(255, 255, 255, 0.8)',
                            backdropFilter: 'blur(8px)',
                            border: theme === 'dark' ? '1px solid rgba(255,255,255,0.2)' : '1px solid rgba(184, 134, 11, 0.2)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            boxShadow: theme === 'dark' ? 'none' : '0 2px 8px rgba(184, 134, 11, 0.1)',
                            color: theme === 'dark' ? '#FFD700' : '#F59E0B'
                        }}
                    >
                        {theme === 'dark' ? '🌙' : '☀️'}
                    </button>

                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={() => setShowMenu(!showMenu)}
                            style={{
                                width: '46px',
                                height: '46px',
                                borderRadius: '50%',
                                background: 'rgba(255, 255, 255, 0.6)',
                                backdropFilter: 'blur(10px)',
                                border: '1px solid rgba(184, 134, 11, 0.3)',
                                color: '#B8860B', // Gold Icon
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                boxShadow: '0 4px 15px rgba(184, 134, 11, 0.15)',
                                transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.transform = 'scale(1.05)';
                                e.currentTarget.style.boxShadow = '0 6px 20px rgba(184, 134, 11, 0.25)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.transform = 'scale(1)';
                                e.currentTarget.style.boxShadow = '0 4px 15px rgba(184, 134, 11, 0.15)';
                            }}
                        >
                            <User size={22} />
                        </button>

                        {showMenu && (
                            <div style={{
                                position: 'absolute',
                                top: '120%',
                                right: 0,
                                backgroundColor: theme === 'dark' ? 'rgba(30, 41, 59, 0.8)' : 'rgba(255, 255, 255, 0.85)', // Glassy
                                backdropFilter: 'blur(16px)',
                                WebkitBackdropFilter: 'blur(16px)',
                                border: theme === 'dark' ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.5)',
                                borderRadius: '24px',
                                boxShadow: theme === 'dark'
                                    ? '0 20px 50px -10px rgba(0, 0, 0, 0.5)'
                                    : '0 20px 40px -10px rgba(184, 134, 11, 0.1), 0 0 0 1px rgba(255, 255, 255, 0.6) inset', // Premium glass shadow
                                padding: '16px',
                                width: '260px',
                                zIndex: 1000,
                                animation: 'modalScaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                                transformOrigin: 'top right'
                            }}>
                                <div style={{ padding: '0 8px 12px 8px', borderBottom: '1px solid var(--color-border)', marginBottom: '8px' }}>
                                    <div style={{ fontWeight: '700', fontSize: '1rem', color: 'var(--color-text-main)', fontFamily: "'Outfit', sans-serif" }}>{user?.displayName || 'User'}</div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</div>
                                </div>

                                {(deferredPrompt || isIOS) && (
                                    <button
                                        onClick={handleInstallClick}
                                        style={{
                                            width: '100%',
                                            padding: '12px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            backgroundColor: 'var(--color-bg-input)',
                                            color: '#B8860B',
                                            fontSize: '0.95rem',
                                            borderRadius: '12px',
                                            justifyContent: 'flex-start',
                                            marginBottom: '8px',
                                            fontWeight: 600,
                                            border: 'none',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-primary-light)'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--color-bg-input)'}
                                    >
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                            <polyline points="7 10 12 15 17 10"></polyline>
                                            <line x1="12" y1="15" x2="12" y2="3"></line>
                                        </svg>
                                        Install App
                                    </button>
                                )}

                                <button
                                    onClick={() => {
                                        setCurrentView('settings');
                                        setShowMenu(false);
                                    }}
                                    style={{
                                        width: '100%',
                                        padding: '12px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        color: 'var(--color-text-main)',
                                        fontSize: '0.95rem',
                                        borderRadius: '12px',
                                        justifyContent: 'flex-start',
                                        marginBottom: '4px',
                                        border: 'none',
                                        background: 'transparent',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.backgroundColor = 'var(--color-bg-input)';
                                        e.currentTarget.style.transform = 'translateY(-1px)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.backgroundColor = 'transparent';
                                        e.currentTarget.style.transform = 'translateY(0)';
                                    }}
                                >
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
                                        <circle cx="12" cy="12" r="3"></circle>
                                    </svg>
                                    Manage Data
                                </button>

                                <button
                                    onClick={logout}
                                    style={{
                                        width: '100%',
                                        padding: '12px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        color: 'var(--color-danger)',
                                        fontSize: '0.95rem',
                                        borderRadius: '12px',
                                        justifyContent: 'flex-start',
                                        border: 'none',
                                        background: 'transparent',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.backgroundColor = 'var(--color-bg-card-error)';
                                        e.currentTarget.style.transform = 'translateY(-1px)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.backgroundColor = 'transparent';
                                        e.currentTarget.style.transform = 'translateY(0)';
                                    }}
                                >
                                    <LogOut size={18} /> Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {(deferredPrompt || isIOS) && showBanner && (
                <div style={{
                    position: 'fixed',
                    bottom: '24px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 'calc(100% - 32px)',
                    maxWidth: '400px',
                    backgroundColor: theme === 'dark' ? 'rgba(30, 41, 59, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                    padding: '16px',
                    borderRadius: '16px',
                    boxShadow: theme === 'dark' ? '0 10px 40px rgba(0,0,0,0.6)' : '0 10px 40px rgba(184, 134, 11, 0.2)',
                    border: theme === 'dark' ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    zIndex: 2000,
                    animation: 'modalScaleIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                            background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(184, 134, 11, 0.15)',
                            borderRadius: '12px',
                            padding: '10px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <img src="/logo.png?v=2" alt="App Icon" style={{ width: '24px', height: '24px', borderRadius: '4px' }} />
                        </div>
                        <div>
                            <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-text-main)' }}>Install App</h4>
                            <p style={{ margin: '2px 0 0 0', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Tap to add to Home Screen</p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setShowBanner(false);
                            }}
                            style={{
                                padding: '8px',
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                color: 'var(--color-text-muted)',
                                display: 'flex',
                                opacity: 0.7
                            }}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                        <button
                            onClick={handleInstallClick}
                            className="btn-primary"
                            style={{
                                padding: '10px 20px',
                                fontSize: '0.9rem',
                                borderRadius: '10px',
                                whiteSpace: 'nowrap',
                                boxShadow: '0 4px 12px rgba(184, 134, 11, 0.3)'
                            }}
                        >
                            Install
                        </button>
                    </div>
                </div>
            )}
            {showAnalytics && <AnalyticsDashboard onClose={() => setShowAnalytics(false)} />}
        </>
    );
};

const Layout = ({ children, setCurrentView }) => {
    return (
        <div className="container">
            <Header setCurrentView={setCurrentView} />
            <main style={{
                flex: 1,
                minHeight: 0, // Critical for nested scroll
                overflow: 'hidden', // Contain scrolling to children
                display: 'flex',
                flexDirection: 'column'
            }}>
                {children}
            </main>
        </div>
    );
};

export default Layout;

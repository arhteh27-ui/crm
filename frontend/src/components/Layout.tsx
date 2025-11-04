import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import {
    Users,
    Database,
    Phone,
    User,
    BarChart3,
    LogOut,
    Bell,
    Settings,
    Sun,
    Moon
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export const Layout: React.FC = () => {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();
    const location = useLocation();
    const [theme, setTheme] = useState<'dark' | 'light'>('dark');

    useEffect(() => {
        const savedTheme = localStorage.getItem('theme') as 'dark' | 'light' || 'dark';
        setTheme(savedTheme);
        document.documentElement.setAttribute('data-theme', savedTheme);
    }, []);

    const toggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path: string) => {
        return location.pathname === path;
    };

    // Навигация для администратора
    const adminNav = [
        { path: '/call', icon: Phone, label: 'Звонить' },
        { path: '/admin/users', icon: Users, label: 'Пользователи' },
        { path: '/admin/databases', icon: Database, label: 'Базы данных' },
        { path: '/statistics', icon: BarChart3, label: 'Статистика' },
        { path: '/profile', icon: User, label: 'Профиль' }
    ];

    // Навигация для менеджера
    const managerNav = [
        { path: '/call', icon: Phone, label: 'Обзвон' },
        { path: '/statistics', icon: BarChart3, label: 'Статистика' },
        { path: '/profile', icon: User, label: 'Профиль' }
    ];

    const navigation = user?.role === 'admin' ? adminNav : managerNav;

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            height: '100vh',
            background: 'var(--color-bg)',
            color: 'var(--color-text-main)'
        }}>
            {/* Header */}
            <header style={{
                position: 'fixed',
                top: '20px',
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 999,
                width: 'calc(100% - 40px)',
                maxWidth: '1400px',
                pointerEvents: 'none'
            }}>
                <div style={{
                    pointerEvents: 'auto',
                    padding: '10px',
                    background: 'var(--color-bg-card)',
                    borderRadius: 'var(--border-radius-card)',
                    border: 'var(--border)',
                    boxShadow: 'var(--shadow-main)',
                    display: 'grid',
                    gridTemplateColumns: 'auto 1fr auto',
                    alignItems: 'center',
                    gap: '20px'
                }}>
                    {/* Logo */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                    }}>
                        <div style={{
                            width: '18px',
                            height: '18px',
                            borderRadius: '50%',
                            background: 'var(--color-accent)',
                            boxShadow: 'var(--shadow-main)'
                        }}></div>
                        <span style={{
                            fontWeight: 700,
                            color: 'var(--color-accent)',
                            fontFamily: 'var(--font-heading)',
                            letterSpacing: '1px'
                        }}>CRM</span>
                        <span style={{
                            fontWeight: 700,
                            color: 'var(--color-accent)',
                            fontFamily: 'var(--font-heading)',
                            letterSpacing: '1px'
                        }}>ЗВОНКИ</span>
                    </div>

                    {/* Navigation */}
                    <nav style={{
                        display: 'flex',
                        justifyContent: 'center'
                    }}>
                        <div style={{
                            display: 'flex',
                            gap: '16px',
                            alignItems: 'center'
                        }}>
                            {navigation.map((item) => {
                                const Icon = item.icon;
                                const active = isActive(item.path);
                                return (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        style={{
                                            color: active ? 'var(--color-text-main)' : 'var(--color-text-second)',
                                            textDecoration: 'none',
                                            fontWeight: 600,
                                            padding: '6px 10px',
                                            borderRadius: '8px',
                                            transition: 'background-color 0.2s, color 0.2s',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            whiteSpace: 'nowrap',
                                            fontSize: '0.95rem',
                                            background: active ? 'rgba(255,255,255,0.05)' : 'transparent'
                                        }}
                                        onMouseEnter={(e) => {
                                            if (!active) {
                                                e.currentTarget.style.color = 'var(--color-text-main)';
                                                e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                                            }
                                        }}
                                        onMouseLeave={(e) => {
                                            if (!active) {
                                                e.currentTarget.style.color = 'var(--color-text-second)';
                                                e.currentTarget.style.background = 'transparent';
                                            }
                                        }}
                                    >
                                        <Icon size={16} />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </nav>

                    {/* Right Actions */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                    }}>
                        <button
                            onClick={toggleTheme}
                            style={{
                                background: 'var(--color-bg-card)',
                                border: 'var(--border)',
                                padding: '4px',
                                borderRadius: '10px',
                                cursor: 'pointer',
                                transition: 'transform 0.2s',
                                color: 'var(--color-accent)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                        >
                            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                        </button>
                        <button
                            style={{
                                background: 'var(--color-bg-card)',
                                border: 'var(--border)',
                                padding: '4px',
                                borderRadius: '10px',
                                cursor: 'pointer',
                                transition: 'transform 0.2s',
                                color: 'var(--color-text-second)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                        >
                            <Bell size={18} />
                        </button>
                        <button
                            style={{
                                background: 'var(--color-bg-card)',
                                border: 'var(--border)',
                                padding: '4px',
                                borderRadius: '10px',
                                cursor: 'pointer',
                                transition: 'transform 0.2s',
                                color: 'var(--color-text-second)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                        >
                            <Settings size={18} />
                        </button>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '15px',
                            background: 'rgba(255,255,255,0.05)',
                            padding: '4px 20px',
                            borderRadius: '999px',
                            border: 'var(--border)',
                            transition: 'transform 0.2s, box-shadow 0.2s'
                        }}>
                            {user?.avatar_url ? (
                                <img
                                    src={user.avatar_url.startsWith('http') ? user.avatar_url : `http://localhost:5000${user.avatar_url}`}
                                    alt={user.username}
                                    style={{
                                        width: '28px',
                                        height: '28px',
                                        borderRadius: '50%',
                                        objectFit: 'cover',
                                        border: '2px solid var(--color-accent)'
                                    }}
                                />
                            ) : (
                                <div style={{
                                    width: '28px',
                                    height: '28px',
                                    borderRadius: '50%',
                                    background: 'var(--color-text-second)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#fff',
                                    fontWeight: 700,
                                    fontSize: '0.9rem'
                                }}>
                                    {user?.username.charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                lineHeight: 1
                            }}>
                                <span style={{
                                    fontSize: '0.95rem',
                                    fontWeight: 700,
                                    color: 'var(--color-text-main)'
                                }}>{user?.full_name}</span>
                                <span style={{
                                    fontSize: '0.7rem',
                                    color: 'var(--color-text-second)',
                                    textTransform: 'uppercase'
                                }}>
                                    {user?.role === 'admin' ? 'ADMIN' : 'MANAGER'}
                                </span>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            style={{
                                background: 'var(--color-bg-card)',
                                border: 'var(--border)',
                                padding: '4px',
                                borderRadius: '10px',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                color: 'var(--color-text-second)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'rgba(255,0,0,0.1)';
                                e.currentTarget.style.color = '#ff5555';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'var(--color-bg-card)';
                                e.currentTarget.style.color = 'var(--color-text-second)';
                            }}
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </div>
            </header>

            {/* Spacer */}
            <div style={{ height: '100px' }}></div>

            {/* Main Content */}
            <main style={{
                flex: 1,
                overflowY: 'auto',
                overflowX: 'hidden'
            }}>
                <div style={{
                    padding: '0 var(--space-xl)',
                    maxWidth: '1400px',
                    margin: '0 auto'
                }}>
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

import React, { useState, useEffect } from 'react';
import { Upload, Clock, Bell, User as UserIcon, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { clientService, userService } from '../services';
import { AvatarUploadModal } from '../components/AvatarUploadModal';

interface CallbackClient {
    id: number;
    company_name: string;
    ceo_name?: string;
    phone: string;
    callback_datetime?: string;
    callback_notes?: string;
    transferred_to?: number;
    transferred_notes?: string;
    birthdate?: string;
    address?: string;
    passport?: string;
    snils?: string;
    inn?: string;
}

// interface Notebook {
//     id: number;
//     client_id: number;
//     content: string;
//     created_at: string;
//     client_name?: string;
// }

// interface Speech {
//     id: number;
//     title: string;
//     content: string;
//     is_favorite: boolean;
//     created_at: string;
// }

export const Profile: React.FC = () => {
    const { user, updateUser } = useAuthStore();
    const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
    const [callbackClients, setCallbackClients] = useState<CallbackClient[]>([]);
    const [transferredClients, setTransferredClients] = useState<CallbackClient[]>([]);
    // const [notebooks] = useState<Notebook[]>([]);
    // const [speeches] = useState<Speech[]>([]);

    // Модальные окна
    const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
    // const [selectedCallback] = useState<CallbackClient | null>(null);
    // const [selectedTransfer] = useState<CallbackClient | null>(null);
    // const [selectedNotebook] = useState<Notebook | null>(null);
    // const [selectedSpeech] = useState<Speech | null>(null);

    useEffect(() => {
        loadCallbackClients();
        loadTransferredClients();

        // Проверка времени перезвонов каждую минуту
        const interval = setInterval(() => {
            checkCallbackNotifications();
        }, 60000);

        // Проверка при загрузке
        checkCallbackNotifications();

        return () => clearInterval(interval);
    }, []);

    const loadCallbackClients = async () => {
        try {
            const response = await clientService.getByStatus('перезвон');
            if (response.success) {
                setCallbackClients(response.data || []);
            }
        } catch (error) {
            console.error('Ошибка загрузки клиентов на перезвон');
        }
    };

    const loadTransferredClients = async () => {
        try {
            const response = await clientService.getByStatus('передать');
            if (response.success) {
                setTransferredClients(response.data || []);
            }
        } catch (error) {
            console.error('Ошибка загрузки переданных клиентов');
        }
    };

    const checkCallbackNotifications = () => {
        const now = new Date();
        callbackClients.forEach(client => {
            if (client.callback_datetime) {
                const callbackTime = new Date(client.callback_datetime);
                const diffMinutes = Math.floor((callbackTime.getTime() - now.getTime()) / 60000);

                // Уведомление за 5 минут
                if (diffMinutes === 5) {
                    showNotification(`Через 5 минут перезвон: ${client.ceo_name || client.company_name}`);
                }
                // Уведомление в момент времени
                if (diffMinutes === 0) {
                    showNotification(`Время перезвона: ${client.ceo_name || client.company_name}`, true);
                }
            }
        });
    };

    const showNotification = (message: string, isUrgent = false) => {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('CRM Перезвон', {
                body: message,
                icon: '/favicon.ico',
                tag: 'callback-notification'
            });
        }

        toast(message, {
            icon: <Bell size={20} style={{ color: 'var(--color-accent)' }} />,
            duration: isUrgent ? 10000 : 5000,
            style: {
                background: 'var(--color-bg-card)',
                color: 'var(--color-text-main)',
                border: 'var(--border)',
                borderRadius: '12px',
                boxShadow: 'var(--shadow-main)'
            }
        });
    };

    const requestNotificationPermission = async () => {
        if ('Notification' in window && Notification.permission === 'default') {
            const permission = await Notification.requestPermission();
            if (permission === 'granted') {
                toast.success('Уведомления включены');
            }
        }
    };

    const handleUploadAvatar = async (file: File, _cropData?: any) => {
        if (!user?.id) return;

        try {
            const response = await userService.uploadAvatar(user.id, file);
            if (response.success && response.data.avatar_url) {
                updateUser({ avatar_url: response.data.avatar_url });
                setAvatarUrl(response.data.avatar_url);
                toast.success('Аватар успешно обновлён!');
            }
        } catch (error) {
            console.error('Error uploading avatar:', error);
            toast.error('Ошибка при загрузке аватара');
            throw error;
        }
    };

    const handleDeleteAvatar = () => {
        if (user?.id) {
            updateUser({ avatar_url: '' });
            setAvatarUrl('');
            toast.success('Аватар удалён');
        }
    };

    const formatDateTime = (datetime?: string) => {
        if (!datetime) return '-';
        const date = new Date(datetime);
        return date.toLocaleString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getTimeUntilCallback = (datetime?: string) => {
        if (!datetime) return null;
        const now = new Date();
        const callbackTime = new Date(datetime);
        const diffMs = callbackTime.getTime() - now.getTime();

        if (diffMs < 0) return 'Просрочено';

        const diffMinutes = Math.floor(diffMs / 60000);
        const hours = Math.floor(diffMinutes / 60);
        const minutes = diffMinutes % 60;

        if (hours > 0) {
            return `Через ${hours}ч ${minutes}м`;
        }
        return `Через ${minutes}м`;
    };

    return (
        <div className="main-container">
            <div className="card page-header">
                <h1 style={{
                    fontSize: '2rem',
                    fontWeight: 700,
                    fontFamily: 'var(--font-heading)',
                    textTransform: 'uppercase',
                    color: 'var(--color-accent)',
                    margin: 0
                }}>Профиль</h1>
            </div>

            {/* Карточка пользователя */}
            <div className="card">
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-lg)' }}>
                    <div style={{
                        position: 'relative',
                        display: 'inline-block'
                    }}>
                        {user?.avatar_url ? (
                            <img
                                src={user.avatar_url.startsWith('http') ? user.avatar_url : `http://localhost:5000${user.avatar_url}`}
                                alt={user.username}
                                style={{
                                    width: '120px',
                                    height: '120px',
                                    borderRadius: '50%',
                                    objectFit: 'cover',
                                    border: '3px solid var(--color-accent)',
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                                }}
                            />
                        ) : (
                            <div style={{
                                width: '120px',
                                height: '120px',
                                borderRadius: '50%',
                                background: 'var(--color-text-second)',
                                border: '3px solid var(--color-accent)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '3rem',
                                fontWeight: 700,
                                color: '#fff',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                            }}>
                                {user?.username.charAt(0).toUpperCase()}
                            </div>
                        )}
                    </div>

                    <div style={{ flex: 1 }}>
                        <h2 style={{
                            fontSize: '1.8rem',
                            fontWeight: 700,
                            fontFamily: 'var(--font-heading)',
                            marginBottom: '5px',
                            color: 'var(--color-accent)',
                            textTransform: 'uppercase'
                        }}>{user?.full_name || user?.username}</h2>
                        <p style={{
                            color: 'var(--color-text-second)',
                            fontSize: '1rem',
                            marginBottom: '5px'
                        }}>
                            @{user?.username}
                        </p>
                        <p style={{
                            color: 'var(--color-text-main)',
                            fontSize: '1rem',
                            fontWeight: 600,
                            textTransform: 'uppercase'
                        }}>
                            {user?.role === 'admin' ? 'Администратор' : 'Менеджер'}
                        </p>

                        <div style={{
                            marginTop: 'var(--space-lg)',
                            display: 'flex',
                            gap: 'var(--space-sm)',
                            alignItems: 'center'
                        }}>
                            <button
                                onClick={() => setIsAvatarModalOpen(true)}
                                className="btn btn-primary"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    fontFamily: 'var(--font-heading)',
                                    textTransform: 'uppercase'
                                }}
                            >
                                <Upload size={20} /> Загрузить аватар
                            </button>
                            {avatarUrl && (
                                <button
                                    onClick={handleDeleteAvatar}
                                    className="btn btn-danger"
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}
                                >
                                    <Trash2 size={20} /> Удалить
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Кнопка включения уведомлений */}
            <div className="card" style={{
                background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.1) 0%, rgba(255, 215, 0, 0.05) 100%)',
                border: '1px solid rgba(255, 215, 0, 0.2)'
            }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '20px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <Bell size={32} style={{ color: 'var(--color-accent)' }} />
                        <div>
                            <h3 style={{
                                margin: 0,
                                fontSize: '1.2rem',
                                fontWeight: 600,
                                fontFamily: 'var(--font-heading)',
                                color: 'var(--color-accent)'
                            }}>УВЕДОМЛЕНИЯ О ПЕРЕЗВОНАХ</h3>
                            <p style={{
                                margin: '5px 0 0 0',
                                fontSize: '0.9rem',
                                color: 'var(--color-text-second)'
                            }}>
                                Получайте уведомления за 5 минут до назначенного времени
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={requestNotificationPermission}
                        className="btn btn-primary"
                        style={{
                            fontFamily: 'var(--font-heading)',
                            textTransform: 'uppercase',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        Включить
                    </button>
                </div>
            </div>

            {/* Клиенты на перезвон */}
            <>
                <div className="card">
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        marginBottom: '25px'
                    }}>
                        <Clock size={24} style={{ color: 'var(--color-accent)' }} />
                        <h3 style={{
                            margin: 0,
                            fontSize: '1.5rem',
                            fontWeight: 600,
                            fontFamily: 'var(--font-heading)',
                            color: 'var(--color-accent)',
                            textTransform: 'uppercase'
                        }}>Клиенты на перезвон</h3>
                    </div>
                    {callbackClients.length === 0 ? (
                        <p style={{
                            color: 'var(--color-text-second)',
                            textAlign: 'center',
                            padding: '20px',
                            fontSize: '1rem'
                        }}>Нет клиентов на перезвон</p>
                    ) : (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                            gap: '20px'
                        }}>
                            {callbackClients.map((client) => {
                                const timeUntil = getTimeUntilCallback(client.callback_datetime);
                                const isUrgent = timeUntil && (timeUntil.includes('Просрочено') || timeUntil.includes('Через') && !timeUntil.includes('ч'));

                                return (
                                    <div
                                        key={client.id}
                                        style={{
                                            padding: '20px',
                                            background: isUrgent ? 'rgba(255, 215, 0, 0.1)' : 'var(--color-bg)',
                                            borderRadius: '15px',
                                            border: isUrgent ? '2px solid var(--color-accent)' : 'var(--border)',
                                            position: 'relative',
                                            transition: 'all 0.3s ease'
                                        }}
                                    >
                                        {isUrgent && (
                                            <div style={{
                                                position: 'absolute',
                                                top: '10px',
                                                right: '10px',
                                                animation: 'pulse 2s ease-in-out infinite'
                                            }}>
                                                <Bell size={20} style={{ color: 'var(--color-accent)' }} />
                                            </div>
                                        )}

                                        <h4 style={{
                                            margin: '0 0 8px 0',
                                            fontSize: '1.1rem',
                                            fontWeight: 700,
                                            color: 'var(--color-text-main)'
                                        }}>{client.ceo_name || client.company_name}</h4>

                                        <p style={{
                                            margin: '0 0 12px 0',
                                            fontSize: '0.9rem',
                                            color: 'var(--color-text-second)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px'
                                        }}>
                                            📞 {client.phone}
                                        </p>

                                        <div style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '8px',
                                            padding: '12px',
                                            background: 'var(--color-bg-card)',
                                            borderRadius: '10px',
                                            marginBottom: '12px'
                                        }}>
                                            <div style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                fontSize: '0.85rem'
                                            }}>
                                                <span style={{ color: 'var(--color-text-second)' }}>Время перезвона:</span>
                                                <span style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>
                                                    {formatDateTime(client.callback_datetime)}
                                                </span>
                                            </div>
                                            {timeUntil && (
                                                <div style={{
                                                    fontSize: '0.9rem',
                                                    fontWeight: 600,
                                                    color: isUrgent ? 'var(--color-accent)' : 'var(--color-text-second)',
                                                    textAlign: 'right'
                                                }}>
                                                    {timeUntil}
                                                </div>
                                            )}
                                        </div>

                                        {client.callback_notes && (
                                            <p style={{
                                                margin: '0',
                                                padding: '10px',
                                                background: 'rgba(255, 255, 255, 0.03)',
                                                borderRadius: '8px',
                                                fontSize: '0.85rem',
                                                color: 'var(--color-text-second)',
                                                fontStyle: 'italic',
                                                borderLeft: '3px solid var(--color-accent)'
                                            }}>
                                                💬 {client.callback_notes}
                                            </p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="card">
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        marginBottom: '25px'
                    }}>
                        <UserIcon size={24} style={{ color: 'var(--color-accent)' }} />
                        <h3 style={{
                            margin: 0,
                            fontSize: '1.5rem',
                            fontWeight: 600,
                            fontFamily: 'var(--font-heading)',
                            color: 'var(--color-accent)',
                            textTransform: 'uppercase'
                        }}>Переданные клиенты</h3>
                    </div>
                    {transferredClients.length === 0 ? (
                        <p style={{
                            color: 'var(--color-text-second)',
                            textAlign: 'center',
                            padding: '20px',
                            fontSize: '1rem'
                        }}>Нет переданных клиентов</p>
                    ) : (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                            gap: '20px'
                        }}>
                            {transferredClients.map((client) => (
                                <div
                                    key={client.id}
                                    style={{
                                        padding: '20px',
                                        background: 'var(--color-bg)',
                                        borderRadius: '15px',
                                        border: 'var(--border)'
                                    }}
                                >
                                    <h4 style={{
                                        margin: '0 0 8px 0',
                                        fontSize: '1.1rem',
                                        fontWeight: 700,
                                        color: 'var(--color-text-main)'
                                    }}>{client.ceo_name || client.company_name}</h4>

                                    <p style={{
                                        margin: '0 0 12px 0',
                                        fontSize: '0.9rem',
                                        color: 'var(--color-text-second)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px'
                                    }}>
                                        📞 {client.phone}
                                    </p>

                                    {client.transferred_notes && (
                                        <p style={{
                                            margin: '0',
                                            padding: '10px',
                                            background: 'rgba(255, 255, 255, 0.03)',
                                            borderRadius: '8px',
                                            fontSize: '0.85rem',
                                            color: 'var(--color-text-second)',
                                            fontStyle: 'italic',
                                            borderLeft: '3px solid var(--color-accent)'
                                        }}>
                                            💬 {client.transferred_notes}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </>

            {/* Модальное окно загрузки аватара */}
            <AvatarUploadModal
                isOpen={isAvatarModalOpen}
                onClose={() => setIsAvatarModalOpen(false)}
                onSave={handleUploadAvatar}
            />
        </div>
    );
};

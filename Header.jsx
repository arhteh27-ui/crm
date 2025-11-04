import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Database, User } from 'lucide-react';

const Header = () => {
    const location = useLocation();

    return (
        <header className="bg-bg-card border-b border-border-light shadow-card">
            <div className="main-container py-md">
                <nav className="flex items-center justify-between">
                    <div className="flex items-center space-x-lg">
                        <h1 className="text-xl font-heading font-bold text-accent uppercase">
                            MyCRM
                        </h1>
                    </div>
                    <div className="flex space-x-md">
                        <Link
                            to="/database"
                            className={`btn btn-outline-secondary ${location.pathname === '/database' ? 'btn-active' : ''}`}
                        >
                            <Database className="w-5 h-5 mr-sm" />
                            База данных
                        </Link>
                        <Link
                            to="/client"
                            className={`btn btn-outline-secondary ${location.pathname === '/client' ? 'btn-active' : ''}`}
                        >
                            <User className="w-5 h-5 mr-sm" />
                            Данные клиента
                        </Link>
                    </div>
                </nav>
            </div>
        </header>
    );
};

export default Header;
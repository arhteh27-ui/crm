import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';
import { Login, AdminUsers, AdminDatabases, ManagerCall, Profile, Statistics } from './pages';
import { Layout } from './components/Layout';

function App() {
    const { user, isAuthenticated } = useAuthStore();

    const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) => {
        if (!isAuthenticated) {
            return <Navigate to="/login" replace />;
        }

        if (allowedRoles && user && !allowedRoles.includes(user.role)) {
            return <Navigate to="/" replace />;
        }

        return <>{children}</>;
    };

    return (
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <Toaster position="top-right" />
            <Routes>
                <Route path="/login" element={<Login />} />

                <Route element={<Layout />}>
                    <Route
                        path="/"
                        element={
                            <ProtectedRoute>
                                {user?.role === 'admin' ? (
                                    <Navigate to="/call" replace />
                                ) : (
                                    <Navigate to="/call" replace />
                                )}
                            </ProtectedRoute>
                        }
                    />

                    {/* Admin Routes */}
                    <Route
                        path="/admin/users"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <AdminUsers />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/databases"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <AdminDatabases />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/statistics"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <Statistics />
                            </ProtectedRoute>
                        }
                    />

                    {/* Manager & Admin Routes */}
                    <Route
                        path="/call"
                        element={
                            <ProtectedRoute allowedRoles={['manager', 'admin']}>
                                <ManagerCall />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                                <Profile />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/statistics"
                        element={
                            <ProtectedRoute>
                                <Statistics />
                            </ProtectedRoute>
                        }
                    />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
}

export default App;

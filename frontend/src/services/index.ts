import apiClient from './api';
import { LoginRequest, AuthResponse, User } from '../types';
export { noteService, speechService } from './note.service';

export const authService = {
    login: async (credentials: LoginRequest): Promise<AuthResponse> => {
        const response = await apiClient.post('/auth/login', credentials);
        return response.data;
    },

    register: async (userData: any): Promise<any> => {
        const response = await apiClient.post('/auth/register', userData);
        return response.data;
    },

    getCurrentUser: async (): Promise<User> => {
        const response = await apiClient.get('/auth/me');
        return response.data.data;
    },
};

export const userService = {
    getAll: async () => {
        const response = await apiClient.get('/users');
        return response.data.data;
    },

    create: async (userData: any) => {
        const response = await apiClient.post('/users', userData);
        return response.data;
    },

    update: async (id: number, userData: any) => {
        const response = await apiClient.put(`/users/${id}`, userData);
        return response.data;
    },

    delete: async (id: number) => {
        const response = await apiClient.delete(`/users/${id}`);
        return response.data;
    },

    uploadAvatar: async (id: number, file: File) => {
        const formData = new FormData();
        formData.append('avatar', file);

        const response = await apiClient.post(`/users/${id}/avatar/upload`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },
};

export const clientService = {
    getAll: async () => {
        const response = await apiClient.get('/clients');
        return response.data.data;
    },

    getMy: async () => {
        const response = await apiClient.get('/clients/my');
        return response.data.data;
    },

    getNext: async () => {
        const response = await apiClient.get('/clients/next');
        return response.data.data;
    },

    getById: async (id: number) => {
        const response = await apiClient.get(`/clients/${id}`);
        return response.data.data;
    },

    updateStatus: async (id: number, status: string, notes?: string) => {
        const response = await apiClient.patch(`/clients/${id}/status`, {
            call_status: status,
            notes,
        });
        return response.data;
    },

    setCallback: async (id: number, callback_datetime: string, callback_notes?: string) => {
        const response = await apiClient.post(`/clients/${id}/callback`, {
            callback_datetime,
            callback_notes,
        });
        return response.data;
    },

    transferToUser: async (id: number, to_user_id: number, transferred_notes?: string) => {
        const response = await apiClient.post(`/clients/${id}/transfer`, {
            to_user_id,
            transferred_notes,
        });
        return response.data;
    },

    transfer: async (clientId: number, toUserId: number, reason?: string) => {
        const response = await apiClient.post('/clients/transfer', {
            client_id: clientId,
            to_user_id: toUserId,
            reason,
        });
        return response.data;
    },

    getByStatus: async (status: string) => {
        const response = await apiClient.get(`/clients/status/${status}`);
        return response.data;
    },
};

export const databaseService = {
    getAll: async () => {
        const response = await apiClient.get('/databases');
        return response.data.data;
    },

    upload: async (formData: FormData) => {
        const response = await apiClient.post('/databases/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    getStatistics: async (databaseId: number) => {
        const response = await apiClient.get(`/databases/${databaseId}/statistics`);
        return response.data;
    },

    assignClients: async (databaseId: number, managerIds: number[], includeAdmin?: boolean) => {
        const response = await apiClient.post(`/databases/${databaseId}/assign`, {
            managerIds,
            includeAdmin,
        });
        return response.data;
    },

    delete: async (id: number) => {
        const response = await apiClient.delete(`/databases/${id}`);
        return response.data;
    },
};

export const statisticsService = {
    getGlobal: async () => {
        const response = await apiClient.get('/statistics/global');
        return response.data.data;
    },

    getUser: async (userId: number) => {
        const response = await apiClient.get(`/statistics/user/${userId}`);
        return response.data.data;
    },

    getCallsByDate: async () => {
        const response = await apiClient.get('/statistics/calls-by-date');
        return response.data.data;
    },

    // Новые методы для менеджеров
    getManagerPersonal: async (params?: { date_from?: string; date_to?: string }) => {
        const queryParams = new URLSearchParams();
        if (params?.date_from) queryParams.append('date_from', params.date_from);
        if (params?.date_to) queryParams.append('date_to', params.date_to);

        const queryString = queryParams.toString();
        const url = `/statistics/manager/personal${queryString ? `?${queryString}` : ''}`;

        const response = await apiClient.get(url);
        return response.data.data;
    },

    getManagerCallHistory: async (params?: {
        date_from?: string;
        date_to?: string;
        limit?: number;
        offset?: number;
    }) => {
        const queryParams = new URLSearchParams();
        if (params?.date_from) queryParams.append('date_from', params.date_from);
        if (params?.date_to) queryParams.append('date_to', params.date_to);
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.offset) queryParams.append('offset', params.offset.toString());

        const queryString = queryParams.toString();
        const url = `/statistics/manager/call-history${queryString ? `?${queryString}` : ''}`;

        const response = await apiClient.get(url);
        return response.data.data;
    },
};

export const filterService = {
    getAll: async () => {
        const response = await apiClient.get('/filters');
        return response.data;
    },

    getById: async (id: number) => {
        const response = await apiClient.get(`/filters/${id}`);
        return response.data;
    },

    create: async (filter: any) => {
        const response = await apiClient.post('/filters', filter);
        return response.data;
    },

    update: async (id: number, filter: any) => {
        const response = await apiClient.put(`/filters/${id}`, filter);
        return response.data;
    },

    toggle: async (id: number, is_active: boolean) => {
        const response = await apiClient.patch(`/filters/${id}/toggle`, { is_active });
        return response.data;
    },

    delete: async (id: number) => {
        const response = await apiClient.delete(`/filters/${id}`);
        return response.data;
    },

    getNextClient: async (filterId: number) => {
        const response = await apiClient.get(`/filters/${filterId}/next-client`);
        return response.data;
    },
};

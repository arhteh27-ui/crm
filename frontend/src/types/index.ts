// User Types
export interface User {
    id: number;
    username: string;
    full_name: string;
    role: 'admin' | 'manager';
    avatar_url?: string;
    created_at?: string;
    updated_at?: string;
}

export interface CreateUserDTO {
    username: string;
    password: string;
    full_name: string;
    role: 'admin' | 'manager';
}

export interface LoginRequest {
    username: string;
    password: string;
}

export interface AuthResponse {
    success: boolean;
    data?: {
        token: string;
        user: User;
    };
    token?: string;
    user?: User;
    message?: string;
}

// Client Types
export type CallStatus =
    | 'не дозвон'
    | 'автоответчик'
    | 'питон'
    | 'срез'
    | 'другой человек'
    | 'перезвон'
    | 'передать'
    | 'взял код';

export interface Client {
    id: number;
    database_id: number;
    assigned_to?: number;
    ceo_name?: string;
    company_name?: string;
    company_inn?: string;
    phone?: string;
    phone1?: string;
    phone2?: string;
    phone3?: string;
    email?: string;
    address?: string;
    region?: string;
    call_status?: CallStatus;
    transferred_to?: number;
    created_at: string;
    updated_at: string;
    [key: string]: any; // For additional CSV fields
}

export interface Database {
    id: number;
    name: string;
    file_name: string;
    upload_date: string;
    total_clients: number;
    assigned_clients: number;
    uploaded_by?: number;
    uploaded_by_name?: string;
    is_active: boolean;
    created_at?: string;
    notes?: string;
    new_clients_count?: number;
}

export interface CallHistory {
    id: number;
    client_id: number;
    user_id?: number;
    call_status: CallStatus;
    call_date: string;
    duration: number;
    notes?: string;
}

export interface ClientNote {
    id: number;
    client_id: number;
    user_id?: number;
    note_text: string;
    created_at: string;
    updated_at: string;
}

export interface Statistics {
    total_calls: number;
    status_breakdown: Record<CallStatus, number>;
    calls_by_date?: { date: string; count: number }[];
}

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}

export interface CallFilter {
    id: number;
    name: string;
    database_ids: number[];
    user_ids: number[] | null;
    statuses: string[] | null;
    created_by: number;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    database_names?: string[];
    usernames?: string[];
    remaining_contacts?: number;
    total_contacts?: number;
    processed_contacts?: number;
}

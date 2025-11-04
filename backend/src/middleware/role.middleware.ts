import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';

/**
 * Middleware для проверки роли администратора
 */
export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Доступ запрещен. Только для администраторов.'
        });
    }
    next();
};

/**
 * Middleware для проверки роли менеджера
 */
export const requireManager = (req: AuthRequest, res: Response, next: NextFunction) => {
    if (req.user?.role !== 'manager') {
        return res.status(403).json({
            success: false,
            message: 'Доступ запрещен. Только для менеджеров.'
        });
    }
    next();
};

/**
 * Middleware для проверки роли администратора или менеджера
 */
export const requireAdminOrManager = (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user?.role || !['admin', 'manager'].includes(req.user.role)) {
        return res.status(403).json({
            success: false,
            message: 'Доступ запрещен. Недостаточно прав.'
        });
    }
    next();
};
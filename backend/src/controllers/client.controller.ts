import { Response } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';
import { AppError } from '../middleware/error.middleware';
import { Client, UpdateClientStatusDTO, TransferClientDTO } from '../types';

/**
 * Получить всех клиентов (для администратора)
 * @route GET /api/clients
 * @access Admin only
 */
export const getAllClients = async (req: AuthRequest, res: Response) => {
    const { status, database_id, assigned_to } = req.query;

    let query = 'SELECT * FROM clients WHERE 1=1';
    const values: any[] = [];
    let paramIndex = 1;

    if (status) {
        query += ` AND call_status = $${paramIndex++}`;
        values.push(status);
    }

    if (database_id) {
        query += ` AND database_id = $${paramIndex++}`;
        values.push(database_id);
    }

    if (assigned_to) {
        query += ` AND assigned_to = $${paramIndex++}`;
        values.push(assigned_to);
    }

    query += ' ORDER BY created_at DESC LIMIT 1000';

    const result = await pool.query<Client>(query, values);

    res.json({
        success: true,
        data: result.rows,
        total: result.rows.length
    });
};

/**
 * Получить клиентов текущего менеджера
 * @route GET /api/clients/my
 * @access Manager
 */
export const getMyClients = async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const { status } = req.query;

    let query = 'SELECT * FROM clients WHERE assigned_to = $1';
    const values: any[] = [userId];

    if (status) {
        query += ' AND call_status = $2';
        values.push(status);
    }

    query += ' ORDER BY created_at DESC';

    const result = await pool.query<Client>(query, values);

    res.json({
        success: true,
        data: result.rows,
        total: result.rows.length
    });
};

/**
 * Получить следующего клиента для обзвона
 * @route GET /api/clients/next
 * @access Manager & Admin
 */
export const getNextClient = async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const isAdmin = req.user?.role === 'admin';

    let query: string;
    let values: any[];

    if (isAdmin) {
        // Админ может звонить:
        // 1. Своим назначенным клиентам
        // 2. Любым неназначенным клиентам
        query = `SELECT * FROM clients 
                 WHERE (assigned_to = $1 OR assigned_to IS NULL)
                 AND (call_status IS NULL OR call_status = 'не дозвон')
                 ORDER BY created_at ASC
                 LIMIT 1`;
        values = [userId];
    } else {
        // Менеджер - ТОЛЬКО если есть активный фильтр
        // Сначала проверяем наличие активного фильтра для данного менеджера
        const filterCheck = await pool.query(
            `SELECT id, database_ids, statuses 
             FROM call_filters 
             WHERE is_active = true 
             AND (user_ids IS NULL OR $1 = ANY(user_ids))
             LIMIT 1`,
            [userId]
        );

        if (filterCheck.rows.length === 0) {
            // Нет активного фильтра - менеджер не может видеть клиентов
            return res.json({
                success: true,
                data: null,
                message: 'Нет доступных клиентов. Активируйте фильтр для работы.'
            });
        }

        const activeFilter = filterCheck.rows[0];
        const databaseIds = activeFilter.database_ids;
        const statuses = activeFilter.statuses;

        // Строим запрос с учетом фильтра
        // Менеджер видит клиентов из фильтра (необязательно назначенных ему)
        let whereConditions: string[] = [];
        values = [];
        let paramIndex = 1;

        // Фильтр по базам данных (обязательно)
        if (databaseIds && databaseIds.length > 0) {
            whereConditions.push(`database_id = ANY($${paramIndex})`);
            values.push(databaseIds);
            paramIndex++;
        }

        // Фильтр по статусам (включая "новый" = NULL)
        if (statuses && statuses.length > 0) {
            const statusConditions: string[] = [];

            // Проверяем наличие статуса "новый"
            const hasNewStatus = statuses.includes('новый');
            const otherStatuses = statuses.filter((s: string) => s !== 'новый');

            if (hasNewStatus) {
                statusConditions.push('call_status IS NULL');
            }

            if (otherStatuses.length > 0) {
                statusConditions.push(`call_status = ANY($${paramIndex})`);
                values.push(otherStatuses);
                paramIndex++;
            }

            if (statusConditions.length > 0) {
                whereConditions.push(`(${statusConditions.join(' OR ')})`);
            }
        }

        // Исключаем клиентов, которые уже были обработаны текущим пользователем
        // (есть запись в call_history от текущего пользователя)
        whereConditions.push(`NOT EXISTS (
            SELECT 1 FROM call_history 
            WHERE call_history.client_id = clients.id 
            AND call_history.user_id = $${paramIndex}
        )`);
        values.push(userId);
        paramIndex++;

        query = `SELECT * FROM clients 
                 WHERE ${whereConditions.join(' AND ')}
                 ORDER BY created_at ASC
                 LIMIT 1`;
    }

    const result = await pool.query<Client>(query, values);

    if (result.rows.length === 0) {
        return res.json({
            success: true,
            data: null,
            message: isAdmin
                ? 'Нет доступных клиентов для обзвона'
                : 'Нет доступных клиентов в активном фильтре'
        });
    }

    res.json({
        success: true,
        data: result.rows[0]
    });
};

/**
 * Получить клиента по ID
 * @route GET /api/clients/:id
 * @access Manager (только свои), Admin (все)
 */
export const getClientById = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const userId = req.user?.id;
    const isAdmin = req.user?.role === 'admin';

    let query = 'SELECT * FROM clients WHERE id = $1';
    const values: any[] = [id];

    // Менеджер может видеть только своих клиентов
    if (!isAdmin) {
        query += ' AND assigned_to = $2';
        values.push(userId);
    }

    const result = await pool.query<Client>(query, values);

    if (result.rows.length === 0) {
        throw new AppError('Клиент не найден', 404);
    }

    res.json({
        success: true,
        data: result.rows[0]
    });
};

/**
 * Обновить статус звонка клиента
 * @route PATCH /api/clients/:id/status
 * @access Manager & Admin
 */
export const updateClientStatus = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { call_status, notes }: UpdateClientStatusDTO = req.body;
    const userId = req.user?.id;
    const isAdmin = req.user?.role === 'admin';

    const validStatuses = [
        'не дозвон',
        'автоответчик',
        'питон',
        'срез',
        'другой человек',
        'перезвон',
        'передать',
        'взял код'
    ];

    if (!call_status || !validStatuses.includes(call_status)) {
        throw new AppError('Некорректный статус звонка', 400);
    }

    // Проверяем, что клиент существует и доступен пользователю
    let clientCheck;
    if (isAdmin) {
        // Админ имеет доступ ко всем клиентам
        clientCheck = await pool.query('SELECT id FROM clients WHERE id = $1', [id]);
    } else {
        // Менеджер имеет доступ к клиентам из баз данных его активного фильтра
        clientCheck = await pool.query(
            `SELECT c.id 
             FROM clients c
             WHERE c.id = $1 
             AND EXISTS (
                 SELECT 1 FROM call_filters cf
                 WHERE cf.user_ids @> ARRAY[$2]::integer[]
                 AND cf.is_active = true
                 AND c.database_id = ANY(cf.database_ids)
             )`,
            [id, userId]
        );
    }

    if (clientCheck.rows.length === 0) {
        throw new AppError('Клиент не найден или недоступен', 404);
    }

    // Начинаем транзакцию
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // Обновляем статус клиента
        const updateResult = await client.query<Client>(
            `UPDATE clients SET call_status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
            [call_status, id]
        );

        // Добавляем запись в историю звонков
        await client.query(
            `INSERT INTO call_history (client_id, user_id, call_status, notes)
       VALUES ($1, $2, $3, $4)`,
            [id, userId, call_status, notes || null]
        );

        // Если есть заметки, добавляем их
        if (notes) {
            await client.query(
                `INSERT INTO client_notes (client_id, user_id, note_text)
         VALUES ($1, $2, $3)`,
                [id, userId, notes]
            );
        }

        await client.query('COMMIT');

        res.json({
            success: true,
            data: updateResult.rows[0],
            message: 'Статус успешно обновлён'
        });
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

/**
 * Получить клиентов по статусу
 * @route GET /api/clients/status/:status
 * @access Manager
 */
export const getClientsByStatus = async (req: AuthRequest, res: Response) => {
    const { status } = req.params;
    const userId = req.user?.id;

    const result = await pool.query<Client>(
        `SELECT * FROM clients 
     WHERE assigned_to = $1 AND call_status = $2
     ORDER BY updated_at DESC`,
        [userId, status]
    );

    res.json({
        success: true,
        data: result.rows,
        total: result.rows.length
    });
};

/**
 * Установить перезвон для клиента
 * @route POST /api/clients/:id/callback
 * @access Manager & Admin
 */
export const setClientCallback = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { callback_datetime, callback_notes } = req.body;
    const userId = req.user?.id;
    const isAdmin = req.user?.role === 'admin';

    if (!callback_datetime) {
        throw new AppError('Требуется указать дату и время перезвона', 400);
    }

    // Проверяем, что клиент существует
    let clientCheck;
    if (isAdmin) {
        clientCheck = await pool.query('SELECT id FROM clients WHERE id = $1', [id]);
    } else {
        clientCheck = await pool.query(
            'SELECT id FROM clients WHERE id = $1 AND assigned_to = $2',
            [id, userId]
        );
    }

    if (clientCheck.rows.length === 0) {
        throw new AppError('Клиент не найден или не принадлежит вам', 404);
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // Обновляем клиента
        const updateResult = await client.query<Client>(
            `UPDATE clients 
             SET call_status = 'перезвон', 
                 callback_datetime = $1, 
                 callback_notes = $2,
                 updated_at = NOW()
             WHERE id = $3
             RETURNING *`,
            [callback_datetime, callback_notes || null, id]
        );

        // Добавляем запись в историю
        await client.query(
            `INSERT INTO call_history (client_id, user_id, call_status, notes)
             VALUES ($1, $2, 'перезвон', $3)`,
            [id, userId, callback_notes || 'Назначен перезвон']
        );

        await client.query('COMMIT');

        res.json({
            success: true,
            data: updateResult.rows[0],
            message: 'Перезвон успешно назначен'
        });
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

/**
 * Передать клиента другому менеджеру
 * @route POST /api/clients/:id/transfer
 * @access Manager & Admin
 */
export const transferClientToUser = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { to_user_id, transferred_notes } = req.body;
    const fromUserId = req.user?.id;
    const isAdmin = req.user?.role === 'admin';

    if (!to_user_id) {
        throw new AppError('Требуется ID целевого менеджера', 400);
    }

    // Проверяем, что клиент существует
    let clientCheck;
    if (isAdmin) {
        clientCheck = await pool.query('SELECT id FROM clients WHERE id = $1', [id]);
    } else {
        clientCheck = await pool.query(
            'SELECT id FROM clients WHERE id = $1 AND assigned_to = $2',
            [id, fromUserId]
        );
    }

    if (clientCheck.rows.length === 0) {
        throw new AppError('Клиент не найден или не принадлежит вам', 404);
    }

    // Проверяем существование целевого менеджера
    const userCheck = await pool.query(
        'SELECT id, username FROM users WHERE id = $1 AND role = $2',
        [to_user_id, 'manager']
    );

    if (userCheck.rows.length === 0) {
        throw new AppError('Целевой менеджер не найден', 404);
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // Обновляем клиента
        const updateResult = await client.query<Client>(
            `UPDATE clients 
             SET assigned_to = $1, 
                 call_status = 'передать',
                 transferred_to = $2,
                 transferred_notes = $3,
                 transfer_date = NOW(),
                 updated_at = NOW()
             WHERE id = $4
             RETURNING *`,
            [to_user_id, to_user_id, transferred_notes || null, id]
        );

        // Добавляем запись в историю
        await client.query(
            `INSERT INTO call_history (client_id, user_id, call_status, notes)
             VALUES ($1, $2, 'передать', $3)`,
            [id, fromUserId, transferred_notes || `Передан менеджеру ${userCheck.rows[0].username}`]
        );

        await client.query('COMMIT');

        res.json({
            success: true,
            data: updateResult.rows[0],
            message: `Клиент успешно передан менеджеру ${userCheck.rows[0].username}`
        });
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

/**
 * Передать клиента другому менеджеру
 * @route POST /api/clients/transfer
 * @access Manager
 */
export const transferClient = async (req: AuthRequest, res: Response) => {
    const { client_id, to_user_id, reason }: TransferClientDTO = req.body;
    const fromUserId = req.user?.id;

    if (!client_id || !to_user_id) {
        throw new AppError('Требуется ID клиента и ID целевого менеджера', 400);
    }

    // Проверяем, что клиент принадлежит текущему менеджеру
    const clientCheck = await pool.query(
        'SELECT id FROM clients WHERE id = $1 AND assigned_to = $2',
        [client_id, fromUserId]
    );

    if (clientCheck.rows.length === 0) {
        throw new AppError('Клиент не найден или не принадлежит вам', 404);
    }

    // Проверяем существование целевого менеджера
    const userCheck = await pool.query(
        'SELECT id FROM users WHERE id = $1 AND role = $2',
        [to_user_id, 'manager']
    );

    if (userCheck.rows.length === 0) {
        throw new AppError('Целевой менеджер не найден', 404);
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // Обновляем клиента
        const updateResult = await client.query<Client>(
            `UPDATE clients SET assigned_to = $1, call_status = 'передать', updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
            [to_user_id, client_id]
        );

        // Добавляем запись в историю
        await client.query(
            `INSERT INTO call_history (client_id, user_id, call_status, notes)
       VALUES ($1, $2, 'передать', $3)`,
            [client_id, fromUserId, reason || 'Передан другому менеджеру']
        );

        // Добавляем заметку о передаче
        if (reason) {
            await client.query(
                `INSERT INTO client_notes (client_id, user_id, note_text)
         VALUES ($1, $2, $3)`,
                [client_id, fromUserId, `Передано: ${reason}`]
            );
        }

        await client.query('COMMIT');

        res.json({
            success: true,
            data: updateResult.rows[0],
            message: 'Клиент успешно передан'
        });
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

/**
 * Получить заметки по клиенту
 * @route GET /api/clients/:id/notes
 * @access Manager (только свои клиенты), Admin (все)
 */
export const getClientNotes = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const userId = req.user?.id;
    const isAdmin = req.user?.role === 'admin';

    // Проверяем доступ к клиенту
    if (!isAdmin) {
        const clientCheck = await pool.query(
            'SELECT id FROM clients WHERE id = $1 AND assigned_to = $2',
            [id, userId]
        );
        if (clientCheck.rows.length === 0) {
            throw new AppError('Клиент не найден или не принадлежит вам', 404);
        }
    }

    const result = await pool.query(
        `SELECT cn.*, u.username 
     FROM client_notes cn
     LEFT JOIN users u ON cn.user_id = u.id
     WHERE cn.client_id = $1
     ORDER BY cn.created_at DESC`,
        [id]
    );

    res.json({
        success: true,
        data: result.rows
    });
};

/**
 * Добавить заметку к клиенту
 * @route POST /api/clients/:id/notes
 * @access Manager
 */
export const addClientNote = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { note } = req.body;
    const userId = req.user?.id;

    if (!note || note.trim().length === 0) {
        throw new AppError('Заметка не может быть пустой', 400);
    }

    // Проверяем доступ к клиенту
    const clientCheck = await pool.query(
        'SELECT id FROM clients WHERE id = $1 AND assigned_to = $2',
        [id, userId]
    );

    if (clientCheck.rows.length === 0) {
        throw new AppError('Клиент не найден или не принадлежит вам', 404);
    }

    const result = await pool.query(
        `INSERT INTO client_notes (client_id, user_id, note_text)
     VALUES ($1, $2, $3)
     RETURNING *`,
        [id, userId, note.trim()]
    );

    res.status(201).json({
        success: true,
        data: result.rows[0],
        message: 'Заметка успешно добавлена'
    });
};

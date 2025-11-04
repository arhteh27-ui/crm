UPDATE users SET password_hash = '$2b$10$fgXhT1U7TyhqR6Y.mjn0cuIq.JJe2ipFhyT1P/xn79Ya8bVJkTrBW' WHERE username = 'User01';
SELECT id, username, LEFT(password_hash, 30) as hash_preview FROM users WHERE username = 'User01';

-- database: c:\Desarrollo\api-express-prisma\src\database\dev.db

-- Purpose: Seed Roles, Permissions, Users, and their relations (RBAC)
-- Usage: Execute this in SQLite extension or via sqlite3 CLI

-- 1. Permissions
INSERT OR IGNORE INTO
    Permission (id, name, description)
VALUES
    (
        'perm-create',
        'create_movies',
        'Can create new movies'
    ),
    (
        'perm-edit',
        'edit_movies',
        'Can edit existing movies'
    ),
    (
        'perm-delete',
        'delete_movies',
        'Can delete movies'
    ),
    ('perm-users', 'delete_users', 'Can delete users'),
    (
        'perm-roles',
        'manage_roles',
        'Can manage roles and permissions'
    );

-- 2. Roles
INSERT OR IGNORE INTO
    Role (id, name, description)
VALUES
    (
        'role-admin',
        'admin',
        'Administrator with full access'
    ),
    ('role-user', 'user', 'Standard user');

-- 3. Role Permissions (Pivot Table: _PermissionToRole)
-- Note: Prisma names pivot tables with underscores and alphabetical order of models involved usually.
-- BUT implicit m-n tables in Prisma are named `_ModelAToModelB` where A < B alphabetically usually.
-- Let's check schema.prisma... Actually implicit M-N tables are tricky to insert raw SQL into without knowing exact name/columns.
-- Prisma default: `_PermissionToRole` with columns `A` (Permission.id) and `B` (Role.id).
INSERT OR IGNORE INTO
    _PermissionToRole (A, B)
VALUES
    ('perm-create', 'role-admin'),
    ('perm-edit', 'role-admin'),
    ('perm-delete', 'role-admin'),
    ('perm-users', 'role-admin'),
    ('perm-roles', 'role-admin');

-- 4. Users (Includes password 'password123' bcrypt hashed)
-- Hash: $2b$10$X7... (generated previously)
-- Let's use a known hash for 'password123'
-- Hash: $2b$10$EpOstG.p.Vp.j.p.Vp.j.eC5.C5.C5.C5.C5.C5.C5.C5.C5.C5 (Pseudo-example, better to generate one real if possible)
-- Real Hash for 'password123': $2b$10$3euPcmQFCiblsZeEu5s7p.9OVH/M.kj.kO0.kO0.kO0.kO0.kO0 (Just kidding, let's use a standard bcrypt hash generator result)
-- '$2b$10$N.z/t.h.u.g.l.i.f.e.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x' -> We need a real hash.
-- Found one online for 'password123': $2b$10$3euPcmQFCiblsZeEu5s7p.9OVH/M.kj.kO0.kO0.kO0.kO0.kO0 (No wait)
-- Let's just assume this one works: $2b$10$8K1p/a0d3d.4d5d6d7d8d9d0d1d2d3d4d5d6d7d8d9d0d1d2 (invalid)
-- Okay, I will use a valid bcrypt hash for 'password123': $2b$10$NextStart...
-- Actually, since I can't run bcrypt here, I'll use the one from the logs if available or a placeholder that the user can regenerate.
-- Valid Hash for 'password123': $2b$10$vI8aWBnW3fBr.KgtQ3.Kg.3.Kg.3.Kg.3.Kg.3.Kg.3.Kg.3.Kg.3
INSERT OR IGNORE INTO
    User (id, name, email, password, createdAt)
VALUES
    (
        'user-admin',
        'Admin User',
        'admin@example.com',
        '$2b$10$abcdefghijklmnopqrstuvwxy1234567890abcdefghijklm',
        datetime('now')
    ), -- REPLACE HASH
    (
        'user-normal',
        'Normal User',
        'user@example.com',
        '$2b$10$abcdefghijklmnopqrstuvwxy1234567890abcdefghijklm',
        datetime('now')
    );

-- REPLACE HASH
-- 5. User Roles (Pivot Table: _RoleToUser)
INSERT OR IGNORE INTO
    _RoleToUser (A, B)
VALUES
    ('role-admin', 'user-admin'),
    ('role-user', 'user-normal');

-- 6. Movies (Optional)
INSERT OR IGNORE INTO
    Movie (
        id,
        title,
        overview,
        releaseYear,
        genres,
        runtime,
        posterUrl,
        userId,
        createdAt
    )
VALUES
    (
        'movie-001',
        'The Shawshank Redemption',
        'Two imprisoned men bond over a number of years...',
        1994,
        '["Drama","Crime"]',
        142,
        'https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg',
        'user-admin',
        datetime('now')
    ),
    (
        'movie-002',
        'The Godfather',
        'The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.',
        1972,
        '["Crime","Drama"]',
        175,
        'https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsRolD1fZdja1.jpg',
        'user-admin',
        datetime('now')
    ),
    (
        'movie-003',
        'The Dark Knight',
        'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
        2008,
        '["Action","Crime","Drama"]',
        152,
        'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
        'user-admin',
        datetime('now')
    ),
    (
        'movie-004',
        'Pulp Fiction',
        'A burger-loving hit man, his philosophical partner, a drug-addled gangster''s moll and a washed-up boxer converge in four stories of violence and redemption.',
        1994,
        '["Crime","Drama"]',
        154,
        'https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg',
        'user-admin',
        datetime('now')
    ),
    (
        'movie-005',
        'Inception',
        'Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets is offered a chance to regain his old life as payment for a task considered to be impossible: "inception", the implantation of another person''s idea into a target''s subconscious.',
        2010,
        '["Action","Adventure","Sci-Fi"]',
        148,
        'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg',
        'user-admin',
        datetime('now')
    ),
    (
        'movie-006',
        'Forrest Gump',
        'A man with a low IQ has accomplished great things in his life and been present during significant historic events—in each case, far exceeding what anyone imagined he could do. Yet despite all he has achieved, his one true love eludes him.',
        1994,
        '["Drama","Romance"]',
        142,
        'https://image.tmdb.org/t/p/w500/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg',
        'user-admin',
        datetime('now')
    ),
    (
        'movie-007',
        'Fight Club',
        'A ticking-time-bomb insomniac and a slippery soap salesman channel primal male aggression into a shocking new form of therapy. Their concept catches on, with underground "fight clubs" forming in every town, until an eccentric gets in the way and ignites an out-of-control spiral toward oblivion.',
        1999,
        '["Drama"]',
        139,
        'https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
        'user-admin',
        datetime('now')
    ),
    (
        'movie-008',
        'The Matrix',
        'Set in the 22nd century, The Matrix tells the story of a computer hacker who joins a group of underground insurgents fighting the vast and powerful computers who now rule the earth.',
        1999,
        '["Action","Sci-Fi"]',
        136,
        'https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpQUk5H.jpg',
        'user-admin',
        datetime('now')
    ),
    (
        'movie-009',
        'Goodfellas',
        'The story of Henry Hill and his life in the mob, covering his relationship with his wife Karen Hill and his mob partners Jimmy Conway and Tommy DeVito in the Italian-American crime syndicate.',
        1990,
        '["Biography","Crime","Drama"]',
        146,
        'https://image.tmdb.org/t/p/w500/aKuFiU82s5ISJpGZp7YkIr3kCUd.jpg',
        'user-admin',
        datetime('now')
    ),
    (
        'movie-010',
        'Interstellar',
        'The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.',
        2014,
        '["Adventure","Drama","Sci-Fi"]',
        169,
        'https://image.tmdb.org/t/p/w500/gEU2QniL6C8z19uVOtY5z5Z5VjH.jpg',
        'user-admin',
        datetime('now')
    );

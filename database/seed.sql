-- ============================================================
-- Seed: Cria administrador padrão para o sistema
-- Senha: admin123 (trocar após primeiro acesso)
-- Hash gerado com BCrypt cost factor 11
-- ============================================================

INSERT INTO administradores (nome, email, senha_hash, nivel_acesso)
VALUES (
    'Administrador',
    'admin@associacaomarta.org',
    '$2a$11$rBnNbXuCNKMi2v.HChTcH.GJ1RaRVXjNJbYLPbVWa4vmN4yCo7GjW',
    'admin'
)
ON CONFLICT (email) DO NOTHING;

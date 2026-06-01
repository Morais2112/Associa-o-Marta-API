-- ============================================================
-- Banco de Dados: Associação Marta - Sistema de Triagem
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela: administradores
CREATE TABLE IF NOT EXISTS administradores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    senha_hash TEXT NOT NULL,
    nivel_acesso VARCHAR(20) DEFAULT 'admin',
    criado_em TIMESTAMP DEFAULT NOW()
);

-- Tabela: formularios
CREATE TABLE IF NOT EXISTS formularios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(120) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    email VARCHAR(150),
    descricao TEXT,
    violencia_fisica BOOLEAN DEFAULT FALSE,
    ameaca BOOLEAN DEFAULT FALSE,
    dependentes BOOLEAN DEFAULT FALSE,
    convive_agressor BOOLEAN DEFAULT FALSE,
    dependencia_financeira BOOLEAN DEFAULT FALSE,
    pontuacao INT DEFAULT 0,
    nivel_risco VARCHAR(20) DEFAULT 'baixo',
    status VARCHAR(20) DEFAULT 'pendente',
    criado_em TIMESTAMP DEFAULT NOW()
);

-- Tabela: logs
CREATE TABLE IF NOT EXISTS logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    usuario VARCHAR(100) NOT NULL,
    acao TEXT NOT NULL,
    criado_em TIMESTAMP DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_formularios_nivel_risco ON formularios(nivel_risco);
CREATE INDEX IF NOT EXISTS idx_formularios_status ON formularios(status);
CREATE INDEX IF NOT EXISTS idx_formularios_criado_em ON formularios(criado_em);

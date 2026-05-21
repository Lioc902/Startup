-- ============================================================
-- OmniCRM — Multitenant SaaS Schema
-- Supabase PostgreSQL
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- TENANTS (Empresas assinantes)
-- ============================================================
CREATE TABLE IF NOT EXISTS tenants (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL,
  slug          TEXT UNIQUE NOT NULL,
  plan          TEXT NOT NULL DEFAULT 'starter' CHECK (plan IN ('starter', 'growth', 'enterprise')),
  logo_url      TEXT,
  domain        TEXT,
  settings      JSONB DEFAULT '{}',
  is_active     BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- USERS (Funcionários vinculados ao tenant)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  auth_user_id  UUID UNIQUE,  -- Supabase Auth UID
  email         TEXT NOT NULL,
  full_name     TEXT,
  avatar_url    TEXT,
  role          TEXT NOT NULL DEFAULT 'agent' CHECK (role IN ('owner', 'admin', 'agent', 'viewer')),
  is_active     BOOLEAN DEFAULT TRUE,
  last_seen_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tenant_id, email)
);

-- ============================================================
-- INTEGRATIONS (Tokens criptografados por canal)
-- ============================================================
CREATE TABLE IF NOT EXISTS integrations (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  channel         TEXT NOT NULL CHECK (channel IN ('facebook', 'instagram', 'google_business', 'email_imap', 'email_smtp', 'whatsapp')),
  name            TEXT NOT NULL,
  is_active       BOOLEAN DEFAULT FALSE,
  credentials     JSONB DEFAULT '{}',  -- Encrypted tokens stored as JSONB
  webhook_url     TEXT,
  page_id         TEXT,
  page_name       TEXT,
  last_sync_at    TIMESTAMPTZ,
  error_message   TEXT,
  metadata        JSONB DEFAULT '{}',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tenant_id, channel, page_id)
);

-- ============================================================
-- CONTACTS (Clientes/Leads centralizados)
-- ============================================================
CREATE TABLE IF NOT EXISTS contacts (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name          TEXT,
  email         TEXT,
  phone         TEXT,
  avatar_url    TEXT,
  source        TEXT,  -- facebook, instagram, google, email, manual
  external_id   TEXT,  -- ID na plataforma de origem
  tags          TEXT[] DEFAULT '{}',
  notes         TEXT,
  metadata      JSONB DEFAULT '{}',
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- CONVERSATIONS (Threads de conversa por canal)
-- ============================================================
CREATE TABLE IF NOT EXISTS conversations (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  integration_id  UUID REFERENCES integrations(id) ON DELETE SET NULL,
  contact_id      UUID REFERENCES contacts(id) ON DELETE SET NULL,
  channel         TEXT NOT NULL CHECK (channel IN ('facebook', 'instagram', 'google_business', 'email', 'whatsapp')),
  external_id     TEXT,  -- Thread ID na plataforma
  subject         TEXT,
  status          TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'pending', 'resolved', 'spam')),
  priority        TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  assigned_to     UUID REFERENCES users(id) ON DELETE SET NULL,
  last_message_at TIMESTAMPTZ DEFAULT NOW(),
  unread_count    INTEGER DEFAULT 0,
  tags            TEXT[] DEFAULT '{}',
  metadata        JSONB DEFAULT '{}',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INTERACTIONS (Mensagens, comentários, e-mails)
-- ============================================================
CREATE TABLE IF NOT EXISTS interactions (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id         UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  conversation_id   UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  integration_id    UUID REFERENCES integrations(id) ON DELETE SET NULL,
  contact_id        UUID REFERENCES contacts(id) ON DELETE SET NULL,
  channel           TEXT NOT NULL,
  direction         TEXT NOT NULL CHECK (direction IN ('inbound', 'outbound')),
  content           TEXT,
  content_type      TEXT DEFAULT 'text' CHECK (content_type IN ('text', 'html', 'image', 'video', 'audio', 'file', 'template')),
  attachments       JSONB DEFAULT '[]',
  external_id       TEXT,  -- Message ID na plataforma
  sender_name       TEXT,
  sender_avatar     TEXT,
  is_read           BOOLEAN DEFAULT FALSE,
  sent_by_user_id   UUID REFERENCES users(id) ON DELETE SET NULL,
  status            TEXT DEFAULT 'delivered' CHECK (status IN ('pending', 'sent', 'delivered', 'read', 'failed')),
  error_message     TEXT,
  metadata          JSONB DEFAULT '{}',
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- PRODUCT MANAGEMENT — FEEDBACKS
-- ============================================================
CREATE TABLE IF NOT EXISTS feedbacks (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  contact_id    UUID REFERENCES contacts(id) ON DELETE SET NULL,
  title         TEXT NOT NULL,
  description   TEXT,
  category      TEXT DEFAULT 'feature' CHECK (category IN ('feature', 'bug', 'improvement', 'question', 'other')),
  priority      TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  status        TEXT DEFAULT 'new' CHECK (status IN ('new', 'under_review', 'planned', 'in_progress', 'completed', 'declined')),
  votes         INTEGER DEFAULT 0,
  source        TEXT,  -- channel origin
  tags          TEXT[] DEFAULT '{}',
  metadata      JSONB DEFAULT '{}',
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- PRODUCT MANAGEMENT — ROADMAP
-- ============================================================
CREATE TABLE IF NOT EXISTS roadmap_items (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  feedback_id     UUID REFERENCES feedbacks(id) ON DELETE SET NULL,
  title           TEXT NOT NULL,
  description     TEXT,
  status          TEXT NOT NULL DEFAULT 'backlog' CHECK (status IN ('backlog', 'planned', 'in_progress', 'in_review', 'completed', 'cancelled')),
  priority        TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  category        TEXT,
  target_date     DATE,
  completed_at    TIMESTAMPTZ,
  assigned_to     UUID REFERENCES users(id) ON DELETE SET NULL,
  position        INTEGER DEFAULT 0,
  tags            TEXT[] DEFAULT '{}',
  metadata        JSONB DEFAULT '{}',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- PRODUCT MANAGEMENT — CHANGELOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS changelogs (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  roadmap_item_id UUID REFERENCES roadmap_items(id) ON DELETE SET NULL,
  version         TEXT,
  title           TEXT NOT NULL,
  description     TEXT,
  type            TEXT DEFAULT 'feature' CHECK (type IN ('feature', 'improvement', 'bugfix', 'breaking', 'security')),
  is_published    BOOLEAN DEFAULT FALSE,
  published_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INDEXES para performance
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_users_tenant ON users(tenant_id);
CREATE INDEX IF NOT EXISTS idx_users_auth ON users(auth_user_id);
CREATE INDEX IF NOT EXISTS idx_integrations_tenant ON integrations(tenant_id);
CREATE INDEX IF NOT EXISTS idx_contacts_tenant ON contacts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_conversations_tenant ON conversations(tenant_id);
CREATE INDEX IF NOT EXISTS idx_conversations_status ON conversations(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_conversations_channel ON conversations(tenant_id, channel);
CREATE INDEX IF NOT EXISTS idx_interactions_conversation ON interactions(conversation_id);
CREATE INDEX IF NOT EXISTS idx_interactions_tenant ON interactions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_interactions_created ON interactions(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_feedbacks_tenant ON feedbacks(tenant_id);
CREATE INDEX IF NOT EXISTS idx_feedbacks_status ON feedbacks(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_roadmap_tenant ON roadmap_items(tenant_id);
CREATE INDEX IF NOT EXISTS idx_roadmap_status ON roadmap_items(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_changelogs_tenant ON changelogs(tenant_id);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) — Multitenant isolation
-- ============================================================
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedbacks ENABLE ROW LEVEL SECURITY;
ALTER TABLE roadmap_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE changelogs ENABLE ROW LEVEL SECURITY;

-- RLS Policies: users can only see their tenant's data
CREATE POLICY "tenant_isolation_users" ON users
  FOR ALL USING (tenant_id = (
    SELECT tenant_id FROM users WHERE auth_user_id = auth.uid() LIMIT 1
  ));

CREATE POLICY "tenant_isolation_integrations" ON integrations
  FOR ALL USING (tenant_id = (
    SELECT tenant_id FROM users WHERE auth_user_id = auth.uid() LIMIT 1
  ));

CREATE POLICY "tenant_isolation_contacts" ON contacts
  FOR ALL USING (tenant_id = (
    SELECT tenant_id FROM users WHERE auth_user_id = auth.uid() LIMIT 1
  ));

CREATE POLICY "tenant_isolation_conversations" ON conversations
  FOR ALL USING (tenant_id = (
    SELECT tenant_id FROM users WHERE auth_user_id = auth.uid() LIMIT 1
  ));

CREATE POLICY "tenant_isolation_interactions" ON interactions
  FOR ALL USING (tenant_id = (
    SELECT tenant_id FROM users WHERE auth_user_id = auth.uid() LIMIT 1
  ));

CREATE POLICY "tenant_isolation_feedbacks" ON feedbacks
  FOR ALL USING (tenant_id = (
    SELECT tenant_id FROM users WHERE auth_user_id = auth.uid() LIMIT 1
  ));

CREATE POLICY "tenant_isolation_roadmap" ON roadmap_items
  FOR ALL USING (tenant_id = (
    SELECT tenant_id FROM users WHERE auth_user_id = auth.uid() LIMIT 1
  ));

CREATE POLICY "tenant_isolation_changelogs" ON changelogs
  FOR ALL USING (tenant_id = (
    SELECT tenant_id FROM users WHERE auth_user_id = auth.uid() LIMIT 1
  ));

-- ============================================================
-- SEED DATA — Demo tenant
-- ============================================================
INSERT INTO tenants (id, name, slug, plan) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Acme Corp Demo', 'acme-demo', 'growth')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO roadmap_items (tenant_id, title, description, status, priority, position) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Integração WhatsApp Business', 'Conectar API oficial do WhatsApp Business', 'planned', 'high', 1),
  ('00000000-0000-0000-0000-000000000001', 'Dashboard de Analytics Avançado', 'Métricas detalhadas por canal e agente', 'in_progress', 'high', 2),
  ('00000000-0000-0000-0000-000000000001', 'Automação de Respostas com IA', 'Sugestões automáticas baseadas em histórico', 'backlog', 'medium', 3),
  ('00000000-0000-0000-0000-000000000001', 'App Mobile para Agentes', 'Aplicativo iOS e Android para atendimento', 'backlog', 'medium', 4),
  ('00000000-0000-0000-0000-000000000001', 'Relatórios Exportáveis em PDF', 'Exportar relatórios de atendimento', 'completed', 'low', 5)
ON CONFLICT DO NOTHING;

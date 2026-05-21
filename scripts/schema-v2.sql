-- ============================================================
-- OmniCRM v2 — Tabelas adicionais
-- Adiciona: financial_transactions, email_campaigns, employee_invites
-- ============================================================

-- ============================================================
-- FINANCIAL TRANSACTIONS (Fluxo de Caixa)
-- ============================================================
CREATE TABLE IF NOT EXISTS financial_transactions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  type            TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  category        TEXT NOT NULL CHECK (category IN ('salary', 'infrastructure', 'marketing', 'tax', 'supplier', 'service', 'product_sale', 'subscription', 'other')),
  description     TEXT NOT NULL,
  amount          NUMERIC(15,2) NOT NULL,
  currency        TEXT DEFAULT 'BRL',
  status          TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'cancelled')),
  due_date        DATE,
  paid_at         TIMESTAMPTZ,
  recurrence      TEXT DEFAULT 'none' CHECK (recurrence IN ('none', 'weekly', 'monthly', 'yearly')),
  attachment_url  TEXT,
  notes           TEXT,
  created_by      UUID REFERENCES users(id) ON DELETE SET NULL,
  contact_id      UUID REFERENCES contacts(id) ON DELETE SET NULL,
  tags            TEXT[] DEFAULT '{}',
  metadata        JSONB DEFAULT '{}',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- EMAIL CAMPAIGNS (E-mail Marketing)
-- ============================================================
CREATE TABLE IF NOT EXISTS email_campaigns (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  subject         TEXT NOT NULL,
  body_html       TEXT,
  body_text       TEXT,
  from_name       TEXT,
  from_email      TEXT,
  status          TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'sending', 'sent', 'paused', 'cancelled')),
  scheduled_at    TIMESTAMPTZ,
  sent_at         TIMESTAMPTZ,
  recipient_count INTEGER DEFAULT 0,
  open_count      INTEGER DEFAULT 0,
  click_count     INTEGER DEFAULT 0,
  bounce_count    INTEGER DEFAULT 0,
  unsubscribe_count INTEGER DEFAULT 0,
  tags            TEXT[] DEFAULT '{}',
  segment_filter  JSONB DEFAULT '{}',
  created_by      UUID REFERENCES users(id) ON DELETE SET NULL,
  metadata        JSONB DEFAULT '{}',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- EMPLOYEE INVITES (Convites de funcionários)
-- ============================================================
CREATE TABLE IF NOT EXISTS employee_invites (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id   UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  full_name   TEXT,
  role        TEXT NOT NULL DEFAULT 'agent' CHECK (role IN ('admin', 'agent', 'viewer', 'financial')),
  token       TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  status      TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired', 'cancelled')),
  invited_by  UUID REFERENCES users(id) ON DELETE SET NULL,
  expires_at  TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days'),
  accepted_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tenant_id, email)
);

-- ============================================================
-- Atualizar tabela users — adicionar campo department e position
-- ============================================================
ALTER TABLE users ADD COLUMN IF NOT EXISTS department TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS position TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS salary NUMERIC(12,2);

-- Atualizar tabela tenants — adicionar campos de onboarding
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS cnpj TEXT;
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS primary_color TEXT DEFAULT '#5DD62C';
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS secondary_color TEXT DEFAULT '#337418';
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT FALSE;
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS address JSONB DEFAULT '{}';
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS website TEXT;

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_financial_tenant ON financial_transactions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_financial_type ON financial_transactions(tenant_id, type);
CREATE INDEX IF NOT EXISTS idx_financial_status ON financial_transactions(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_financial_due ON financial_transactions(tenant_id, due_date);
CREATE INDEX IF NOT EXISTS idx_campaigns_tenant ON email_campaigns(tenant_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON email_campaigns(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_invites_tenant ON employee_invites(tenant_id);
CREATE INDEX IF NOT EXISTS idx_invites_token ON employee_invites(token);

-- ============================================================
-- RLS
-- ============================================================
ALTER TABLE financial_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_invites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tenant_isolation_financial" ON financial_transactions
  FOR ALL USING (tenant_id = (SELECT tenant_id FROM users WHERE auth_user_id = auth.uid() LIMIT 1));

CREATE POLICY "tenant_isolation_campaigns" ON email_campaigns
  FOR ALL USING (tenant_id = (SELECT tenant_id FROM users WHERE auth_user_id = auth.uid() LIMIT 1));

CREATE POLICY "tenant_isolation_invites" ON employee_invites
  FOR ALL USING (tenant_id = (SELECT tenant_id FROM users WHERE auth_user_id = auth.uid() LIMIT 1));

-- ============================================================
-- SEED DATA financeiro para demo
-- ============================================================
INSERT INTO financial_transactions (tenant_id, type, category, description, amount, status, due_date, paid_at) VALUES
  ('00000000-0000-0000-0000-000000000001', 'income',  'subscription',    'Assinatura Plano Growth — Cliente A',  2490.00, 'paid',    '2026-05-01', '2026-05-01'),
  ('00000000-0000-0000-0000-000000000001', 'income',  'product_sale',    'Venda de Licenças — Lote 05/2026',     8750.00, 'paid',    '2026-05-10', '2026-05-10'),
  ('00000000-0000-0000-0000-000000000001', 'income',  'service',         'Consultoria de Implementação',         3200.00, 'pending', '2026-05-28', NULL),
  ('00000000-0000-0000-0000-000000000001', 'expense', 'infrastructure',  'AWS / Cloudflare — Maio 2026',          890.00, 'paid',    '2026-05-05', '2026-05-05'),
  ('00000000-0000-0000-0000-000000000001', 'expense', 'salary',          'Folha de Pagamento — Maio 2026',       12400.00,'paid',    '2026-05-05', '2026-05-05'),
  ('00000000-0000-0000-0000-000000000001', 'expense', 'marketing',       'Google Ads — Campanha Maio',            1200.00,'paid',    '2026-05-15', '2026-05-15'),
  ('00000000-0000-0000-0000-000000000001', 'expense', 'supplier',        'Licença Twilio WhatsApp API',            450.00,'pending', '2026-05-30', NULL),
  ('00000000-0000-0000-0000-000000000001', 'income',  'subscription',    'Assinatura Plano Enterprise — Cliente B',4990.00,'pending','2026-05-31', NULL)
ON CONFLICT DO NOTHING;

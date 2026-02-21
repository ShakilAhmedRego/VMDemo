-- ============================================================
-- VERIFIEDMEASURE — SUPABASE SCHEMA
-- Run this in Supabase SQL Editor (Schema: public)
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- AUTH: user_profiles
-- ============================================================
CREATE TABLE IF NOT EXISTS user_profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role        TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, role)
  VALUES (NEW.id, 'user')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- CREDITS: credit_ledger (append-only)
-- ============================================================
CREATE TABLE IF NOT EXISTS credit_ledger (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  delta       INTEGER NOT NULL,  -- positive = credit added, negative = deducted
  reason      TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 1) DEALFLOW — companies
-- ============================================================
CREATE TABLE IF NOT EXISTS companies (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name      TEXT NOT NULL,
  funding_stage     TEXT,
  total_raised      NUMERIC(15,2),
  sector            TEXT,
  country           TEXT,
  founded_year      INTEGER,
  investors         TEXT,
  intelligence_score INTEGER CHECK (intelligence_score BETWEEN 0 AND 100),
  workflow_status   TEXT DEFAULT 'new',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS company_access (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company_id  UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, company_id)
);

-- ============================================================
-- 2) SALESINTEL — b2b_leads
-- ============================================================
CREATE TABLE IF NOT EXISTS b2b_leads (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company          TEXT NOT NULL,
  full_name        TEXT,
  first_name       TEXT,
  title            TEXT,
  email            TEXT,
  phone            TEXT,
  linkedin_url     TEXT,
  employee_count   INTEGER,
  industry         TEXT,
  company_size     TEXT,
  country          TEXT,
  email_status     TEXT DEFAULT 'unknown',
  email_verified   BOOLEAN DEFAULT FALSE,
  priority         TEXT DEFAULT 'normal',
  workflow_status  TEXT DEFAULT 'new',
  signals          TEXT,
  intelligence_score INTEGER CHECK (intelligence_score BETWEEN 0 AND 100),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lead_access (
  id       UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id  UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lead_id  UUID NOT NULL REFERENCES b2b_leads(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, lead_id)
);

-- ============================================================
-- 3) SUPPLYINTEL — suppliers
-- ============================================================
CREATE TABLE IF NOT EXISTS suppliers (
  id                 UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_name      TEXT NOT NULL,
  country            TEXT,
  region             TEXT,
  tier               TEXT,
  primary_category   TEXT,
  risk_score         INTEGER CHECK (risk_score BETWEEN 0 AND 100),
  compliance_status  TEXT DEFAULT 'unknown',
  lead_time_days     INTEGER,
  certifications     TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS supplier_access (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  supplier_id  UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, supplier_id)
);

-- ============================================================
-- 4) CLINICALINTEL — clinical_trials
-- ============================================================
CREATE TABLE IF NOT EXISTS clinical_trials (
  id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trial_title          TEXT NOT NULL,
  phase                TEXT,
  recruitment_status   TEXT DEFAULT 'unknown',
  condition            TEXT,
  intervention_type    TEXT,
  sponsor_company      TEXT,
  eligibility_criteria TEXT,
  locations            TEXT,
  complexity_score     INTEGER CHECK (complexity_score BETWEEN 0 AND 100),
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trial_access (
  id        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id   UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  trial_id  UUID NOT NULL REFERENCES clinical_trials(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, trial_id)
);

-- ============================================================
-- 5) LEGALINTEL — legal_cases
-- ============================================================
CREATE TABLE IF NOT EXISTS legal_cases (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_title       TEXT NOT NULL,
  jurisdiction     TEXT,
  case_type        TEXT,
  status           TEXT DEFAULT 'active',
  filed_date       DATE,
  damages_claimed  NUMERIC(15,2),
  parties          TEXT,
  counsel          TEXT,
  timeline         TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS case_access (
  id       UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id  UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  case_id  UUID NOT NULL REFERENCES legal_cases(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, case_id)
);

-- ============================================================
-- 6) MARKETRESEARCH — market_entities
-- ============================================================
CREATE TABLE IF NOT EXISTS market_entities (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_name       TEXT NOT NULL,
  category         TEXT,
  subcategory      TEXT,
  market_region    TEXT,
  trend_score      INTEGER CHECK (trend_score BETWEEN 0 AND 100),
  sentiment_score  INTEGER CHECK (sentiment_score BETWEEN 0 AND 100),
  data_source      TEXT,
  products         TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS entity_access (
  id        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id   UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  entity_id UUID NOT NULL REFERENCES market_entities(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, entity_id)
);

-- ============================================================
-- 7) ACADEMICINTEL — papers
-- ============================================================
CREATE TABLE IF NOT EXISTS papers (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title               TEXT NOT NULL,
  doi                 TEXT,
  journal             TEXT,
  published_year      INTEGER,
  field_of_study      TEXT,
  citation_count      INTEGER DEFAULT 0,
  is_open_access      BOOLEAN DEFAULT FALSE,
  collaboration_score INTEGER CHECK (collaboration_score BETWEEN 0 AND 100),
  h_index             INTEGER,
  impact_factor       NUMERIC(6,3),
  authors             TEXT,
  funding_source      TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS paper_access (
  id       UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id  UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  paper_id UUID NOT NULL REFERENCES papers(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, paper_id)
);

-- ============================================================
-- 8) CREATORINTEL — creators
-- ============================================================
CREATE TABLE IF NOT EXISTS creators (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  creator_name          TEXT NOT NULL,
  primary_platform      TEXT,
  niche                 TEXT,
  country               TEXT,
  followers             INTEGER DEFAULT 0,
  engagement_rate       NUMERIC(5,2),
  is_verified           BOOLEAN DEFAULT FALSE,
  avg_views             INTEGER,
  post_frequency        TEXT,
  audience_demographics TEXT,
  brand_partnerships    TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS creator_access (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  creator_id UUID NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, creator_id)
);

-- ============================================================
-- 9) GAMINGINTEL — game_studios
-- ============================================================
CREATE TABLE IF NOT EXISTS game_studios (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  studio_name     TEXT NOT NULL,
  country         TEXT,
  founded_year    INTEGER,
  team_size       INTEGER,
  engine_used     TEXT,
  avg_metacritic  INTEGER,
  funding_stage   TEXT,
  tech_stack      TEXT,
  games_released  INTEGER DEFAULT 0,
  community_size  INTEGER,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS studio_access (
  id        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id   UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  studio_id UUID NOT NULL REFERENCES game_studios(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, studio_id)
);

-- ============================================================
-- 10) REALESTATEINTEL — properties
-- ============================================================
CREATE TABLE IF NOT EXISTS properties (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_name       TEXT NOT NULL,
  property_type       TEXT,
  city                TEXT,
  state               TEXT,
  zip_code            TEXT,
  valuation_estimate  NUMERIC(15,2),
  risk_score          INTEGER CHECK (risk_score BETWEEN 0 AND 100),
  debt_maturity_flag  BOOLEAN DEFAULT FALSE,
  owner_name          TEXT,
  loan_amount         NUMERIC(15,2),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS property_access (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, property_id)
);

-- ============================================================
-- 11) PRIVATECREDITINTEL — private_companies
-- ============================================================
CREATE TABLE IF NOT EXISTS private_companies (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name      TEXT NOT NULL,
  industry          TEXT,
  state             TEXT,
  founded_year      INTEGER,
  employee_count    INTEGER,
  revenue_estimate  NUMERIC(15,2),
  credit_risk_score INTEGER CHECK (credit_risk_score BETWEEN 0 AND 100),
  delinquency_flag  BOOLEAN DEFAULT FALSE,
  payment_history   TEXT,
  credit_utilization NUMERIC(5,2),
  ucc_filings       TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pc_company_access (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES private_companies(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, company_id)
);

-- ============================================================
-- 12) CYBERINTEL — organizations
-- ============================================================
CREATE TABLE IF NOT EXISTS organizations (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_name     TEXT NOT NULL,
  industry              TEXT,
  employee_count        INTEGER,
  country               TEXT,
  tech_stack            TEXT,
  security_posture_score INTEGER CHECK (security_posture_score BETWEEN 0 AND 100),
  attack_surface_score  INTEGER CHECK (attack_surface_score BETWEEN 0 AND 100),
  breach_count_12m      INTEGER DEFAULT 0,
  open_ports            INTEGER,
  exposed_services      TEXT,
  cve_list              TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS org_access (
  id      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id  UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, org_id)
);

-- ============================================================
-- 13) BIOPHARMINTEL — drug_programs
-- ============================================================
CREATE TABLE IF NOT EXISTS drug_programs (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  program_name        TEXT NOT NULL,
  phase               TEXT,
  development_status  TEXT DEFAULT 'active',
  mechanism_of_action TEXT,
  modality            TEXT,
  indication          TEXT,
  disease_area        TEXT,
  sponsor_company     TEXT,
  deal_history        TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS program_access (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  program_id UUID NOT NULL REFERENCES drug_programs(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, program_id)
);

-- ============================================================
-- 14) INDUSTRIALINTEL — industrial_facilities
-- ============================================================
CREATE TABLE IF NOT EXISTS industrial_facilities (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  facility_name       TEXT NOT NULL,
  facility_type       TEXT,
  country             TEXT,
  state               TEXT,
  risk_score          INTEGER CHECK (risk_score BETWEEN 0 AND 100),
  is_expanding        BOOLEAN DEFAULT FALSE,
  compliance_events   INTEGER DEFAULT 0,
  production_capacity TEXT,
  certifications      TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS facility_access (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  facility_id UUID NOT NULL REFERENCES industrial_facilities(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, facility_id)
);

-- ============================================================
-- 15) GOVINTEL — gov_opportunities
-- ============================================================
CREATE TABLE IF NOT EXISTS gov_opportunities (
  id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  opportunity_title    TEXT NOT NULL,
  agency               TEXT,
  set_aside_type       TEXT,
  naics_code           TEXT,
  contract_type        TEXT,
  status               TEXT DEFAULT 'open',
  posted_date          DATE,
  deadline             DATE,
  expected_award_date  DATE,
  award_amount         NUMERIC(15,2),
  description          TEXT,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS opportunity_access (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  opportunity_id  UUID NOT NULL REFERENCES gov_opportunities(id) ON DELETE CASCADE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, opportunity_id)
);

-- ============================================================
-- 16) INSURANCEINTEL — insurance_accounts
-- ============================================================
CREATE TABLE IF NOT EXISTS insurance_accounts (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_name     TEXT NOT NULL,
  account_type     TEXT CHECK (account_type IN ('carrier', 'broker', 'mga', 'reinsurer', 'other')),
  hq_state         TEXT,
  state            TEXT,
  founded_year     INTEGER,
  employee_count   INTEGER,
  compliance_score INTEGER CHECK (compliance_score BETWEEN 0 AND 100),
  lines_of_business TEXT,
  licenses         TEXT,
  loss_ratio       NUMERIC(6,2),
  combined_ratio   NUMERIC(6,2),
  risk_rating      TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS account_access (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES insurance_accounts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, account_id)
);

-- ============================================================
-- RLS POLICIES
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_ledger ENABLE ROW LEVEL SECURITY;

ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE b2b_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_trials ENABLE ROW LEVEL SECURITY;
ALTER TABLE trial_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE legal_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE case_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_entities ENABLE ROW LEVEL SECURITY;
ALTER TABLE entity_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE papers ENABLE ROW LEVEL SECURITY;
ALTER TABLE paper_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE creators ENABLE ROW LEVEL SECURITY;
ALTER TABLE creator_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_studios ENABLE ROW LEVEL SECURITY;
ALTER TABLE studio_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE private_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE pc_company_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE org_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE drug_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE industrial_facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE facility_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE gov_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE opportunity_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE account_access ENABLE ROW LEVEL SECURITY;

-- user_profiles: own row only
CREATE POLICY "users_own_profile" ON user_profiles
  FOR ALL USING (auth.uid() = id);

-- credit_ledger: own rows only
CREATE POLICY "users_own_credits" ON credit_ledger
  FOR SELECT USING (auth.uid() = user_id);

-- Data tables: authenticated users can read all rows (preview model)
CREATE POLICY "auth_read_companies"    ON companies          FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_leads"        ON b2b_leads          FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_suppliers"    ON suppliers          FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_trials"       ON clinical_trials    FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_cases"        ON legal_cases        FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_entities"     ON market_entities    FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_papers"       ON papers             FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_creators"     ON creators           FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_studios"      ON game_studios       FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_properties"   ON properties         FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_pc_companies" ON private_companies  FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_orgs"         ON organizations      FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_programs"     ON drug_programs      FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_facilities"   ON industrial_facilities FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_opps"         ON gov_opportunities  FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_read_accounts"     ON insurance_accounts FOR SELECT TO authenticated USING (true);

-- Access tables: users see only their own unlocked rows
CREATE POLICY "own_company_access"    ON company_access     FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_lead_access"       ON lead_access        FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_supplier_access"   ON supplier_access    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_trial_access"      ON trial_access       FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_case_access"       ON case_access        FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_entity_access"     ON entity_access      FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_paper_access"      ON paper_access       FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_creator_access"    ON creator_access     FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_studio_access"     ON studio_access      FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_property_access"   ON property_access    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_pc_access"         ON pc_company_access  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_org_access"        ON org_access         FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_program_access"    ON program_access     FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_facility_access"   ON facility_access    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_opp_access"        ON opportunity_access FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own_account_access"    ON account_access     FOR SELECT USING (auth.uid() = user_id);

-- ============================================================
-- RPC FUNCTIONS (unlock_*_secure)
-- Each function: inserts access rows + deducts credits
-- Uses SECURITY DEFINER so no service role key needed
-- ============================================================

-- Helper: deduct credits
CREATE OR REPLACE FUNCTION deduct_credits(p_user_id UUID, p_amount INTEGER, p_reason TEXT)
RETURNS VOID AS $$
BEGIN
  INSERT INTO credit_ledger (user_id, delta, reason)
  VALUES (p_user_id, -p_amount, p_reason);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper: get credit balance
CREATE OR REPLACE FUNCTION get_credit_balance(p_user_id UUID)
RETURNS INTEGER AS $$
  SELECT COALESCE(SUM(delta), 0)::INTEGER FROM credit_ledger WHERE user_id = p_user_id;
$$ LANGUAGE sql SECURITY DEFINER;

-- 1) unlock_companies_secure
CREATE OR REPLACE FUNCTION unlock_companies_secure(p_company_ids UUID[])
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_new_ids UUID[];
  v_cost INTEGER;
BEGIN
  SELECT ARRAY(
    SELECT unnest(p_company_ids)
    EXCEPT
    SELECT company_id FROM company_access WHERE user_id = v_user_id
  ) INTO v_new_ids;

  v_cost := array_length(v_new_ids, 1);
  IF v_cost IS NULL OR v_cost = 0 THEN RETURN; END IF;

  IF get_credit_balance(v_user_id) < v_cost THEN
    RAISE EXCEPTION 'Insufficient credits';
  END IF;

  INSERT INTO company_access (user_id, company_id)
  SELECT v_user_id, unnest(v_new_ids)
  ON CONFLICT (user_id, company_id) DO NOTHING;

  PERFORM deduct_credits(v_user_id, v_cost, 'unlock_companies');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2) unlock_leads_secure
CREATE OR REPLACE FUNCTION unlock_leads_secure(p_lead_ids UUID[])
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_new_ids UUID[];
  v_cost INTEGER;
BEGIN
  SELECT ARRAY(SELECT unnest(p_lead_ids) EXCEPT SELECT lead_id FROM lead_access WHERE user_id = v_user_id) INTO v_new_ids;
  v_cost := array_length(v_new_ids, 1);
  IF v_cost IS NULL OR v_cost = 0 THEN RETURN; END IF;
  IF get_credit_balance(v_user_id) < v_cost THEN RAISE EXCEPTION 'Insufficient credits'; END IF;
  INSERT INTO lead_access (user_id, lead_id) SELECT v_user_id, unnest(v_new_ids) ON CONFLICT DO NOTHING;
  PERFORM deduct_credits(v_user_id, v_cost, 'unlock_leads');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3) unlock_suppliers_secure
CREATE OR REPLACE FUNCTION unlock_suppliers_secure(p_supplier_ids UUID[])
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_new_ids UUID[];
  v_cost INTEGER;
BEGIN
  SELECT ARRAY(SELECT unnest(p_supplier_ids) EXCEPT SELECT supplier_id FROM supplier_access WHERE user_id = v_user_id) INTO v_new_ids;
  v_cost := array_length(v_new_ids, 1);
  IF v_cost IS NULL OR v_cost = 0 THEN RETURN; END IF;
  IF get_credit_balance(v_user_id) < v_cost THEN RAISE EXCEPTION 'Insufficient credits'; END IF;
  INSERT INTO supplier_access (user_id, supplier_id) SELECT v_user_id, unnest(v_new_ids) ON CONFLICT DO NOTHING;
  PERFORM deduct_credits(v_user_id, v_cost, 'unlock_suppliers');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4) unlock_trials_secure
CREATE OR REPLACE FUNCTION unlock_trials_secure(p_trial_ids UUID[])
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_new_ids UUID[];
  v_cost INTEGER;
BEGIN
  SELECT ARRAY(SELECT unnest(p_trial_ids) EXCEPT SELECT trial_id FROM trial_access WHERE user_id = v_user_id) INTO v_new_ids;
  v_cost := array_length(v_new_ids, 1);
  IF v_cost IS NULL OR v_cost = 0 THEN RETURN; END IF;
  IF get_credit_balance(v_user_id) < v_cost THEN RAISE EXCEPTION 'Insufficient credits'; END IF;
  INSERT INTO trial_access (user_id, trial_id) SELECT v_user_id, unnest(v_new_ids) ON CONFLICT DO NOTHING;
  PERFORM deduct_credits(v_user_id, v_cost, 'unlock_trials');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5) unlock_cases_secure
CREATE OR REPLACE FUNCTION unlock_cases_secure(p_case_ids UUID[])
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_new_ids UUID[];
  v_cost INTEGER;
BEGIN
  SELECT ARRAY(SELECT unnest(p_case_ids) EXCEPT SELECT case_id FROM case_access WHERE user_id = v_user_id) INTO v_new_ids;
  v_cost := array_length(v_new_ids, 1);
  IF v_cost IS NULL OR v_cost = 0 THEN RETURN; END IF;
  IF get_credit_balance(v_user_id) < v_cost THEN RAISE EXCEPTION 'Insufficient credits'; END IF;
  INSERT INTO case_access (user_id, case_id) SELECT v_user_id, unnest(v_new_ids) ON CONFLICT DO NOTHING;
  PERFORM deduct_credits(v_user_id, v_cost, 'unlock_cases');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6) unlock_entities_secure
CREATE OR REPLACE FUNCTION unlock_entities_secure(p_entity_ids UUID[])
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_new_ids UUID[];
  v_cost INTEGER;
BEGIN
  SELECT ARRAY(SELECT unnest(p_entity_ids) EXCEPT SELECT entity_id FROM entity_access WHERE user_id = v_user_id) INTO v_new_ids;
  v_cost := array_length(v_new_ids, 1);
  IF v_cost IS NULL OR v_cost = 0 THEN RETURN; END IF;
  IF get_credit_balance(v_user_id) < v_cost THEN RAISE EXCEPTION 'Insufficient credits'; END IF;
  INSERT INTO entity_access (user_id, entity_id) SELECT v_user_id, unnest(v_new_ids) ON CONFLICT DO NOTHING;
  PERFORM deduct_credits(v_user_id, v_cost, 'unlock_entities');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7) unlock_papers_secure
CREATE OR REPLACE FUNCTION unlock_papers_secure(p_paper_ids UUID[])
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_new_ids UUID[];
  v_cost INTEGER;
BEGIN
  SELECT ARRAY(SELECT unnest(p_paper_ids) EXCEPT SELECT paper_id FROM paper_access WHERE user_id = v_user_id) INTO v_new_ids;
  v_cost := array_length(v_new_ids, 1);
  IF v_cost IS NULL OR v_cost = 0 THEN RETURN; END IF;
  IF get_credit_balance(v_user_id) < v_cost THEN RAISE EXCEPTION 'Insufficient credits'; END IF;
  INSERT INTO paper_access (user_id, paper_id) SELECT v_user_id, unnest(v_new_ids) ON CONFLICT DO NOTHING;
  PERFORM deduct_credits(v_user_id, v_cost, 'unlock_papers');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 8) unlock_creators_secure
CREATE OR REPLACE FUNCTION unlock_creators_secure(p_creator_ids UUID[])
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_new_ids UUID[];
  v_cost INTEGER;
BEGIN
  SELECT ARRAY(SELECT unnest(p_creator_ids) EXCEPT SELECT creator_id FROM creator_access WHERE user_id = v_user_id) INTO v_new_ids;
  v_cost := array_length(v_new_ids, 1);
  IF v_cost IS NULL OR v_cost = 0 THEN RETURN; END IF;
  IF get_credit_balance(v_user_id) < v_cost THEN RAISE EXCEPTION 'Insufficient credits'; END IF;
  INSERT INTO creator_access (user_id, creator_id) SELECT v_user_id, unnest(v_new_ids) ON CONFLICT DO NOTHING;
  PERFORM deduct_credits(v_user_id, v_cost, 'unlock_creators');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 9) unlock_studios_secure
CREATE OR REPLACE FUNCTION unlock_studios_secure(p_studio_ids UUID[])
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_new_ids UUID[];
  v_cost INTEGER;
BEGIN
  SELECT ARRAY(SELECT unnest(p_studio_ids) EXCEPT SELECT studio_id FROM studio_access WHERE user_id = v_user_id) INTO v_new_ids;
  v_cost := array_length(v_new_ids, 1);
  IF v_cost IS NULL OR v_cost = 0 THEN RETURN; END IF;
  IF get_credit_balance(v_user_id) < v_cost THEN RAISE EXCEPTION 'Insufficient credits'; END IF;
  INSERT INTO studio_access (user_id, studio_id) SELECT v_user_id, unnest(v_new_ids) ON CONFLICT DO NOTHING;
  PERFORM deduct_credits(v_user_id, v_cost, 'unlock_studios');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 10) unlock_properties_secure
CREATE OR REPLACE FUNCTION unlock_properties_secure(p_property_ids UUID[])
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_new_ids UUID[];
  v_cost INTEGER;
BEGIN
  SELECT ARRAY(SELECT unnest(p_property_ids) EXCEPT SELECT property_id FROM property_access WHERE user_id = v_user_id) INTO v_new_ids;
  v_cost := array_length(v_new_ids, 1);
  IF v_cost IS NULL OR v_cost = 0 THEN RETURN; END IF;
  IF get_credit_balance(v_user_id) < v_cost THEN RAISE EXCEPTION 'Insufficient credits'; END IF;
  INSERT INTO property_access (user_id, property_id) SELECT v_user_id, unnest(v_new_ids) ON CONFLICT DO NOTHING;
  PERFORM deduct_credits(v_user_id, v_cost, 'unlock_properties');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 11) unlock_private_companies_secure
CREATE OR REPLACE FUNCTION unlock_private_companies_secure(p_company_ids UUID[])
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_new_ids UUID[];
  v_cost INTEGER;
BEGIN
  SELECT ARRAY(SELECT unnest(p_company_ids) EXCEPT SELECT company_id FROM pc_company_access WHERE user_id = v_user_id) INTO v_new_ids;
  v_cost := array_length(v_new_ids, 1);
  IF v_cost IS NULL OR v_cost = 0 THEN RETURN; END IF;
  IF get_credit_balance(v_user_id) < v_cost THEN RAISE EXCEPTION 'Insufficient credits'; END IF;
  INSERT INTO pc_company_access (user_id, company_id) SELECT v_user_id, unnest(v_new_ids) ON CONFLICT DO NOTHING;
  PERFORM deduct_credits(v_user_id, v_cost, 'unlock_private_companies');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 12) unlock_organizations_secure
CREATE OR REPLACE FUNCTION unlock_organizations_secure(p_org_ids UUID[])
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_new_ids UUID[];
  v_cost INTEGER;
BEGIN
  SELECT ARRAY(SELECT unnest(p_org_ids) EXCEPT SELECT org_id FROM org_access WHERE user_id = v_user_id) INTO v_new_ids;
  v_cost := array_length(v_new_ids, 1);
  IF v_cost IS NULL OR v_cost = 0 THEN RETURN; END IF;
  IF get_credit_balance(v_user_id) < v_cost THEN RAISE EXCEPTION 'Insufficient credits'; END IF;
  INSERT INTO org_access (user_id, org_id) SELECT v_user_id, unnest(v_new_ids) ON CONFLICT DO NOTHING;
  PERFORM deduct_credits(v_user_id, v_cost, 'unlock_organizations');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 13) unlock_programs_secure
CREATE OR REPLACE FUNCTION unlock_programs_secure(p_program_ids UUID[])
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_new_ids UUID[];
  v_cost INTEGER;
BEGIN
  SELECT ARRAY(SELECT unnest(p_program_ids) EXCEPT SELECT program_id FROM program_access WHERE user_id = v_user_id) INTO v_new_ids;
  v_cost := array_length(v_new_ids, 1);
  IF v_cost IS NULL OR v_cost = 0 THEN RETURN; END IF;
  IF get_credit_balance(v_user_id) < v_cost THEN RAISE EXCEPTION 'Insufficient credits'; END IF;
  INSERT INTO program_access (user_id, program_id) SELECT v_user_id, unnest(v_new_ids) ON CONFLICT DO NOTHING;
  PERFORM deduct_credits(v_user_id, v_cost, 'unlock_programs');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 14) unlock_facilities_secure
CREATE OR REPLACE FUNCTION unlock_facilities_secure(p_facility_ids UUID[])
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_new_ids UUID[];
  v_cost INTEGER;
BEGIN
  SELECT ARRAY(SELECT unnest(p_facility_ids) EXCEPT SELECT facility_id FROM facility_access WHERE user_id = v_user_id) INTO v_new_ids;
  v_cost := array_length(v_new_ids, 1);
  IF v_cost IS NULL OR v_cost = 0 THEN RETURN; END IF;
  IF get_credit_balance(v_user_id) < v_cost THEN RAISE EXCEPTION 'Insufficient credits'; END IF;
  INSERT INTO facility_access (user_id, facility_id) SELECT v_user_id, unnest(v_new_ids) ON CONFLICT DO NOTHING;
  PERFORM deduct_credits(v_user_id, v_cost, 'unlock_facilities');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 15) unlock_opportunities_secure
CREATE OR REPLACE FUNCTION unlock_opportunities_secure(p_opportunity_ids UUID[])
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_new_ids UUID[];
  v_cost INTEGER;
BEGIN
  SELECT ARRAY(SELECT unnest(p_opportunity_ids) EXCEPT SELECT opportunity_id FROM opportunity_access WHERE user_id = v_user_id) INTO v_new_ids;
  v_cost := array_length(v_new_ids, 1);
  IF v_cost IS NULL OR v_cost = 0 THEN RETURN; END IF;
  IF get_credit_balance(v_user_id) < v_cost THEN RAISE EXCEPTION 'Insufficient credits'; END IF;
  INSERT INTO opportunity_access (user_id, opportunity_id) SELECT v_user_id, unnest(v_new_ids) ON CONFLICT DO NOTHING;
  PERFORM deduct_credits(v_user_id, v_cost, 'unlock_opportunities');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 16) unlock_accounts_secure
CREATE OR REPLACE FUNCTION unlock_accounts_secure(p_account_ids UUID[])
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_new_ids UUID[];
  v_cost INTEGER;
BEGIN
  SELECT ARRAY(SELECT unnest(p_account_ids) EXCEPT SELECT account_id FROM account_access WHERE user_id = v_user_id) INTO v_new_ids;
  v_cost := array_length(v_new_ids, 1);
  IF v_cost IS NULL OR v_cost = 0 THEN RETURN; END IF;
  IF get_credit_balance(v_user_id) < v_cost THEN RAISE EXCEPTION 'Insufficient credits'; END IF;
  INSERT INTO account_access (user_id, account_id) SELECT v_user_id, unnest(v_new_ids) ON CONFLICT DO NOTHING;
  PERFORM deduct_credits(v_user_id, v_cost, 'unlock_accounts');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

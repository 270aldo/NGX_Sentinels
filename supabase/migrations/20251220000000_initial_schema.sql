-- NGX SENTINEL Database Schema
-- Version: 1.0.0
-- Created: 2025-12-20

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- SCANS TABLE
-- Tracks all scan operations
-- ============================================================================
CREATE TABLE sentinel_scans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type TEXT NOT NULL CHECK (type IN ('full', 'security', 'quality', 'deps', 'docs', 'health', 'quick')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed', 'cancelled')),
    repositories TEXT[] NOT NULL,
    target_paths TEXT[] DEFAULT '{}',
    exclude_patterns TEXT[] DEFAULT ARRAY['node_modules', '.git', '__pycache__', 'dist', 'build'],
    agents_invoked TEXT[] DEFAULT '{}',
    findings_count INTEGER DEFAULT 0,
    critical_count INTEGER DEFAULT 0,
    high_count INTEGER DEFAULT 0,
    medium_count INTEGER DEFAULT 0,
    low_count INTEGER DEFAULT 0,
    trigger_source TEXT DEFAULT 'manual' CHECK (trigger_source IN ('manual', 'scheduled', 'pr', 'push', 'webhook')),
    trigger_ref TEXT, -- PR number, commit SHA, etc.
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    duration_ms INTEGER,
    total_tokens INTEGER,
    estimated_cost_usd DECIMAL(10, 4),
    error_message TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- FINDINGS TABLE
-- Individual security/quality findings
-- ============================================================================
CREATE TABLE sentinel_findings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    scan_id UUID REFERENCES sentinel_scans(id) ON DELETE CASCADE,
    finding_id TEXT NOT NULL, -- Agent-generated ID like GUARD-001
    agent_id TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('critical', 'high', 'medium', 'low')),
    category TEXT NOT NULL,
    repository TEXT NOT NULL,
    file_path TEXT,
    line_number INTEGER,
    column_number INTEGER,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    evidence TEXT,
    remediation TEXT,
    cwe TEXT, -- CWE reference like CWE-89
    cvss DECIMAL(3, 1), -- CVSS score 0.0-10.0
    confidence TEXT DEFAULT 'high' CHECK (confidence IN ('high', 'medium', 'low')),
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'ignored', 'false_positive', 'in_progress')),
    resolved_at TIMESTAMPTZ,
    resolved_by UUID,
    ignore_reason TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Prevent duplicate findings in same scan
    UNIQUE(scan_id, finding_id)
);

-- ============================================================================
-- REPORTS TABLE
-- Generated reports from scans
-- ============================================================================
CREATE TABLE sentinel_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    scan_id UUID REFERENCES sentinel_scans(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('daily', 'weekly', 'pr', 'critical', 'custom')),
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    content_markdown TEXT, -- Full report in Markdown
    content_html TEXT, -- Rendered HTML
    scores JSONB NOT NULL DEFAULT '{}',
    -- Expected: {"security": 92, "quality": 87, "docs": 78, "deps": 95, "infra": "healthy"}
    findings_summary JSONB NOT NULL DEFAULT '{}',
    -- Expected: {"critical": 0, "high": 2, "medium": 5, "low": 10, "total": 17}
    recommendations TEXT[],
    trend_data JSONB DEFAULT '{}', -- Historical comparison
    delivered_to TEXT[] DEFAULT '{}', -- ["slack", "email", "github"]
    delivered_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- REPOSITORIES TABLE
-- Connected GitHub repositories
-- ============================================================================
CREATE TABLE sentinel_repos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    github_id BIGINT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    full_name TEXT NOT NULL UNIQUE, -- owner/repo format
    owner TEXT NOT NULL,
    url TEXT NOT NULL,
    clone_url TEXT NOT NULL,
    default_branch TEXT DEFAULT 'main',
    is_private BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
    last_scan_id UUID REFERENCES sentinel_scans(id),
    last_scan_at TIMESTAMPTZ,
    health_score INTEGER DEFAULT 100 CHECK (health_score >= 0 AND health_score <= 100),
    security_score INTEGER DEFAULT 100 CHECK (security_score >= 0 AND security_score <= 100),
    quality_score INTEGER DEFAULT 100 CHECK (quality_score >= 0 AND quality_score <= 100),
    
    -- Scan configuration for this repo
    scan_config JSONB DEFAULT '{
        "enabled_scans": ["security", "quality", "deps"],
        "exclude_patterns": [],
        "custom_rules": []
    }',
    
    -- GitHub App installation
    installation_id BIGINT,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- CONFIGURATION TABLE
-- System-wide settings
-- ============================================================================
CREATE TABLE sentinel_config (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key TEXT NOT NULL UNIQUE,
    value JSONB NOT NULL,
    description TEXT,
    updated_by UUID,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default configuration
INSERT INTO sentinel_config (key, value, description) VALUES
    ('schedules', '{
        "daily_quick": {"type": "quick", "cron": "0 6 * * *", "enabled": true},
        "weekly_full": {"type": "full", "cron": "0 9 * * 1", "enabled": true}
    }', 'Scheduled scan configuration'),
    ('notifications', '{
        "slack": {"enabled": true, "channels": {"critical": "#sentinel-alerts", "daily": "#sentinel-daily"}},
        "email": {"enabled": false, "recipients": []}
    }', 'Notification settings'),
    ('thresholds', '{
        "security_score_alert": 80,
        "quality_score_alert": 70,
        "critical_findings_alert": 1
    }', 'Alert thresholds'),
    ('rate_limits', '{
        "scans_per_hour": 10,
        "findings_per_scan": 1000
    }', 'Rate limiting settings');

-- ============================================================================
-- AUDIT LOGS TABLE
-- Complete audit trail of all agent actions
-- ============================================================================
CREATE TABLE sentinel_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    scan_id UUID REFERENCES sentinel_scans(id) ON DELETE SET NULL,
    agent_id TEXT,
    tool_use_id TEXT,
    event_type TEXT NOT NULL CHECK (event_type IN (
        'scan_started', 'scan_completed', 'scan_failed',
        'agent_invoked', 'agent_completed',
        'tool_call', 'tool_blocked', 'tool_error',
        'finding_created', 'finding_updated',
        'alert_sent', 'config_changed'
    )),
    tool_name TEXT,
    input_summary JSONB,
    output_summary JSONB,
    error_message TEXT,
    duration_ms INTEGER,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- INDEXES
-- ============================================================================

-- Scans indexes
CREATE INDEX idx_scans_status ON sentinel_scans(status);
CREATE INDEX idx_scans_type ON sentinel_scans(type);
CREATE INDEX idx_scans_created_at ON sentinel_scans(created_at DESC);
CREATE INDEX idx_scans_repositories ON sentinel_scans USING GIN(repositories);

-- Findings indexes
CREATE INDEX idx_findings_scan_id ON sentinel_findings(scan_id);
CREATE INDEX idx_findings_severity ON sentinel_findings(severity);
CREATE INDEX idx_findings_status ON sentinel_findings(status);
CREATE INDEX idx_findings_category ON sentinel_findings(category);
CREATE INDEX idx_findings_repository ON sentinel_findings(repository);
CREATE INDEX idx_findings_agent_id ON sentinel_findings(agent_id);
CREATE INDEX idx_findings_created_at ON sentinel_findings(created_at DESC);

-- Reports indexes
CREATE INDEX idx_reports_scan_id ON sentinel_reports(scan_id);
CREATE INDEX idx_reports_type ON sentinel_reports(type);
CREATE INDEX idx_reports_created_at ON sentinel_reports(created_at DESC);

-- Repos indexes
CREATE INDEX idx_repos_full_name ON sentinel_repos(full_name);
CREATE INDEX idx_repos_is_active ON sentinel_repos(is_active);
CREATE INDEX idx_repos_health_score ON sentinel_repos(health_score);

-- Audit logs indexes
CREATE INDEX idx_audit_scan_id ON sentinel_audit_logs(scan_id);
CREATE INDEX idx_audit_event_type ON sentinel_audit_logs(event_type);
CREATE INDEX idx_audit_created_at ON sentinel_audit_logs(created_at DESC);

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE sentinel_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE sentinel_findings ENABLE ROW LEVEL SECURITY;
ALTER TABLE sentinel_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE sentinel_repos ENABLE ROW LEVEL SECURITY;
ALTER TABLE sentinel_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE sentinel_audit_logs ENABLE ROW LEVEL SECURITY;

-- Service role has full access (for API backend)
CREATE POLICY "Service role has full access to scans"
    ON sentinel_scans FOR ALL
    USING (auth.role() = 'service_role');

CREATE POLICY "Service role has full access to findings"
    ON sentinel_findings FOR ALL
    USING (auth.role() = 'service_role');

CREATE POLICY "Service role has full access to reports"
    ON sentinel_reports FOR ALL
    USING (auth.role() = 'service_role');

CREATE POLICY "Service role has full access to repos"
    ON sentinel_repos FOR ALL
    USING (auth.role() = 'service_role');

CREATE POLICY "Service role has full access to config"
    ON sentinel_config FOR ALL
    USING (auth.role() = 'service_role');

CREATE POLICY "Service role has full access to audit logs"
    ON sentinel_audit_logs FOR ALL
    USING (auth.role() = 'service_role');

-- Authenticated users can read scans, findings, reports, repos
CREATE POLICY "Authenticated users can read scans"
    ON sentinel_scans FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can read findings"
    ON sentinel_findings FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can read reports"
    ON sentinel_reports FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can read repos"
    ON sentinel_repos FOR SELECT
    USING (auth.role() = 'authenticated');

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_scans_updated_at
    BEFORE UPDATE ON sentinel_scans
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_findings_updated_at
    BEFORE UPDATE ON sentinel_findings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_repos_updated_at
    BEFORE UPDATE ON sentinel_repos
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Function to update scan counts after finding insert/update
CREATE OR REPLACE FUNCTION update_scan_counts()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE sentinel_scans
    SET 
        findings_count = (SELECT COUNT(*) FROM sentinel_findings WHERE scan_id = NEW.scan_id),
        critical_count = (SELECT COUNT(*) FROM sentinel_findings WHERE scan_id = NEW.scan_id AND severity = 'critical'),
        high_count = (SELECT COUNT(*) FROM sentinel_findings WHERE scan_id = NEW.scan_id AND severity = 'high'),
        medium_count = (SELECT COUNT(*) FROM sentinel_findings WHERE scan_id = NEW.scan_id AND severity = 'medium'),
        low_count = (SELECT COUNT(*) FROM sentinel_findings WHERE scan_id = NEW.scan_id AND severity = 'low')
    WHERE id = NEW.scan_id;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_scan_counts_trigger
    AFTER INSERT OR UPDATE ON sentinel_findings
    FOR EACH ROW
    EXECUTE FUNCTION update_scan_counts();

-- Function to update repo health score after scan
CREATE OR REPLACE FUNCTION update_repo_health_after_scan()
RETURNS TRIGGER AS $$
DECLARE
    repo_name TEXT;
BEGIN
    IF NEW.status = 'completed' THEN
        FOREACH repo_name IN ARRAY NEW.repositories
        LOOP
            UPDATE sentinel_repos
            SET 
                last_scan_id = NEW.id,
                last_scan_at = NEW.completed_at,
                -- Calculate health score based on findings
                health_score = GREATEST(0, 100 - (NEW.critical_count * 30) - (NEW.high_count * 15) - (NEW.medium_count * 5))
            WHERE full_name = repo_name;
        END LOOP;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_repo_health_trigger
    AFTER UPDATE ON sentinel_scans
    FOR EACH ROW
    WHEN (OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'completed')
    EXECUTE FUNCTION update_repo_health_after_scan();

-- ============================================================================
-- VIEWS
-- ============================================================================

-- View for dashboard overview
CREATE OR REPLACE VIEW sentinel_dashboard_overview AS
SELECT
    (SELECT COUNT(*) FROM sentinel_repos WHERE is_active = true) as total_repos,
    (SELECT COUNT(*) FROM sentinel_scans WHERE created_at > NOW() - INTERVAL '24 hours') as scans_24h,
    (SELECT COUNT(*) FROM sentinel_findings WHERE status = 'open') as open_findings,
    (SELECT COUNT(*) FROM sentinel_findings WHERE status = 'open' AND severity = 'critical') as critical_open,
    (SELECT COUNT(*) FROM sentinel_findings WHERE status = 'open' AND severity = 'high') as high_open,
    (SELECT AVG(health_score) FROM sentinel_repos WHERE is_active = true)::INTEGER as avg_health_score,
    (SELECT json_agg(row_to_json(f)) FROM (
        SELECT id, severity, title, repository, created_at
        FROM sentinel_findings
        WHERE status = 'open'
        ORDER BY 
            CASE severity 
                WHEN 'critical' THEN 1 
                WHEN 'high' THEN 2 
                WHEN 'medium' THEN 3 
                ELSE 4 
            END,
            created_at DESC
        LIMIT 10
    ) f) as recent_findings;

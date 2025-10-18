# SignFlow - Database Design Document

## 📊 Database Overview

**Database Type:** PostgreSQL 15+  
**ORM:** SQLAlchemy 2.0  
**Migration Tool:** Alembic

---

## 🗃️ Tables

### 1. companies

**Purpose:** Store company/organization information for multi-tenant architecture

```sql
CREATE TABLE companies (
    id SERIAL PRIMARY KEY,
    company_name VARCHAR(255) NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    subscription_expires_at TIMESTAMP,
    max_users INTEGER DEFAULT 5,
    max_documents_per_month INTEGER DEFAULT 100,
    storage_limit_gb DECIMAL(10, 2) DEFAULT 5.0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_companies_active ON companies(is_active);
CREATE INDEX idx_companies_subscription ON companies(subscription_expires_at);
```

**Sample Data:**
```sql
INSERT INTO companies (company_name, contact_email, contact_phone, is_active) VALUES
('ABC Real Estate', 'admin@abc-re.com', '+972-50-1234567', true),
('XYZ Properties', 'contact@xyz.com', '+972-50-9876543', true);
```

---

### 2. users

**Purpose:** Store user accounts with role-based access control

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    company_id INTEGER REFERENCES companies(id) ON DELETE CASCADE,
    -- NULL company_id means super_admin
    
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    
    role VARCHAR(50) NOT NULL CHECK (role IN ('super_admin', 'company_admin', 'user')),
    language VARCHAR(2) DEFAULT 'he' CHECK (language IN ('he', 'en')),
    
    is_active BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    last_login TIMESTAMP,
    
    -- Preferences
    preferences JSONB DEFAULT '{}'::jsonb
);

-- Indexes
CREATE INDEX idx_users_company ON users(company_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active);

-- Constraint: super_admin has no company
ALTER TABLE users ADD CONSTRAINT chk_super_admin_no_company 
    CHECK (
        (role = 'super_admin' AND company_id IS NULL) OR 
        (role != 'super_admin' AND company_id IS NOT NULL)
    );
```

**Sample Data:**
```sql
-- Super Admin (no company)
INSERT INTO users (company_id, email, password_hash, full_name, role, language) VALUES
(NULL, 'admin@ocg.co.il', '$2b$12$...', 'Super Admin', 'super_admin', 'he');

-- Company Admin
INSERT INTO users (company_id, email, password_hash, full_name, role, language) VALUES
(1, 'manager@abc-re.com', '$2b$12$...', 'John Manager', 'company_admin', 'he');

-- Regular Users
INSERT INTO users (company_id, email, password_hash, full_name, role, language) VALUES
(1, 'agent1@abc-re.com', '$2b$12$...', 'Sarah Agent', 'user', 'he'),
(1, 'agent2@abc-re.com', '$2b$12$...', 'David Agent', 'user', 'he');
```

---

### 3. documents

**Purpose:** Store document metadata and file information

```sql
CREATE TABLE documents (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    created_by_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE SET NULL,
    
    -- Document identification
    document_name VARCHAR(500) NOT NULL,
    document_type VARCHAR(100), -- e.g., "Real Estate Contract", "NDA"
    
    -- Original file (uploaded by user)
    original_filename VARCHAR(500) NOT NULL,
    original_file_path VARCHAR(1000) NOT NULL,
    file_type VARCHAR(10) NOT NULL CHECK (file_type IN ('pdf', 'docx', 'doc', 'odt', 'rtf')),
    original_file_size_bytes BIGINT,
    
    -- Converted PDF (if original was not PDF)
    pdf_filename VARCHAR(500),
    pdf_file_path VARCHAR(1000),
    pdf_file_size_bytes BIGINT,
    
    -- Security & Integrity
    file_hash VARCHAR(64) NOT NULL, -- SHA-256 of PDF
    
    -- Conversion status (if needed)
    conversion_status VARCHAR(20) CHECK (conversion_status IN ('not_needed', 'pending', 'processing', 'completed', 'failed')),
    conversion_error TEXT,
    
    -- Document status
    status VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (
        status IN ('draft', 'sent', 'partially_signed', 'fully_signed', 'cancelled', 'expired')
    ),
    
    -- Signing configuration
    requires_all_signatures BOOLEAN DEFAULT TRUE,
    signing_deadline TIMESTAMP,
    
    -- Metadata
    description TEXT,
    tags TEXT[], -- Array of tags for categorization
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    sent_at TIMESTAMP,
    completed_at TIMESTAMP
);

-- Indexes
CREATE INDEX idx_documents_company ON documents(company_id);
CREATE INDEX idx_documents_user ON documents(created_by_user_id);
CREATE INDEX idx_documents_status ON documents(status);
CREATE INDEX idx_documents_created ON documents(created_at DESC);
CREATE INDEX idx_documents_hash ON documents(file_hash);
CREATE INDEX idx_documents_tags ON documents USING GIN (tags);
```

**Sample Data:**
```sql
INSERT INTO documents (
    company_id, created_by_user_id, document_name, original_filename,
    original_file_path, file_type, pdf_filename, pdf_file_path,
    file_hash, conversion_status, status
) VALUES (
    1, 2, 'Real Estate Contract - 123 Main St',
    'contract_template.docx',
    's3://signflow/company_1/docs/uuid-123.docx',
    'docx',
    'contract_template.pdf',
    's3://signflow/company_1/pdfs/uuid-123.pdf',
    'abc123def456...', -- SHA-256
    'completed',
    'sent'
);
```

---

### 4. signers

**Purpose:** Track individuals who need to sign a document

```sql
CREATE TABLE signers (
    id SERIAL PRIMARY KEY,
    document_id INTEGER NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    
    -- Signer information
    signer_name VARCHAR(255) NOT NULL,
    signer_email VARCHAR(255) NOT NULL,
    signer_phone VARCHAR(50),
    signer_id_number VARCHAR(50), -- Israeli ID, passport, etc.
    
    -- Signing order (for sequential signing)
    signing_order INTEGER DEFAULT 1,
    depends_on_signer_id INTEGER REFERENCES signers(id), -- Must wait for this signer
    
    -- Unique token for signing link
    unique_token UUID UNIQUE NOT NULL DEFAULT gen_random_uuid(),
    token_expires_at TIMESTAMP,
    
    -- Status
    status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (
        status IN ('pending', 'sent', 'opened', 'signed', 'declined', 'expired')
    ),
    
    -- Timestamps
    sent_at TIMESTAMP,
    opened_at TIMESTAMP,
    signed_at TIMESTAMP,
    declined_at TIMESTAMP,
    
    -- Signature data
    signature_image_path VARCHAR(1000), -- Path to PNG image of signature
    signature_method VARCHAR(50) DEFAULT 'drawn', -- drawn, typed, uploaded
    
    -- Security & Audit
    ip_address INET,
    user_agent TEXT,
    geolocation JSONB, -- {country, city, lat, lon, accuracy}
    device_info JSONB, -- {type, os, browser, version}
    
    -- Verification (optional)
    id_verification_status VARCHAR(50), -- pending, verified, failed
    id_document_path VARCHAR(1000), -- Scanned ID if required
    
    -- Decline reason
    decline_reason TEXT,
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_signers_document ON signers(document_id);
CREATE INDEX idx_signers_token ON signers(unique_token);
CREATE INDEX idx_signers_status ON signers(status);
CREATE INDEX idx_signers_email ON signers(signer_email);
CREATE INDEX idx_signers_expires ON signers(token_expires_at);
CREATE INDEX idx_signers_order ON signers(document_id, signing_order);
```

**Sample Data:**
```sql
INSERT INTO signers (
    document_id, signer_name, signer_email, signer_phone,
    signing_order, unique_token, token_expires_at, status
) VALUES (
    1, 'Jane Client', 'jane@client.com', '+972-50-1111111',
    1, 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    NOW() + INTERVAL '48 hours', 'sent'
);
```

---

### 5. audit_logs

**Purpose:** Immutable log of all system events for compliance and debugging

```sql
CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    
    -- Context
    company_id INTEGER REFERENCES companies(id) ON DELETE SET NULL,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    document_id INTEGER REFERENCES documents(id) ON DELETE SET NULL,
    signer_id INTEGER REFERENCES signers(id) ON DELETE SET NULL,
    
    -- Event details
    event_type VARCHAR(100) NOT NULL,
    event_category VARCHAR(50) NOT NULL CHECK (
        event_category IN ('auth', 'user', 'company', 'document', 'signer', 'system', 'security')
    ),
    
    -- Who did it (if authenticated)
    actor_type VARCHAR(50), -- 'user', 'system', 'signer'
    actor_email VARCHAR(255),
    
    -- What happened
    action_description TEXT,
    
    -- Security context
    ip_address INET,
    user_agent TEXT,
    request_id UUID, -- For tracing requests across services
    
    -- Additional data
    metadata JSONB, -- Flexible field for event-specific data
    
    -- Integrity (blockchain-like)
    previous_log_hash VARCHAR(64), -- Hash of previous log entry
    current_log_hash VARCHAR(64), -- Hash of this log entry
    
    -- Timestamp
    timestamp TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Indexes
CREATE INDEX idx_audit_company ON audit_logs(company_id);
CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_document ON audit_logs(document_id);
CREATE INDEX idx_audit_signer ON audit_logs(signer_id);
CREATE INDEX idx_audit_timestamp ON audit_logs(timestamp DESC);
CREATE INDEX idx_audit_event_type ON audit_logs(event_type);
CREATE INDEX idx_audit_category ON audit_logs(event_category);
CREATE INDEX idx_audit_actor ON audit_logs(actor_email);

-- Prevent updates and deletes (immutable log)
CREATE RULE audit_logs_no_update AS ON UPDATE TO audit_logs DO INSTEAD NOTHING;
CREATE RULE audit_logs_no_delete AS ON DELETE TO audit_logs DO INSTEAD NOTHING;
```

**Event Types:**
```
Authentication:
- user_login
- user_logout
- login_failed
- password_reset_requested
- password_reset_completed

User Management:
- user_created
- user_updated
- user_deleted
- user_activated
- user_deactivated

Company Management:
- company_created
- company_updated
- company_suspended
- company_reactivated

Document Management:
- document_created
- document_uploaded
- document_converted
- document_sent
- document_viewed
- document_downloaded
- document_cancelled
- document_deleted

Signing Process:
- signer_added
- signer_removed
- signing_link_sent
- signing_link_opened
- signature_started
- signature_completed
- signature_declined
- reminder_sent

Security:
- suspicious_activity
- multiple_failed_logins
- unusual_ip_access
- permission_denied

System:
- backup_created
- maintenance_started
- maintenance_completed
- error_occurred
```

**Sample Data:**
```sql
INSERT INTO audit_logs (
    company_id, user_id, event_type, event_category,
    actor_type, actor_email, action_description,
    ip_address, user_agent, metadata
) VALUES (
    1, 2, 'document_created', 'document',
    'user', 'agent1@abc-re.com', 'Created new document: Real Estate Contract',
    '192.168.1.100', 'Mozilla/5.0...',
    '{"document_id": 1, "document_name": "Real Estate Contract", "file_size": 245678}'::jsonb
);
```

---

## 🔗 Relationships

### Entity Relationship Diagram (Text)

```
companies (1) ──────< (N) users
    │                      │
    │                      │ created_by
    │                      │
    └──────< (N) documents <──────┘
                 │
                 │
                 └──────< (N) signers
                              │
                              │
                         audit_logs (references all)
```

### Foreign Key Constraints

```sql
-- Users belong to companies (except super_admin)
ALTER TABLE users
    ADD CONSTRAINT fk_users_company
    FOREIGN KEY (company_id) REFERENCES companies(id)
    ON DELETE CASCADE;

-- Documents belong to companies and are created by users
ALTER TABLE documents
    ADD CONSTRAINT fk_documents_company
    FOREIGN KEY (company_id) REFERENCES companies(id)
    ON DELETE CASCADE;

ALTER TABLE documents
    ADD CONSTRAINT fk_documents_user
    FOREIGN KEY (created_by_user_id) REFERENCES users(id)
    ON DELETE SET NULL; -- Keep document if user deleted

-- Signers belong to documents
ALTER TABLE signers
    ADD CONSTRAINT fk_signers_document
    FOREIGN KEY (document_id) REFERENCES documents(id)
    ON DELETE CASCADE;

-- Sequential signing dependency
ALTER TABLE signers
    ADD CONSTRAINT fk_signers_depends_on
    FOREIGN KEY (depends_on_signer_id) REFERENCES signers(id)
    ON DELETE SET NULL;

-- Audit logs reference everything (soft references)
ALTER TABLE audit_logs
    ADD CONSTRAINT fk_audit_company
    FOREIGN KEY (company_id) REFERENCES companies(id)
    ON DELETE SET NULL;

ALTER TABLE audit_logs
    ADD CONSTRAINT fk_audit_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL;

ALTER TABLE audit_logs
    ADD CONSTRAINT fk_audit_document
    FOREIGN KEY (document_id) REFERENCES documents(id)
    ON DELETE SET NULL;

ALTER TABLE audit_logs
    ADD CONSTRAINT fk_audit_signer
    FOREIGN KEY (signer_id) REFERENCES signers(id)
    ON DELETE SET NULL;
```

---

## 🎯 Views (Helper Queries)

### 1. active_users_by_company

```sql
CREATE VIEW active_users_by_company AS
SELECT 
    c.id AS company_id,
    c.company_name,
    COUNT(u.id) AS active_user_count,
    MAX(u.last_login) AS last_user_login
FROM companies c
LEFT JOIN users u ON c.id = u.company_id AND u.is_active = TRUE
WHERE c.is_active = TRUE
GROUP BY c.id, c.company_name;
```

### 2. document_signing_status

```sql
CREATE VIEW document_signing_status AS
SELECT 
    d.id AS document_id,
    d.document_name,
    d.status AS document_status,
    COUNT(s.id) AS total_signers,
    COUNT(CASE WHEN s.status = 'signed' THEN 1 END) AS signed_count,
    COUNT(CASE WHEN s.status = 'pending' THEN 1 END) AS pending_count,
    COUNT(CASE WHEN s.status = 'declined' THEN 1 END) AS declined_count,
    MIN(s.sent_at) AS first_sent_at,
    MAX(s.signed_at) AS last_signed_at
FROM documents d
LEFT JOIN signers s ON d.id = s.document_id
GROUP BY d.id, d.document_name, d.status;
```

### 3. company_usage_stats

```sql
CREATE VIEW company_usage_stats AS
SELECT 
    c.id AS company_id,
    c.company_name,
    c.max_documents_per_month,
    COUNT(DISTINCT u.id) AS user_count,
    COUNT(DISTINCT d.id) AS document_count,
    COUNT(DISTINCT CASE 
        WHEN d.created_at >= date_trunc('month', CURRENT_DATE) 
        THEN d.id 
    END) AS documents_this_month,
    SUM(d.pdf_file_size_bytes) / (1024.0 * 1024.0 * 1024.0) AS storage_used_gb,
    c.storage_limit_gb
FROM companies c
LEFT JOIN users u ON c.id = u.company_id
LEFT JOIN documents d ON c.id = d.company_id
WHERE c.is_active = TRUE
GROUP BY c.id, c.company_name, c.max_documents_per_month, c.storage_limit_gb;
```

---

## 🔒 Row Level Security (RLS) - Future Enhancement

PostgreSQL RLS for additional security:

```sql
-- Enable RLS on tables
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE signers ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see documents from their company
CREATE POLICY documents_company_isolation ON documents
    FOR SELECT
    USING (company_id = current_setting('app.current_company_id')::int);

-- Policy: Super admins see everything
CREATE POLICY documents_super_admin ON documents
    FOR ALL
    USING (current_setting('app.current_user_role') = 'super_admin');
```

---

## 🔄 Triggers

### 1. Auto-update `updated_at` timestamp

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER update_companies_updated_at
    BEFORE UPDATE ON companies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_documents_updated_at
    BEFORE UPDATE ON documents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_signers_updated_at
    BEFORE UPDATE ON signers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### 2. Auto-create audit log entries

```sql
CREATE OR REPLACE FUNCTION log_document_changes()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO audit_logs (
            company_id, user_id, document_id, 
            event_type, event_category, action_description
        ) VALUES (
            NEW.company_id, NEW.created_by_user_id, NEW.id,
            'document_created', 'document',
            'Document created: ' || NEW.document_name
        );
    ELSIF TG_OP = 'UPDATE' THEN
        IF OLD.status != NEW.status THEN
            INSERT INTO audit_logs (
                company_id, user_id, document_id,
                event_type, event_category, action_description
            ) VALUES (
                NEW.company_id, NEW.created_by_user_id, NEW.id,
                'document_status_changed', 'document',
                'Status changed from ' || OLD.status || ' to ' || NEW.status
            );
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER log_document_events
    AFTER INSERT OR UPDATE ON documents
    FOR EACH ROW EXECUTE FUNCTION log_document_changes();
```

### 3. Calculate audit log hash (integrity)

```sql
CREATE OR REPLACE FUNCTION calculate_audit_log_hash()
RETURNS TRIGGER AS $$
DECLARE
    prev_hash VARCHAR(64);
    content TEXT;
BEGIN
    -- Get previous log hash
    SELECT current_log_hash INTO prev_hash
    FROM audit_logs
    ORDER BY id DESC
    LIMIT 1;
    
    -- Concatenate fields
    content := COALESCE(NEW.event_type, '') || 
               COALESCE(NEW.actor_email, '') || 
               COALESCE(NEW.timestamp::text, '') ||
               COALESCE(prev_hash, '');
    
    -- Calculate SHA-256 (requires pgcrypto extension)
    NEW.previous_log_hash := prev_hash;
    NEW.current_log_hash := encode(digest(content, 'sha256'), 'hex');
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER calculate_audit_hash
    BEFORE INSERT ON audit_logs
    FOR EACH ROW EXECUTE FUNCTION calculate_audit_log_hash();
```

---

## 📊 Sample Queries

### Get all pending documents for a user

```sql
SELECT 
    d.id,
    d.document_name,
    d.created_at,
    COUNT(s.id) AS total_signers,
    COUNT(CASE WHEN s.status = 'signed' THEN 1 END) AS signed_count
FROM documents d
LEFT JOIN signers s ON d.id = s.document_id
WHERE d.company_id = :company_id
  AND d.created_by_user_id = :user_id
  AND d.status IN ('sent', 'partially_signed')
GROUP BY d.id, d.document_name, d.created_at
ORDER BY d.created_at DESC;
```

### Get document audit trail

```sql
SELECT 
    al.timestamp,
    al.event_type,
    al.actor_email,
    al.action_description,
    al.ip_address,
    al.metadata
FROM audit_logs al
WHERE al.document_id = :document_id
ORDER BY al.timestamp ASC;
```

### Company dashboard statistics

```sql
SELECT 
    COUNT(DISTINCT d.id) AS total_documents,
    COUNT(DISTINCT CASE WHEN d.status = 'fully_signed' THEN d.id END) AS signed_documents,
    COUNT(DISTINCT CASE WHEN d.status IN ('sent', 'partially_signed') THEN d.id END) AS pending_documents,
    COUNT(DISTINCT u.id) AS active_users,
    SUM(d.pdf_file_size_bytes) / (1024.0 * 1024.0 * 1024.0) AS storage_used_gb
FROM companies c
LEFT JOIN users u ON c.id = u.company_id AND u.is_active = TRUE
LEFT JOIN documents d ON c.id = d.company_id
WHERE c.id = :company_id
  AND c.is_active = TRUE
GROUP BY c.id;
```

### Find expired signing links

```sql
SELECT 
    s.id,
    s.document_id,
    s.signer_email,
    s.token_expires_at,
    d.document_name
FROM signers s
JOIN documents d ON s.document_id = d.id
WHERE s.status = 'sent'
  AND s.token_expires_at < NOW()
  AND d.company_id = :company_id;

-- Update them to expired
UPDATE signers
SET status = 'expired', updated_at = NOW()
WHERE status = 'sent'
  AND token_expires_at < NOW();
```

---

## 🗜️ Database Optimization

### Partitioning (for large datasets)

```sql
-- Partition audit_logs by month (when > 10M rows)
CREATE TABLE audit_logs_2024_10 PARTITION OF audit_logs
    FOR VALUES FROM ('2024-10-01') TO ('2024-11-01');

CREATE TABLE audit_logs_2024_11 PARTITION OF audit_logs
    FOR VALUES FROM ('2024-11-01') TO ('2024-12-01');
```

### Regular Maintenance

```sql
-- Vacuum and analyze (run weekly)
VACUUM ANALYZE companies;
VACUUM ANALYZE users;
VACUUM ANALYZE documents;
VACUUM ANALYZE signers;
VACUUM ANALYZE audit_logs;

-- Reindex (run monthly)
REINDEX TABLE documents;
REINDEX TABLE signers;
REINDEX TABLE audit_logs;
```

---

## 🔐 Backup Strategy

### Daily Backups

```bash
# Full database backup
pg_dump -U signflow -d signflow -F c -f backup_$(date +%Y%m%d).dump

# Backup with compression
pg_dump -U signflow -d signflow | gzip > backup_$(date +%Y%m%d).sql.gz
```

### Point-in-Time Recovery (PITR)

```sql
-- Enable WAL archiving in postgresql.conf
wal_level = replica
archive_mode = on
archive_command = 'cp %p /backups/wal/%f'
```

---

## 📈 Migration Strategy

### Initial Setup

```bash
# Create database
createdb signflow

# Run migrations
alembic upgrade head

# Seed initial data
python scripts/seed_data.py
```

### Schema Updates

```bash
# Create new migration
alembic revision --autogenerate -m "Add column X to table Y"

# Review migration file
# Edit if needed

# Apply migration
alembic upgrade head

# Rollback if needed
alembic downgrade -1
```

---

**Document Version:** 1.0  
**Last Updated:** 2024-10-17  
**Database Schema Version:** 1.0

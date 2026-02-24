# MedHealthDirectory RCM Platform - Enterprise Architecture Plan

## EXECUTIVE ARCHITECTURE SUMMARY

MedHealthDirectory is architected as a **modular, cloud-native, enterprise-grade medical billing platform** designed for national South African deployment. The system enforces POPIA compliance at the architectural layer, not as an afterthought. It uses a **Domain-Driven Design (DDD) approach with Clean Architecture principles**, separating business logic, application services, infrastructure, and presentation layers. 

The platform is designed for **microservice readiness** from inception, allowing future decomposition into independent services while maintaining monolithic deployment efficiency for MVP. All sensitive PHI (Protected Health Information) is encrypted at rest and in transit, with immutable audit trails for regulatory compliance. The system targets **99.9% uptime**, sub-300ms API response times, and horizontal scaling to support 10,000+ providers and 1M+ annual claims.

---

## 1. TECHNICAL ARCHITECTURE

### 1.1 High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         PRESENTATION LAYER                          │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐   │
│  │  Admin Dashboard │  │   Provider Portal │  │  Finance Reports │   │
│  │  (React/Next.js) │  │ (React/Next.js)   │  │  (React/Next.js) │   │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘   │
└──────────────────────────────┬───────────────────────────────────────┘
                               │
         ┌─────────────────────┴──────────────────────┐
         │   API GATEWAY & REVERSE PROXY (NGINX)      │
         │   ├─ TLS 1.3 Termination                   │
         │   ├─ Rate Limiting & DDoS Protection       │
         │   ├─ Request/Response Validation           │
         │   └─ CORS & Security Headers               │
         └──────────────────────┬──────────────────────┘
                                │
┌───────────────────────────────┴────────────────────────────────────┐
│                   APPLICATION LAYER (FastAPI/NestJS)              │
├──────────────┬──────────────┬───────────────┬────────────┬─────────┤
│   Auth       │  Patient &   │  Claims       │ Payment &  │ Audit & │
│   Service    │  Provider    │  Management   │Reconcile   │ Logging │
│              │  Service     │  Service      │ Service    │ Service │
├──────────────┼──────────────┼───────────────┼────────────┼─────────┤
│   Rules      │  ICD-10      │  Integration  │ Reporting  │ Webhook │
│   Engine     │  Validator   │  Manager      │ Service    │ Manager │
└──────────────┴──────────────┴───────────────┴────────────┴─────────┘
                                │
         ┌──────────────────────┼──────────────────────┐
         │                      │                      │
┌────────▼─────────┐   ┌────────▼──────┐   ┌──────────▼────────┐
│  DATA ACCESS     │   │  CACHE LAYER  │   │ MESSAGE QUEUE     │
│  LAYER (ORM)     │   │  (Redis)       │   │ (RabbitMQ/Kafka)  │
│  ├─ Repository   │   │  ├─ Sessions  │   │ ├─ Async Tasks    │
│  │  Pattern      │   │  ├─ Claims    │   │ ├─ Webhooks       │
│  ├─ Unit of Work │   │  │  Cache     │   │ └─ Notifications  │
│  └─ Query        │   │  └─ Rate      │   └───────────────────┘
│     Optimisation │   │    Limits     │
└────────┬─────────┘   └───────┬───────┘
         │                     │
         └─────────┬───────────┘
                   │
         ┌─────────▼──────────┐
         │   PERSISTENCE      │
         │   LAYER            │
         ├─ PostgreSQL DB     │
         │  (Primary)         │
         ├─ Read Replicas     │
         ├─ Backup (nightly)  │
         └─ WAL Archiving     │
```

### 1.2 Architectural Principles

**Clean Architecture Layers:**

1. **Entity/Domain Layer**: Core business rules, value objects, domain exceptions, invariant enforcement
2. **Application Layer**: Use cases, orchestration of domain entities, application-level workflows
3. **Interface/Controller Layer**: HTTP handlers, request/response mapping, input validation
4. **Infrastructure Layer**: Database, cache, external services, configuration

**Key Principles:**

- **Dependency Inversion**: High-level modules depend on abstractions, not low-level modules
- **Separation of Concerns**: Each service owns its business logic; cross-cutting concerns (logging, auth) via middleware
- **Immutability for Audit**: Claim records, once submitted, are immutable; changes create new records with versioning
- **Fail Securely**: Any security operation failure defaults to deny, never allow
- **Defense in Depth**: Multiple layers of validation (API schema, business logic, database constraints)

### 1.3 Technology Stack Justification

**Backend: Python FastAPI**
- **Rationale**: FastAPI provides type safety via Pydantic (automatic OpenAPI generation), async/await for high concurrency, excellent security practices (CORS, CSRF, SQL injection prevention), and native dependency injection aligned with Clean Architecture
- **Alternatives Rejected**: Django (slower for API workloads), Flask (insufficient built-in security), Node.js (healthcare teams often prefer Python for medical calculations)

**Database: PostgreSQL**
- **Rationale**: ACID compliance essential for financial transactions, Row-Level Security (RLS) for RBAC enforcement, JSON columns for flexible integration schemas, native encryption support (pgcrypto), superior audit trail capabilities
- **Alternatives Rejected**: MySQL (weaker security model), NoSQL (unsuitable for transactional integrity)

**Frontend: React + Next.js**
- **Rationale**: Server-side rendering (SSR) for secure token handling, API routes for backend integration, built-in image optimization, automatic code splitting, excellent for role-based UI rendering
- **Alternatives Rejected**: Vue, Angular (less ecosystem support for healthcare integrations)

**Caching: Redis**
- **Rationale**: Sub-millisecond response times for session management, claims cache (pre-computed checks), rate limiting state, authentication token blacklists
- **Infrastructure**: Managed Redis with encryption at rest, automatic failover, 99.9% SLA

**Message Queue: RabbitMQ**
- **Rationale**: Reliable async task distribution (claim batching, webhook retries), AMQP protocol with message persistence, priority queues for urgent claims
- **Use Cases**: Asynchronous claim processing, notification delivery, integration webhook callbacks

**Infrastructure: Docker + Kubernetes (Future) / ECS (Current)**
- **Rationale**: Container immutability ensures consistency across environments, enables rapid scaling, simplifies deployment automation
- **Current**: Single-region ECS/Fargate in AWS Cape Town; future migration to Kubernetes for multi-region

---

## 2. DATABASE SCHEMA

### 2.1 Core Entity Definitions

**USERS Table**
```
id (UUID, PK)
email (VARCHAR, UNIQUE, NOT NULL)
hashed_password (VARCHAR, NOT NULL) [Argon2, salted]
full_name (VARCHAR)
mfa_enabled (BOOLEAN, DEFAULT false)
mfa_secret (VARCHAR, encrypted with AES-256)
failed_login_attempts (INT, DEFAULT 0)
account_locked_until (TIMESTAMP, nullable)
last_login_at (TIMESTAMP)
is_active (BOOLEAN, DEFAULT true)
created_at (TIMESTAMP, NOT NULL)
updated_at (TIMESTAMP)
created_by (UUID, FK to users)
Indexes: email, is_active, created_at
Constraints: CHECK failed_login_attempts >= 0
```

**ROLES Table**
```
id (UUID, PK)
name (VARCHAR, UNIQUE) [Super Admin, Billing Admin, Provider, Finance, Auditor]
description (TEXT)
permissions (JSONB) [structured as permission matrix]
created_at (TIMESTAMP)
Indexes: name
```

**USER_ROLES Junction**
```
id (UUID, PK)
user_id (UUID, FK to users, NOT NULL)
role_id (UUID, FK to roles, NOT NULL)
assigned_at (TIMESTAMP)
assigned_by (UUID, FK to users)
Constraints: UNIQUE(user_id, role_id)
Indexes: user_id, role_id
```

**PROVIDERS Table**
```
id (UUID, PK)
organization_name (VARCHAR, NOT NULL)
hpcsa_number (VARCHAR, UNIQUE, NOT NULL) [Healthcare Professional Council validation]
practice_number (VARCHAR)
registration_status (ENUM: verified, pending, suspended)
speciality (VARCHAR)
address (JSONB) [structured: street, city, province, postal_code, lat, long]
contact_phone (VARCHAR, encrypted)
contact_email (VARCHAR, encrypted)
banking_details (JSONB, encrypted) [account_holder, bank_code, account_number, branch]
tax_reference_number (VARCHAR, encrypted)
is_active (BOOLEAN)
created_at (TIMESTAMP)
updated_at (TIMESTAMP)
Indexes: hpcsa_number, practice_number, is_active
RLS Policy: Providers can only view/edit their own data
```

**PATIENTS Table**
```
id (UUID, PK)
mrn (VARCHAR, UNIQUE) [Medical Record Number]
first_name (VARCHAR, encrypted) [all PII encrypted]
last_name (VARCHAR, encrypted)
date_of_birth (DATE, encrypted)
gender (ENUM: M, F, X)
id_number (VARCHAR, encrypted) [South African ID]
address (JSONB, encrypted)
contact_phone (VARCHAR, encrypted)
emergency_contact (JSONB, encrypted)
is_active (BOOLEAN)
created_at (TIMESTAMP)
Indexes: id_number, mrn, is_active
Encryption: AES-256 for all PHI columns
RLS Policy: Patients visible only to associated providers
```

**MEDICAL_SCHEME_MEMBERSHIPS Table**
```
id (UUID, PK)
patient_id (UUID, FK, NOT NULL)
scheme_name (VARCHAR, NOT NULL) [Discovery, Momentum, etc.]
membership_number (VARCHAR, NOT NULL, encrypted)
member_plan (VARCHAR)
effective_from (DATE)
effective_to (DATE, nullable)
principal_member_id (UUID, FK to patients, nullable) [for dependents]
relationship_to_principal (ENUM)
verification_status (ENUM: verified, pending, lapsed)
last_verified_at (TIMESTAMP)
created_at (TIMESTAMP)
Indexes: patient_id, scheme_name, verification_status
RLS Policy: Scheme staff view only their members
```

**CLAIMS Table**
```
id (UUID, PK)
claim_number (VARCHAR, UNIQUE)
patient_id (UUID, FK, NOT NULL)
provider_id (UUID, FK, NOT NULL)
scheme_id (UUID, FK, NOT NULL)
claim_date (DATE, NOT NULL)
service_from_date (DATE, NOT NULL)
service_to_date (DATE, NOT NULL)
status (ENUM: draft, submitted, received, under_review, approved, paid, rejected, resubmitted)
total_amount (NUMERIC(12,2), NOT NULL)
approved_amount (NUMERIC(12,2), nullable)
paid_amount (NUMERIC(12,2), nullable)
submission_timestamp (TIMESTAMP, nullable)
submission_batch_id (UUID, FK, nullable)
rejection_reason (TEXT, nullable)
rejection_code (VARCHAR, nullable)
validation_errors (JSONB) [array of validation failures]
is_immutable (BOOLEAN, DEFAULT false) [post-submission]
version (INT, DEFAULT 1) [increment on modifications]
metadata (JSONB) [integration-specific data]
created_at (TIMESTAMP)
updated_at (TIMESTAMP)
created_by (UUID, FK to users)
Indexes: claim_number, status, patient_id, provider_id, created_at
Constraints: approved_amount <= total_amount, paid_amount <= approved_amount
RLS Policy: Providers see only their claims; Scheme admins see their scheme claims
```

**CLAIM_LINE_ITEMS Table**
```
id (UUID, PK)
claim_id (UUID, FK, NOT NULL)
sequence_number (INT)
icd_code (VARCHAR, NOT NULL) [ICD-10-CM format validation]
icd_code_validated (BOOLEAN)
cpt_code (VARCHAR) [Current Procedural Terminology]
quantity (INT, DEFAULT 1)
unit_price (NUMERIC(10,2))
line_amount (NUMERIC(12,2))
medical_aid_denial_code (VARCHAR, nullable)
denial_reason (TEXT, nullable)
created_at (TIMESTAMP)
Indexes: claim_id, icd_code, created_at
Constraints: CHECK quantity > 0, CHECK unit_price >= 0
```

**ICD10_CODES Table** (Reference/Validation)
```
id (UUID, PK)
code (VARCHAR(10), UNIQUE)
description (TEXT)
category (VARCHAR)
is_valid_as_principal (BOOLEAN)
is_valid_as_secondary (BOOLEAN)
effective_from (DATE)
effective_to (DATE, nullable)
created_at (TIMESTAMP)
Indexes: code
```

**PAYMENTS & REMITTANCES Table**
```
id (UUID, PK)
remittance_reference (VARCHAR, UNIQUE)
scheme_id (UUID, FK)
payment_date (DATE)
received_date (DATE)
total_remitted_amount (NUMERIC(12,2))
status (ENUM: received, matched, reconciled, disputed)
source_file (VARCHAR) [clearing house file name]
processing_errors (JSONB)
created_at (TIMESTAMP)
```

**PAYMENT_LINE_ITEMS Table**
```
id (UUID, PK)
payment_id (UUID, FK)
claim_id (UUID, FK)
original_claim_amount (NUMERIC(12,2))
paid_amount (NUMERIC(12,2))
underpayment_amount (NUMERIC(12,2), nullable)
payment_date (DATE)
```

**AUDIT_LOGS Table** (Immutable)
```
id (UUID, PK)
user_id (UUID, FK)
action (VARCHAR) [CREATE, UPDATE, DELETE, VIEW, EXPORT]
entity_type (VARCHAR) [CLAIM, PATIENT, PAYMENT, etc.]
entity_id (UUID)
before_state (JSONB) [snapshot of data before change]
after_state (JSONB) [snapshot of data after change]
ip_address (INET, encrypted)
device_fingerprint (VARCHAR, hashed)
user_agent (TEXT)
request_id (UUID)
timestamp (TIMESTAMP, NOT NULL)
duration_ms (INT)
status (ENUM: success, failure)
error_message (TEXT, nullable)
created_at (TIMESTAMP) [identical to timestamp]
Indexes: user_id, entity_type, entity_id, timestamp
Constraints: Audit logs CANNOT be modified (trigger prevents UPDATE/DELETE)
Strategy: Append-only; archive to cold storage monthly
```

**INTEGRATION_LOGS Table**
```
id (UUID, PK)
integration_type (VARCHAR) [clearing_house, accounting, etc.]
operation (VARCHAR) [claim_submission, remittance_receipt]
status (ENUM: pending, success, failure, retry)
request_payload (JSONB)
response_payload (JSONB)
error_message (TEXT, nullable)
retry_count (INT, DEFAULT 0)
next_retry_at (TIMESTAMP, nullable)
external_reference_id (VARCHAR, nullable)
created_at (TIMESTAMP)
completed_at (TIMESTAMP, nullable)
Indexes: integration_type, status, created_at
```

**WEBHOOK_EVENTS Table**
```
id (UUID, PK)
event_type (VARCHAR)
entity_type (VARCHAR)
entity_id (UUID)
payload (JSONB)
integration_id (UUID, FK)
retry_count (INT, DEFAULT 0)
max_retries (INT, DEFAULT 3)
next_retry_at (TIMESTAMP, nullable)
status (ENUM: pending, delivered, failed)
last_error (TEXT)
created_at (TIMESTAMP)
delivered_at (TIMESTAMP, nullable)
Indexes: event_type, status, created_at
```

### 2.2 Indexing Strategy

**Primary Indexes**:
- All primary keys (clustered indexes)
- Foreign keys for join optimization
- Status columns (common filters): claims.status, payments.status

**Query Optimization**:
- Composite index: (patient_id, created_at DESC) on claims for recent claims retrieval
- Composite index: (provider_id, status, created_at DESC) for provider dashboards
- Partial indexes: WHERE is_active = true on users, patients, providers

**Audit Log Optimization**:
- (user_id, timestamp DESC) for user activity queries
- (entity_type, entity_id) for entity history reconstruction
- Partitioned by month (RANGE partitioning) for archive efficiency

### 2.3 Encryption Strategy

**At-Rest Encryption**:
- Transparent Data Encryption (TDE): PostgreSQL `pgcrypto` for all PHI columns
- Key Management: AWS KMS with annual key rotation
- Column-level encryption for: patient names, IDs, phone numbers, banking details, MFA secrets
- Application-level encryption for sensitive JSONB fields (encrypted before storage, decrypted on retrieval)

**In-Transit Encryption**:
- TLS 1.3 mandatory for all traffic
- Certificate pinning in mobile apps (future)
- API clients must validate certificates

**Key Rotation**:
- New key generated annually
- Re-encryption of data during rotation window
- Zero-downtime rotation using dual-key approach

---

## 3. SECURITY MODEL

### 3.1 Authentication & Authorization

**Authentication Flow**:

1. **Initial Login**: Email + password → Argon2 hash verification (parameter cost 16, 4GB memory)
2. **MFA Challenge** (if enabled): TOTP generation via authenticator app or hardware token
3. **JWT Issuance**: Short-lived access token (15 minutes) + long-lived refresh token (7 days)
4. **Token Management**:
   - Tokens stored in HTTP-only cookies (not localStorage to prevent XSS)
   - Refresh token endpoint enforces rate limiting (5 attempts/minute)
   - Expired/revoked tokens added to blacklist (Redis) with TTL matching token expiry
   - Token rotation: New refresh token issued on each refresh, old token blacklisted

**Authorization (RBAC)**:

Permission Matrix:
```
Super Admin: All operations, user management, compliance
Billing Admin: Claims management, payment reconciliation, provider management
Provider: View own claims, submit new claims, view payments, limited reporting
Finance: Payment reconciliation, reporting, no claims editing
Auditor: Read-only across all modules, audit log access, export capabilities
```

Resource-Level Authorization:
- Row-Level Security (RLS) in PostgreSQL enforces authorization at database layer
- Example: Provider role RLS policy ensures `claims.provider_id = current_user_id()`
- Audit trail automatically captures authorization denials

### 3.2 OWASP Top 10 Mitigation

| Vulnerability | Mitigation Strategy |
|---|---|
| Injection | Parameterized queries (SQLAlchemy ORM), input validation schemas (Pydantic), prepared statements, command injection prevention |
| Broken Auth | MFA enforcement, secure password hashing (Argon2), session timeout, account lockout after 5 failed attempts |
| Sensitive Data Exposure | TLS 1.3, AES-256 at rest, encrypted columns, secure headers (HSTS, CSP, X-Frame-Options) |
| XML External Entities | No XML parsing; JSON-only API (rejects XML) |
| Broken Access Control | RLS in database, RBAC at application layer, permission matrix enforcement, audit logging |
| Security Misconfiguration | Infrastructure-as-Code (Terraform), hardened Docker images, no default credentials, secrets in AWS Secrets Manager |
| XSS | Content Security Policy headers, input sanitization, output encoding, React's built-in escaping |
| Insecure Deserialization | Strict schema validation (Pydantic), no pickle usage, whitelist allowed types |
| Using Components with Vulnerabilities | Automated dependency scanning (Dependabot), security patches within 48 hours |
| Insufficient Logging | Immutable audit logs for all sensitive operations, centralized logging (ELK stack), alerting on anomalies |

### 3.3 API Security Controls

**Rate Limiting**:
- Global: 1000 requests/minute per IP
- Per-user: 500 requests/minute (authenticated)
- Login endpoint: 5 attempts/minute per IP (trigger temporary block at 10)
- Claims submission: 100 claims/minute per provider

**Request Validation**:
- OpenAPI schema enforcement (Pydantic models)
- Input length limits (prevent buffer overflows)
- File upload restrictions (type, size, virus scanning)
- Geographic IP validation (flag logins from unexpected regions)

**API Versioning**:
- URL-based versioning: `/api/v1/`, `/api/v2/`
- Backward compatibility for 12 months after new version release
- Deprecation notices in response headers

---

## 4. MODULE BREAKDOWN

### 4.1 Authentication & Role Management Service

**Core Responsibilities**:
- User registration (admin-only)
- Secure login with MFA
- Permission enforcement
- Session management
- Login audit logging

**Key Endpoints**:
- POST `/api/v1/auth/login` → Credentials validation, MFA challenge
- POST `/api/v1/auth/mfa-verify` → TOTP verification, JWT issuance
- POST `/api/v1/auth/refresh` → Token refresh with blacklist check
- POST `/api/v1/auth/logout` → Token revocation, blacklist addition
- POST `/api/v1/auth/change-password` → Password update with old password verification
- GET `/api/v1/auth/profile` → Current user details and permissions

**Security Measures**:
- Password policy enforcement (12+ chars, mixed case, numbers, symbols)
- Account lockout: 5 failed attempts → 30 min lockout
- Session timeout: 30 minutes of inactivity
- MFA mandatory for admin roles
- Login audit trails with IP, device fingerprint, geolocation

**Challenges & Mitigation**:
- *Challenge*: Token hijacking via XSS → *Mitigation*: HTTP-only cookies, CSRF tokens, CSP headers
- *Challenge*: Brute force attacks → *Mitigation*: Rate limiting, exponential backoff, account lockout
- *Challenge*: MFA bypass → *Mitigation*: Hardware token support, backup codes, admin verification for recovery

### 4.2 Patient & Provider Management Service

**Patient Module**:

Entities:
- Demographic information (encrypted)
- Medical scheme membership with verification
- Dependent relationships
- Visit history (for context)

Workflows:
- Patient registration (provider-initiated or self-service for scheme members)
- Scheme membership verification (real-time validation against scheme systems)
- Dependent linking (primary member must verify)
- Data update workflow (patient initiates, provider approves)

**Provider Module**:

Entities:
- HPCSA registration validation
- Practice details (address, contact)
- Banking information (encrypted for payment processing)
- Speciality/department

Workflows:
- Onboarding: Document verification, HPCSA validation, banking details submission
- Status transitions: pending → verified → active / suspended
- Re-verification: Annual check of HPCSA status

**API Endpoints**:
- POST `/api/v1/patients` → Register new patient (encrypted)
- GET `/api/v1/patients/{id}` → Retrieve patient details (RLS applied)
- PATCH `/api/v1/patients/{id}` → Update demographics
- POST `/api/v1/patients/{id}/scheme-memberships` → Add scheme affiliation
- GET `/api/v1/patients/{id}/scheme-memberships/verify` → Real-time scheme validation
- POST `/api/v1/providers/onboard` → Initiate provider onboarding
- GET `/api/v1/providers/{id}` → Provider details
- PATCH `/api/v1/providers/{id}/bank-details` → Update banking info

**Data Privacy Controls**:
- Encryption keys rotated annually
- Audit log before/after for all PII changes
- Right to be forgotten workflows (data anonymization)
- Export functionality for patient data portability

**Challenges & Mitigation**:
- *Challenge*: PHI exposure via logs → *Mitigation*: Automatic log redaction, minimal logging of PII
- *Challenge*: Scheme membership verification failures → *Mitigation*: Fallback to manual verification, cache scheme responses
- *Challenge*: Dependent linking errors → *Mitigation*: Multi-step verification with OTP confirmation

### 4.3 Claims Management Engine

**Claim Lifecycle**:

1. **Draft**: Provider creates claim, line items optional, validations not enforced
2. **Validation**: ICD-10 codes validated, medical logic checks, amount validations
3. **Submission**: Bundled into batch, forwarded to clearing house
4. **Received**: Clearing house acknowledges receipt
5. **Under Review**: Scheme adjudication in progress
6. **Approved/Rejected**: Final decision from scheme
7. **Paid**: Payment received and reconciled
8. **Resubmitted**: Provider resubmits rejected claim with corrections

**ICD-10 Validation Engine**:

- Real-time code validation against reference table (loaded into memory cache)
- Rule engine checks:
  - Valid principal diagnoses (first position)
  - Valid secondary diagnoses
  - Sex-specific code validation (M/F codes rejected for opposite sex)
  - Age-specific validation (pediatric codes for adults rejected)
  - Bilateral code validation
  - Combination rules (incompatible code pairs flagged)
- V2 Vision: ML-based optimization suggesting cost-effective alternatives

**Claims Batching**:

- Provider can batch 1-1000 claims per submission
- Batch processing: Generate EDI file format for clearing house
- Retry logic: Failed batch submits retry every 5 minutes × 3 attempts, then alert
- Duplicate prevention: Hash check on claim + patient + date + amount

**API Endpoints**:
- POST `/api/v1/claims` → Create draft claim
- GET `/api/v1/claims/{id}` → Retrieve claim details
- PATCH `/api/v1/claims/{id}` → Update draft claim
- POST `/api/v1/claims/{id}/validate` → Pre-submission validation
- POST `/api/v1/claims/{id}/submit` → Submit claim to clearing house (immutable after)
- POST `/api/v1/claims/batch-submit` → Batch submission
- GET `/api/v1/claims?status=rejected` → Filter claims by status
- POST `/api/v1/claims/{id}/resubmit` → Resubmit rejected claim

**Immutability & Versioning**:
- Once submitted, claims cannot be deleted (soft delete flag prevents visibility, not storage)
- Modifications create new version with change log
- Original submission preserved for audit
- Resubmission creates new claim linked to original via `resubmission_parent_id`

**Challenges & Mitigation**:
- *Challenge*: ICD-10 code misuse leading to rejections → *Mitigation*: Client-side autocomplete suggestions, validation warnings, provider training material
- *Challenge*: Batch processing delays → *Mitigation*: Async task queue (RabbitMQ), progress tracking, webhook notifications
- *Challenge*: Duplicate claim submissions → *Mitigation*: Idempotency keys, duplicate detection, user confirmation for same claim within 24h

### 4.4 Payment & Reconciliation Module

**Remittance Capture**:

- File upload (EDI, CSV formats from clearing houses)
- Automated parsing and validation
- Match incoming payment to submitted claims (deterministic matching algorithm)
- Partial payment handling (claim amount $500, remittance $300 → underpayment recorded)

**Reconciliation Dashboard**:

- Outstanding claims: Submitted > 30 days without payment
- Underpayment tracking: Claims paid below approved amount
- Variance analysis: Expected vs. actual revenue by provider/scheme
- Aging report: Claims by age (0-30d, 30-60d, 60-90d, 90d+)

**Financial Ledger**:
- Double-entry accounting: Each payment transaction recorded with debit/credit
- Provider ledger: Running balance of amounts owed/due
- Scheme ledger: Tracking of payouts to providers

**API Endpoints**:
- POST `/api/v1/remittances/upload` → File upload & parsing
- GET `/api/v1/remittances/{id}` → Remittance details
- POST `/api/v1/remittances/{id}/match-claims` → Automated matching
- PATCH `/api/v1/remittances/{id}/reconcile` → Mark as reconciled
- GET `/api/v1/payments/outstanding` → Claims awaiting payment
- GET `/api/v1/payments/reconciliation-dashboard` → Summary dashboard
- GET `/api/v1/payments/underpayments` → Underpaid claims report

**Challenges & Mitigation**:
- *Challenge*: Clearing house file format variations → *Mitigation*: Adapter pattern for each clearing house, schema validation per format
- *Challenge*: Partial payment ambiguity (which line items paid?) → *Mitigation*: Provider clarification workflow, manual allocation option
- *Challenge*: Reconciliation delays due to scheme processing time → *Mitigation*: Provisional payment tracking, escalation workflow after 45 days

### 4.5 Audit & Compliance Module

**Immutable Audit Logs**:

- Every user action logged: CREATE, UPDATE, DELETE, VIEW, EXPORT
- Captures: User ID, IP address, device fingerprint, timestamp, before/after state, duration
- Database trigger prevents modification/deletion
- Monthly archive to AWS S3 (cold storage) for compliance retention

**Compliance Reporting**:

- POPIA compliance report: Data access by role, export requests, right-to-be-forgotten actions
- Medical Schemes Act: Claims adjudication time, rejection rate trends, quality metrics
- Internal audit: Segregation of duties verification, exception reporting, anomaly detection

**Anomaly Detection**:

- Behavioral: Unusual login times/locations, bulk data exports, privileged account usage
- Claims: Outlier submissions (high frequency, high value), code combinations flagged for fraud risk
- Alerts triggered for: Failed login attempts (5+), simultaneous sessions, role escalation

**API Endpoints**:
- GET `/api/v1/audit-logs` → Query audit logs (filterable by entity, user, date range)
- GET `/api/v1/audit-logs/report/compliance` → POPIA compliance report
- POST `/api/v1/audit-logs/export` → Export audit logs (CSV/JSON)
- GET `/api/v1/compliance/medical-schemes-act` → Regulatory compliance metrics
- GET `/api/v1/security/anomalies` → Security anomaly report

**Challenges & Mitigation**:
- *Challenge*: Audit log growth (1M+ claims annually → millions of log entries) → *Mitigation*: Partitioned tables, archive strategy, efficient indexing
- *Challenge*: Performance impact of audit logging on write operations → *Mitigation*: Async logging to message queue, batch writes to database
- *Challenge*: Log tampering (insider threat) → *Mitigation*: Database-level constraints (immutability trigger), WAL archival to immutable storage, cryptographic verification

### 4.6 Reporting & Analytics Service

**Dashboard Modules**:

1. **Admin Dashboard**:
   - System health (uptime, error rates, API response times)
   - User activity overview
   - Claims volume & trends
   - Revenue metrics

2. **Provider Dashboard**:
   - Claims submitted (last 30 days)
   - Rejection rate trends
   - Payment status
   - Revenue cycle analytics
   - Provider performance scorecard

3. **Finance Dashboard**:
   - Cash flow projections
   - Receivables aging
   - Payment reconciliation status
   - Underpayment trends
   - Cost analysis by scheme

4. **Compliance Dashboard**:
   - POPIA audit trail
   - Login anomalies
   - Data export logs
   - Regulatory compliance checklist

**Report Generation**:

- Scheduled reports (daily, weekly, monthly) via cron jobs
- On-demand report generation (5-minute max execution)
- Export formats: CSV, PDF, Excel
- Email delivery for scheduled reports
- Data refresh: Real-time for dashboards, T+1 for bulk reports

**API Endpoints**:
- GET `/api/v1/reports/claims-summary` → Claims volume & status breakdown
- GET `/api/v1/reports/provider-performance` → Provider metrics
- GET `/api/v1/reports/revenue-cycle` → RCM metrics
- POST `/api/v1/reports/custom` → Build custom report
- GET `/api/v1/reports/{id}/download` → Download generated report
- POST `/api/v1/reports/schedule` → Schedule recurring report

**Challenges & Mitigation**:
- *Challenge*: Report generation causing database load spikes → *Mitigation*: Read replicas for reporting queries, query optimization, scheduled off-peak generation
- *Challenge*: Data consistency across reports → *Mitigation*: Snapshot approach (data pulled at fixed time), consistent timestamp base
- *Challenge*: Slow report queries with millions of records → *Mitigation*: Materialized views, pre-aggregated tables, query result caching

### 4.7 Integration Manager Service

**Integration Architecture**:

Using **Adapter Pattern**:
- Each clearing house/third-party system has isolated adapter
- Adapters implement common interface (submit claim, receive remittance, webhook handler)
- Configuration-driven (adapter type selected per integration)
- Isolated error handling (one integration failure doesn't cascade)

**MVP Integrations** (Phase 1):

1. **Clearing House Adapter**: 
   - Format: EDI X12 837 (standard US/SA medical claims format)
   - Submission: SFTP push to clearing house server
   - Remittance receipt: SFTP pull for 835 (remittance) files
   - Retry logic: Exponential backoff (5s, 10s, 30s, 60s, 300s)
   - Webhook support: Clearing house POSTs status updates to callback URL

2. **Accounting Integration** (e.g., Pastel/Sage):
   - Format: REST API or direct database link
   - Sync: Journal entries for payments received
   - Daily reconciliation: Balance verification between systems
   - Error handling: Discrepancies flagged for manual review

**Webhook System**:
- Events published: claim_submitted, payment_received, reconciliation_complete
- Retry mechanism: 3 retries with exponential backoff, max 24h window
- Dead letter queue: Failed webhooks stored for manual investigation
- Webhook signature verification: HMAC-SHA256 for authenticity

**API Endpoints**:
- POST `/api/v1/integrations/{type}/submit-claim` → Submit to external system
- POST `/api/v1/integrations/webhook/{provider}` → Receive webhook callbacks
- GET `/api/v1/integrations/status` → Integration health status
- GET `/api/v1/integration-logs` → Historical integration activity

**Challenges & Mitigation**:
- *Challenge*: Clearing house API outages → *Mitigation*: Retry queue, fallback file-based submission, provider notification
- *Challenge*: Data format incompatibilities across systems → *Mitigation*: Detailed mapping documentation, adapter testing framework, gradual rollout
- *Challenge*: Webhook delivery reliability → *Mitigation*: Message queue with persistence, idempotency keys, delivery receipts

---

## 5. DEVOPS & DEPLOYMENT

### 5.1 Infrastructure Architecture

**Cloud Provider**: AWS (Cape Town region `af-south-1`)

**Regional Deployment**:
```
┌─────────────────────────────────────────┐
│        AWS Cape Town (af-south-1)       │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │   Application Load Balancer     │   │
│  │   (TLS 1.3 termination)         │   │
│  └──────────┬──────────────────────┘   │
│             │                          │
│  ┌──────────┴────────┐                │
│  │  ECS Fargate      │                │
│  │  ├─ API (3×)      │                │
│  │  ├─ Worker (2×)   │                │
│  │  └─ Scheduler (1×)│                │
│  │                   │                │
│  ├─ PostgreSQL RDS  │                │
│  │  (Multi-AZ)       │                │
│  │  ├─ Primary        │                │
│  │  └─ Replica        │                │
│  │                   │                │
│  ├─ Redis Cluster   │                │
│  │  (3 nodes)        │                │
│  │                   │                │
│  ├─ RabbitMQ        │                │
│  │  (3 nodes HA)     │                │
│  │                   │                │
│  └─ S3 (Logs/Backups)│               │
└─────────────────────────────────────────┘
```

**Compute**:
- ECS Fargate (serverless containers): No server management overhead
- Task definition: CPU 2vCPU, memory 4GB
- Auto-scaling: 3-10 API containers based on CPU/memory utilization
- Container image: Private ECR registry, scanned for vulnerabilities

**Database**:
- RDS PostgreSQL: Multi-AZ for high availability
- Instance class: `db.r6i.xlarge` (optimized for read-heavy workloads)
- Storage: 500GB EBS-backed with automatic backups (30-day retention)
- Read replicas in same AZ for reporting queries (no cross-AZ latency)
- Parameter group: Custom for security (SSL enforcement, slow query logging)

**Caching & Messaging**:
- ElastiCache Redis: 3-node cluster for session management, rate limiting state
- RabbitMQ: Self-managed via EC2 (or switch to AWS MQ for managed service)
- Message persistence: Durable message queues with acknowledgments

**Storage**:
- S3 buckets: Audit logs (with Glacier transition after 30d), backups, integrations files
- Versioning enabled on all buckets
- Encryption: KMS-managed keys
- Lifecycle policies: Automatic archival to Glacier for cost optimization

### 5.2 Infrastructure as Code

**Terraform State Management**:
- Remote state stored in S3 with encryption (KMS)
- State locking via DynamoDB to prevent concurrent modifications
- State versioning enabled (12-month retention)

**Module Structure**:
- `modules/vpc`: Network isolation (subnets, security groups, NACLs)
- `modules/ecs`: ECS cluster, services, auto-scaling
- `modules/rds`: RDS cluster with backups, monitoring
- `modules/security`: IAM roles, KMS keys, Secrets Manager
- `modules/networking`: ALB, route53, CDN

**Secrets Management**:
- AWS Secrets Manager for: Database credentials, API keys, certificates
- Rotation policy: Automatic rotation every 30 days
- Access control: IAM roles restrict access to specific services only
- No secrets in code or environment variables (retrieved at runtime)

### 5.3 CI/CD Pipeline

**Pipeline Stages**:

1. **Source** (GitHub webhook trigger):
   - PR created on main branch

2. **Build**:
   - Checkout code
   - Run linting (ESLint, Pylint)
   - Run unit tests (pytest, Jest)
   - Code coverage report (threshold: 75%)
   - Build Docker image
   - Push to ECR with tag `{branch}-{commit_sha}`

3. **Security Scan**:
   - Container image scan (Trivy)
   - Dependency scan (Dependabot)
   - SAST scan (SonarQube)
   - Secret detection (GitGuardian)
   - FAIL if: Critical vulnerabilities, hardcoded secrets

4. **Integration Tests**:
   - Spin up test database
   - Run API integration tests against test instance
   - Test clearing house adapter with mock responses
   - Cleanup

5. **Staging Deploy**:
   - Automatic deploy to staging environment
   - Smoke tests: Health checks, critical workflows
   - Performance tests: Response time baselines

6. **Approval Gate** (Manual):
   - Code review approval
   - Security sign-off for sensitive changes

7. **Production Deploy**:
   - Blue-Green deployment (zero-downtime)
   - Gradual traffic shift (10% → 25% → 50% → 100%)
   - Automated rollback if error rate > 1%
   - Health checks every 30s during deployment

**Pipeline Tools**:
- GitHub Actions (native to GitHub, no external CI/CD)
- Artifact: Docker images in ECR
- Notification: Slack alerts for failed builds, deployment status

### 5.4 Monitoring & Alerting

**Application Metrics** (CloudWatch):
- API response time (p50, p95, p99)
- Error rate (HTTP 5xx)
- Throughput (requests/second)
- Active connections

**Infrastructure Metrics**:
- ECS CPU/Memory utilization
- RDS CPU, connections, replication lag
- Redis memory usage, eviction rate
- Network throughput

**Custom Metrics**:
- Claims submitted (daily count)
- Claims rejected (rate and reason breakdown)
- Audit log lag (time to persist)
- Integration failures (by adapter)

**Alerting Thresholds**:
| Metric | Threshold | Action |
|---|---|---|
| API Error Rate | >1% | Page on-call |
| API Response Time (p95) | >500ms | Alert, investigate |
| Database Connection Pool | >80% | Auto-scale or alert |
| RDS Replication Lag | >10s | Alert, failover if >30s |
| Disk Space (DB) | >80% | Alert, plan cleanup |
| Memory Usage (Cache) | >90% | Investigate eviction |

**Logging**:
- Centralized logging: ELK stack (Elasticsearch, Logstash, Kibana) in AWS
- Log levels: ERROR (all), WARN (500+ occurrences), INFO (critical workflows only)
- Sensitive data redaction: PII/PHI automatically masked in logs
- Log retention: 30 days hot, 1 year archive in S3

**Tracing**:
- Distributed tracing: AWS X-Ray
- Traces cover: API request flow, database queries, external API calls
- Sampling rate: 1% (all errors sampled)

---

## 6. COMPLIANCE MAPPING

### 6.1 POPIA (Protection of Personal Information Act)

| Requirement | Implementation |
|---|---|
| **Lawfulness** | Consent captured during patient registration; purposes documented |
| **Purpose Limitation** | Data used only for billing, scheme coordination, regulatory compliance |
| **Collection Limitation** | Minimum data collection; only fields necessary for RCM |
| **Retention & Security** | AES-256 encryption, access controls, immutable audit trails |
| **Data Subject Rights** | Export endpoint (data portability), anonymization workflow (right to be forgotten), access logs |
| **Cross-border Transfer** | Data residency enforced (South Africa only); audit logs prove this |
| **Accountability** | Privacy impact assessment (PIA) completed; processing agreement with scheme partners |

**Data Processing Agreement** (required by POPIA):
- Specifies processor role (our platform)
- Processing purposes (RCM administration)
- Data categories (patient demographics, claims, payments)
- Security measures implemented
- Sub-processor approval mechanism
- Audit rights for data controllers

### 6.2 Medical Schemes Act

| Requirement | Implementation |
|---|---|
| **Claim Adjudication Time** | SLA: Claims reviewed within 30 days; dashboard shows compliance % |
| **Rejection Communication** | Automatic rejection notice within 5 days with reason code |
| **Appeals Process** | Resubmission workflow, audit trail of appeals |
| **Complaint Handling** | Integration with scheme complaint system; escalation workflow |
| **Pricing Transparency** | Approved amounts visible to provider/patient; price list maintenance |
| **Fraud Prevention** | Claims validation engine, anomaly detection, flagged claims for review |

### 6.3 ICD-10 & Medical Coding Compliance

- Reference data table updated quarterly (aligned with scheme updates)
- Validation rules enforce: Sex-specific codes, age-specific codes, valid combinations
- Non-compliant codes rejected pre-submission with guidance
- Historical data preserved (immutable for audit)

### 6.4 Financial Compliance

- Double-entry accounting enforced (journal entries balance)
- Segregation of duties: Claim approval separate from payment processing
- Financial reconciliation automated, exceptions flagged for review
- Audit trail for all financial transactions (immutable)
- Tax reporting integration (GST/VAT calculations)

---

## 7. TIMELINE & MILESTONES

### Phase 1: MVP (12-14 weeks)

**Week 1-2: Foundation & Setup**
- Infrastructure provisioning (VPC, RDS, ECS, ECR)
- Domain model & entity definitions
- Base project scaffolding (FastAPI, React/Next.js, Docker setup)
- CI/CD pipeline configuration

**Week 3-4: Core Authentication & Security**
- User management (registration, password hashing, account lockout)
- MFA implementation (TOTP)
- JWT token management with refresh rotation
- Session management (Redis)
- RBAC matrix enforcement
- Audit logging foundation

**Week 5-6: Patient & Provider Data**
- Patient registration & demographics (with encryption)
- Medical scheme membership validation
- Provider onboarding workflow
- Data models for dependents, scheme details
- PHI encryption column validation

**Week 7-8: Claims Management Engine**
- Claims CRUD operations
- ICD-10 validator (rule engine)
- Claim status workflow (draft → submitted → paid)
- Validation engine (medical logic, amount limits)
- Line-item claim structure

**Week 9-10: Payment & Reconciliation**
- Remittance file parsing (EDI format)
- Claims-to-payment matching algorithm
- Partial payment handling
- Reconciliation dashboard
- Underpayment detection

**Week 11-12: Integration Layer & Reporting**
- Clearing house adapter (SFTP submission/receipt)
- Webhook system (event publishing, retry logic)
- Dashboard implementation (admin, provider, finance)
- Report generation (CSV/PDF export)
- Compliance reporting baseline

**Week 13-14: Security Hardening & Testing**
- Penetration testing (external contractor)
- Security audit (code review)
- Load testing (1000 concurrent users)
- Compliance verification (POPIA checklist)
- User acceptance testing (UAT)

### Phase 2: Enhanced Features (Post-MVP)

**Scope** (Future):
- AI claims optimization (ML model for cost-effective code suggestions)
- Multi-clearing house support
- Mobile app (provider claims submission)
- Advanced analytics (predictive models)
- Blockchain audit trail (immutable ledger)
- Microservices decomposition

---

## 8. RISK ASSESSMENT & MITIGATION

### 8.1 Technical Risks

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| Database performance degradation (large claim volumes) | Medium | High | Read replicas for reporting, query optimization, partitioned audit tables |
| Integration adapter complexity (clearing house differences) | High | Medium | Extensive testing framework, documentation, phased rollout per adapter |
| Data encryption/decryption performance overhead | Low | Medium | Application-level caching, hardware acceleration (if available), key optimization |
| RBAC complexity (permission matrix escalation) | Medium | High | Formal permission matrix review, automated testing, principle of least privilege enforced |
| Session/Token management bugs (XSS, CSRF) | Low | Critical | Security code review, CORS/CSP enforcement, token blacklisting, HTTP-only cookies |

### 8.2 Operational Risks

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| Clearing house integration failure (outage, format change) | Medium | High | File-based fallback, queue-based retry, provider notification system, manual override |
| Database failure / data corruption | Low | Critical | Multi-AZ RDS, automated backups (daily), point-in-time recovery testing (monthly) |
| Credential exposure (dev/prod secrets leaked) | Low | Critical | AWS Secrets Manager, no secrets in code/logs, rotation every 30 days, access logging |
| Audit log tampering (insider threat) | Low | Critical | Database immutability constraints, WAL archival, cryptographic verification, restricted access |
| Business logic bugs in claims validation (affecting revenue) | Medium | Critical | Comprehensive unit/integration tests, UAT with scheme partners, gradual rollout |

### 8.3 Compliance Risks

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| POPIA violation (unauthorized data access) | Low | Critical | RLS in database, RBAC enforcement, audit logs for every access, PIA completed |
| Scheme data breach (ransomware, hacking) | Low | Critical | Network segmentation, DDoS protection, intrusion detection, backups in isolated account |
| Data retention violation (data kept beyond legally required period) | Low | High | Automated data purge policies, manual review of retention settings, audit trail |
| Claims rejection due to validation bug | Medium | High | Comprehensive ICD-10 test suite, scheme partner UAT, phased rollout by provider |

---

## 9. TESTING STRATEGY

### 9.1 Unit Testing

**Scope**:
- All business logic (domain services, validators, rules engine)
- Target coverage: 75%+
- Tools: pytest (backend), Jest (frontend)

**Test Categories**:
- Input validation (boundary conditions, edge cases)
- Business rule enforcement (ICD-10 validation, amount limits)
- Authorization checks (RBAC matrix)
- Encryption/decryption round-trip
- Payment allocation algorithms

### 9.2 Integration Testing

**Scope**:
- API endpoints with database interactions
- Third-party integrations (clearing house mock, accounting system)
- Message queue workflows (async tasks)
- Database transactions (rollback on error)

**Test Data**:
- Synthetic patient/provider data (production-like volume)
- Real ICD-10 codes (representative sample)
- Mock clearing house responses (various scenarios)

### 9.3 End-to-End Testing

**Workflow Coverage**:
1. Provider registration → Login → Submit claim → Track payment
2. Scheme member verification → Claim validation → Payment reconciliation
3. Admin user management → Role-based dashboard access → Audit log review

**Tools**: Selenium or Cypress for UI automation

### 9.4 Security Testing

**Vulnerability Scanning**:
- SAST (SonarQube): Code vulnerabilities
- DAST (OWASP ZAP): API security scan
- Dependency scan (Snyk): Third-party packages
- Container scan (Trivy): Docker image vulnerabilities

**Penetration Testing** (external contractor):
- SQL injection attempts
- XSS/CSRF vectors
- Authentication bypass
- Authorization escalation
- Data encryption validation

### 9.5 Performance Testing

**Load Testing**:
- Simulate 1000 concurrent users
- Claims submission at peak (10k claims/hour)
- Target metrics: p95 response time < 500ms, error rate < 0.1%

**Stress Testing**:
- Gradual load increase until failure point
- Recovery behavior (auto-scaling, failover)

---

## 10. SECURITY ARCHITECTURE DETAIL

### 10.1 Network Segmentation

```
┌──────────────────────────────────────┐
│ Internet (Public)                    │
└────────────┬─────────────────────────┘
             │
       ┌─────▼──────┐
       │ ALB + WAF  │ ← Rate limiting, DDoS protection
       └─────┬──────┘
             │
┌────────────┴──────────────────────────┐
│ DMZ (Public Subnet)                   │
│ ├─ Application Load Balancer          │
│ └─ NAT Gateway (egress control)       │
└────────────┬──────────────────────────┘
             │
┌────────────▼──────────────────────────┐
│ Application Layer (Private Subnet)    │
│ ├─ ECS Tasks (API, Workers)           │
│ ├─ Security Group: Only from ALB      │
│ └─ No direct internet access          │
└────────────┬──────────────────────────┘
             │
┌────────────▼──────────────────────────┐
│ Data Layer (Private Subnet)           │
│ ├─ RDS PostgreSQL                     │
│ ├─ ElastiCache Redis                  │
│ ├─ RabbitMQ                           │
│ └─ Security Group: Only from App Layer│
└───────────────────────────────────────┘
```

**Network Controls**:
- VPC: Non-overlapping CIDR (10.0.0.0/16)
- Subnets: Public (ALB/NAT), Private (Apps), Private (Data)
- Network ACLs: Explicit allow (whitelist approach)
- Security Groups: Stateful, least-privilege ingress

### 10.2 API Gateway Security

**NGINX Reverse Proxy**:
- TLS 1.3 termination (mutual TLS for internal services)
- Request body size limit: 5MB (prevent DoS)
- Request rate limiting: Global 1000/min, per-IP per-endpoint limits
- Security headers:
  - Strict-Transport-Security: max-age=31536000
  - Content-Security-Policy: default-src 'self'
  - X-Frame-Options: DENY
  - X-Content-Type-Options: nosniff
  - X-XSS-Protection: 1; mode=block

### 10.3 Data Classification & Handling

| Data Class | Examples | Storage | Access | Retention |
|---|---|---|---|---|
| **Public** | Scheme names, provider specialties | Plaintext | Public API | Indefinite |
| **Internal** | System logs, performance metrics | Encrypted | Admin/staff | 1 year |
| **Sensitive** | Claim amounts, payment details | Encrypted | Authorized staff | 7 years |
| **Restricted** | Patient names, ID numbers, banking | AES-256 encrypted | Minimal need-to-know | 7 years |
| **Secret** | API keys, database credentials | KMS encryption | Secrets Manager | 30 days rotation |

---

## 11. IP OWNERSHIP & GOVERNANCE

### 11.1 IP Assignment Compliance

**Ownership Structure**:
- Full IP ownership vests in MedHealthDirectory Pty Ltd
- All code repositories: Private GitHub, 2-factor authentication mandatory
- Third-party components: License compliance matrix (no GPL; prefer MIT/Apache 2.0)
- Contractor agreements: Work-for-hire clauses, IP assignment to company

**Code Repository Management**:
- GitHub organization: `medhealth-directory` (private)
- Branch protection: main branch requires 2 reviewers, CI passes, security checks pass
- Secrets: GitHub Secrets Manager, rotated quarterly
- Audit: GitHub audit logs retained for 3 years

### 11.2 Change Control Governance

**Change Process**:

1. **Initiation**: Feature request or bug report → backlog → priority assessment
2. **Planning**: Technical design document (if material change), review with architects
3. **Approval Gate**: Security review, compliance check (POPIA/Schemes Act impact)
4. **Implementation**: Feature branch, development, unit tests
5. **Code Review**: Peer review (2 reviewers), automated checks (linting, tests, SAST)
6. **Testing**: Integration tests pass, performance regression checks
7. **Release Approval**: QA sign-off, compliance sign-off, business owner approval
8. **Deployment**: Staged rollout, monitoring, rollback plan
9. **Post-Deployment**: Smoke tests, user feedback, incident response

**Change Categories**:

| Type | Approval | Deployment |
|---|---|---|
| Patch (security, bug fix) | 1 architect | ASAP (hotfix process) |
| Feature (new capability) | 2 architects + security + compliance | Scheduled release |
| Infrastructure (env change) | 2 architects + DevOps | Maintenance window |
| Data Model (schema change) | 3 architects + DBA | Planned migration |

**Rollback Procedure**:
- Automatic rollback if error rate > 1% (30s detection window)
- Database rollback: Point-in-time recovery (minimum 24h retention)
- Communication: Slack alert, incident ticket created

---

## 12. IMPLEMENTATION ROADMAP SUMMARY

### MVP Delivery (Weeks 1-14):
- ✅ Production-ready authentication & RBAC
- ✅ Patient & provider management (encrypted PHI)
- ✅ Claims engine with ICD-10 validation
- ✅ Payment reconciliation
- ✅ Audit logging & compliance reporting
- ✅ Single clearing house integration
- ✅ Enterprise security controls
- ✅ DevOps pipeline & monitoring

### Post-MVP Enhancements (Months 4+):
- AI claims optimization (ML models)
- Multi-clearing house support
- Mobile app
- Advanced analytics & predictive modeling
- Microservices decomposition
- Blockchain audit trail (optional)

---

## CONCLUSION

This architecture delivers a **production-ready, regulator-auditable, investor-presentable medical RCM platform** that prioritizes:

1. **Compliance First**: POPIA, Medical Schemes Act, ICD-10 embedded in architecture
2. **Security by Design**: Encryption, access control, audit trails at every layer
3. **Scalability**: Microservice-ready, horizontal scaling, database optimization
4. **Reliability**: 99.9% uptime target, multi-AZ failover, disaster recovery
5. **Maintainability**: Clean Architecture, immutable audit trails, change governance

The platform is architected to scale nationally from MVP with minimal refactoring, supporting 10,000+ providers and 1M+ annual claims within the defined performance targets. Zero shortcuts on enterprise standards.


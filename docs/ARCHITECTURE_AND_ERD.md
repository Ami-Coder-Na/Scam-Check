# System Architecture, ERD, Permissions & Workflows

## 1. System Architecture
ScamCheck BD uses a decoupled, production-grade **Laravel 13 REST API** + **React 19 SPA** architecture served through a dynamic **Blade SEO Shell** (`resources/views/app.blade.php`):
- **Backend (`app/`)**:
  - `Http/Controllers/Api/*`: Versioned REST endpoints (`/api/v1/*`)
  - `Services/IdentifierNormalizer.php`: Phone (`+8801...` -> `8801...`), domain, Facebook URL normalization, and public phone/MFS masking
  - `Services/EvidenceStorageService.php`: `finfo` MIME-byte validation, script-payload scanning, SHA-256 hashing, and private disk storage (`storage/app/private`)
  - `Services/AuditLogger.php`: Immutable audit trail for moderation, evidence views, disputes, and system settings
  - `Services/NotificationService.php`: Bilingual (`bn`/`en`) in-app notifications
- **Frontend (`resources/js/`)**:
  - React Router v7, Tailwind CSS v4, Context API (`LanguageContext` for full Bangla/English switching, `AuthContext` for Sanctum token auth)

## 2. Database ERD

```mermaid
erDiagram
    users ||--o{ reports : submits
    users ||--o{ user_roles : has
    roles ||--o{ user_roles : assigned
    roles ||--o{ role_permissions : grants
    permissions ||--o{ role_permissions : included
    categories ||--o{ subcategories : contains
    categories ||--o{ reports : classifies
    entities ||--o{ reports : linked_to
    reports ||--o{ evidence_files : attaches
    reports ||--o{ report_status_history : tracks
    reports ||--o{ moderation_actions : audited_by
    reports ||--o{ report_comments : receives
    reports ||--o{ report_responses : receives
    reports ||--o{ dispute_requests : challenged_by
    reports ||--o{ appeal_requests : appealed_by
    article_categories ||--o{ articles : groups
```

## 3. User Roles & Permissions
| Role | Capabilities |
| :--- | :--- |
| **Public Visitor** | Browse, search, view approved reports/categories/blog, submit reports, submit disputes/responses, track by `SA-BD-...` ID |
| **Registered User** | All public actions + track own reports, bookmark reports, post moderated comments, receive notifications |
| **Moderator** | Review pending reports, view private evidence, approve/reject/request evidence, link entities, handle disputes/comments/responses |
| **Admin** | All Moderator permissions + manage categories, blog articles, and user suspension |
| **Super Admin** | Full access + assign staff roles, view system audit logs, configure global settings |

## 4. Moderation & Dispute Workflow
1. User submits report -> status = `pending_review`, `is_public = false`, Tracking ID `SA-BD-YYYY-XXXXXX` generated.
2. Moderator reviews report & private evidence -> can `approve_community`, `approve_reviewed`, `under_review`, `request_evidence`, `reject`, or `remove`.
3. Only `is_public = true` reports in `PUBLIC_STATUSES` appear in search, sitemap, or public URLs.
4. Reported parties can submit an Official Response or Dispute; moderators independently review and can mark the report `disputed`.

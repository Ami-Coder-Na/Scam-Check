# ScamCheck BD — REST API Documentation (`/api/v1`)

Base URL: `/api/v1`  
Auth: Bearer Token via Laravel Sanctum (`Authorization: Bearer <token>`)

## Public Endpoints
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/home` | Homepage aggregated data (recent reports, categories, stats, articles) |
| `GET` | `/categories` | List all active scam categories & subcategories |
| `GET` | `/categories/{slug}` | Category details, warning signs, prevention tips, and reports |
| `GET` | `/reports/search` | Search & filter public reports (`q`, `category`, `status`, `district`, `scam_type`, `sort`, `page`) |
| `GET` | `/reports/suggestions` | Autocomplete suggestions for entities and reports |
| `GET` | `/reports/track/{trackingId}` | Track report status & timeline by `SA-BD-...` ID |
| `GET` | `/reports/{slug}` | Public report details (masked identifiers, approved evidence, comments, responses) |
| `POST` | `/reports` | Submit a new scam report (multipart/form-data, optional `evidence[]`, rate-limited) |
| `POST` | `/reports/{id}/helpful` | Vote report as helpful |
| `POST` | `/reports/{id}/abuse` | Flag inaccurate or abusive content |
| `POST` | `/reports/{id}/responses` | Submit official response from reported party |
| `POST` | `/reports/{id}/disputes` | Submit dispute with optional counter-evidence |
| `POST` | `/reports/{id}/corrections` | Submit correction request |
| `POST` | `/reports/{id}/appeals` | Submit moderation appeal |
| `GET` | `/entities/{uid}` | View linked entity profile and reports |
| `GET` | `/articles` | List published awareness articles |
| `GET` | `/articles/{slug}` | View article details |
| `POST` | `/newsletter/subscribe` | Subscribe to scam alert newsletter |

## Authenticated User Endpoints (`auth:sanctum`)
- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `PUT /auth/profile`
- `GET /my/reports`, `GET /my/bookmarks`, `POST /reports/{id}/bookmark`
- `POST /reports/{id}/comments`, `POST /reports/{id}/evidence`
- `GET /notifications`, `POST /notifications/{id}/read`, `POST /notifications/read-all`

## Admin & Moderation Endpoints (`role:moderator,admin,super_admin`)
- `GET /admin/overview` — Dashboard KPIs, category/district breakdown, recent activity
- `GET /admin/reports`, `GET /admin/reports/{id}` — Full report & private evidence inspection
- `POST /admin/reports/{id}/moderate` — Moderate (`approve_community`, `approve_reviewed`, `under_review`, `request_evidence`, `disputed`, `inconclusive`, `resolved`, `reject`, `remove`)
- `POST /admin/evidence/{evidenceId}/toggle-public` — Approve/unapprove evidence for public gallery
- `POST /admin/reports/{id}/link-entity` — Link or create an Entity record
- `GET /admin/disputes`, `POST /admin/disputes/{id}/resolve`, `POST /admin/comments/{id}/moderate`, `POST /admin/responses/{id}/moderate`
- Admin/Super Admin only: `/admin/categories`, `/admin/articles`, `/admin/users`, `/admin/settings`, `/admin/audit-logs`

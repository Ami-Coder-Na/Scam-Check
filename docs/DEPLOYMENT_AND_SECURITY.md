# Deployment, Environment & Security Guide

## 1. Installation Guide
```bash
git clone https://github.com/Ami-Coder-Na/Scam-Check.git
cd Scam-Check
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
npm run build
php artisan serve
```

## 2. MySQL Production Environment Configuration (`.env`)
```env
APP_NAME="ScamCheck BD"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://scamcheckbd.org

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=scamcheck_bd
DB_USERNAME=scamcheck_user
DB_PASSWORD=STRONG_PASSWORD_HERE

FILESYSTEM_DISK=private
QUEUE_CONNECTION=database
```
You can also import `database/schema/scamcheck_bd.sql` directly into MySQL, then run `php artisan db:seed --force`.

## 3. Seeded Admin & Demo Accounts
| Role | Email | Default Password |
| :--- | :--- | :--- |
| **Super Admin** | `superadmin@scamcheckbd.org` | `ScamCheck@2026!` |
| **Moderator** | `moderator@scamcheckbd.org` | `Moderator@2026!` |
| **Citizen User** | `citizen@scamcheckbd.org` | `Citizen@2026!` |

> **Important:** Change all default passwords immediately in production!

## 4. Security Checklist
- [x] **No Public Exposure of Unapproved Reports:** `Report::scopePublished()` enforced on all public queries.
- [x] **No Defamatory Labeling:** Statuses use `Community Reported`, `Under Review`, `Reviewed – Evidence Available`, `Disputed`, etc.
- [x] **Private Evidence Storage:** Stored in `storage/app/private` (`disk: private`), served only via authorized `EvidenceController::show`.
- [x] **Upload Validation:** `finfo` MIME-byte verification (JPG, PNG, WEBP, PDF), 5MB limit, and script-signature rejection.
- [x] **Identifier Masking:** Reporter email/phone hidden (`$hidden`), public phone/MFS numbers masked via `IdentifierNormalizer::maskPhone`.
- [x] **Security Headers:** `X-Frame-Options`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `X-Robots-Tag: noindex` on `/admin*`.
- [x] **Rate Limiting:** `throttle:10,1` on login, register, report submission, and disputes.
- [x] **Audit Logging:** All moderation decisions, evidence views, and admin actions logged in `audit_logs`.

## 5. Running Tests
```bash
php artisan test
```
Tests verify report submission -> pending queue -> RBAC enforcement -> moderator approval -> normalized phone search -> IDOR evidence protection -> SEO routes.

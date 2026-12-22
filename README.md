# ScamCheck BD — Scam Alert Bangladesh

A modern, secure, bilingual (Bangla & English) community-driven Scam Reporting & Awareness Platform built with **Laravel 13**, **React 19**, **Tailwind CSS v4**, and **Laravel Sanctum**.

## Key Features
- **Bilingual UI (বাংলা / English)** with complete language switching across public pages and admin dashboard.
- **Global Investigation Search** with normalized phone, domain, and Facebook URL matching + identifier masking.
- **5-Step Scam Report Submission** with `SA-BD-YYYY-XXXXXX` tracking IDs and private evidence storage.
- **Responsible Moderation Workflow**: Reports enter `pending_review` and are never published unmoderated; no automatic "Confirmed Scammer" labels.
- **Dispute, Official Response, Correction & Appeal System** for fair right-of-reply.
- **Entity Management System** linking multiple reports to a single entity profile.
- **Role-Based Admin Dashboard** (`moderator`, `admin`, `super_admin`) with analytics, evidence review, blog/category management, and audit logs.
- **SEO & Privacy**: Dynamic meta tags, `sitemap.xml`, `robots.txt`, and `noindex` on private/admin routes.

## Documentation
- [System Architecture, ERD & Workflows](docs/ARCHITECTURE_AND_ERD.md)
- [REST API Documentation](docs/API_DOCUMENTATION.md)
- [Deployment, Environment & Security Guide](docs/DEPLOYMENT_AND_SECURITY.md)
- [MySQL Schema Export](database/schema/scamcheck_bd.sql)

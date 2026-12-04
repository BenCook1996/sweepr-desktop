# SWEEPR Cleaner — Audit Archive

Single home for every audit of the SWEEPR Cleaner project (website, SEO, security, UX, commercial, CRM). Consolidated on 2026-12-04.

> The live CRM to-do list (`sweepr-crm` -> Outstanding Actions -> project `cleaner`) holds the actionable items from the newest audit. See `handover/handover.md` for the full project context.

## Newest: Website Content / Design / UX Audit (Dec 2026)

| File | What it is |
| --- | --- |
| `sweepr-cleaner-audit-report.html` | Self-contained interactive report (no external deps). 80 routes/portals/emails audited across 5 pillars, 10 content principles, 34 UX laws, 6-stage SaaS lifecycle, 16 tribunal rulings, 33-item P0/P1/P2 roadmap. Overall grade **C-** (1.73 GPA). |
| `audit-cache/manifest.json` | Route inventory (80 units + 380 pSEO guides). |
| `audit-cache/protected-registry.json` | 17 protected SEO/CRM changes the audit must not regress. |
| `audit-cache/pages/*.md` | 80 per-page audits (grades, Before -> Final Iterated Rewrite copy, What to Delete/Cut). |
| `audit-cache/journeys.md` | 3 end-to-end journeys + 6-stage SaaS lifecycle. |
| `audit-cache/systemic-summary.md` | Scorecards, consistency clusters, top-5 fixes. |
| `audit-cache/tribunal.md` (+ `tribunal-challenger.md`, `tribunal-defender.md`) | CONF-01..CONF-16 changelog-conflict verdicts (15 approve-with-guardrails, 1 reject). |
| `audit-cache/copy-critique-r1.md`, `verification-phase4a.md` | Editorial critic round 1 and adversarial verification. |
| `audit-cache/viewport-inspection.md`, `viewport-data.json` | Headless Chrome measurements: 56 routes x 1440/768/390px. |
| `audit-cache/roadmap-extracted.json` | The 33 roadmap items as JSON (source of the CRM seed `sweepr_crm/src/actions/cleaner-audit-seed.ts`). |

To view the report locally: `node audit/serve-audit-report.mjs` then open http://localhost:4188/ (script is a zero-dependency static server).

## Earlier audits

| File | Topic |
| --- | --- |
| `sweepr-audit-report.html` | Earlier sitewide audit report. |
| `sweeprcleaner-master-seo-audit.html` | Master SEO audit. |
| `content-effort-audit.html` | Content-effort audit. |
| `SECURITY_AUDIT_LOG.md` | Rolling security audit log (moved from repo root). |
| `snapshots/TECHNICAL_SEO_AUDIT_LOG.snapshot-2026-12-04.md` | Snapshot of the automation-written log. **The live file stays at repo root** (`TECHNICAL_SEO_AUDIT_LOG.md`) because `server/scripts/cloud-automation-runner.ts` and `.github/workflows/cmo-seo-automations.yml` write to it. |
| `snapshots/audit-findings.snapshot-2026-12-04.json` | Snapshot of `server/audit-findings.json` (live file written by `server/scripts/daily-seo-pagespeed-audit.ts`). |
| `prior-audits/principal-seo-audit-and-implementation-plan.md` | Principal SEO audit + implementation plan. |
| `prior-audits/gsc-*.md` | Search Console diagnoses (Nov 2026 impressions nosedive, Nov 13 remediation, root cause & growth plan). |
| `prior-audits/website_technical_seo_audit_plan.md` | Technical SEO audit plan. |
| `prior-audits/ga4-performance-audit-and-recommendations.md` | GA4 performance audit. |
| `prior-audits/sweepr_commercial_6_pillar_audit.md`, `sweepr-20-pillar-audit-plan.md` | Commercial and 20-pillar audit plans. |
| `prior-audits/cloudflare_full_system_security_audit.md`, `comprehensive_cloudflare_security_audit.md` | Cloudflare / system security audits. |
| `prior-audits/fraud_and_security_audit.md` | Fraud and security audit. |
| `prior-audits/crm-audit-and-improvement-plan.md` | CRM audit and improvement plan. |
| `prior-audits/desktop_ui_ux_audit_plan.md`, `cross_platform_apps_ui_ux_plan.md` | Desktop / cross-platform UI-UX plans. |
| `prior-audits/feature_test_report.md` | Feature test report. |
| `prior-audits/deepblock_audit_full.md` | SWEEPR Deepblock extension audit (sibling product). |

## Known caveat in the newest audit

The audit report's metrics were taken from a live local boot of the server in early December 2026. A few numbers should be re-verified before acting: e.g. roadmap item P0-14 says "sitemap 101 -> 102 URLs", which matches the committed `server/public/sitemap.xml` (**101** URLs at HEAD `bb2be5c`, no `/trust` yet) - adding `/trust` makes it 102. When you do, update the count assertions in `server/test/{challenger-m1,challenger-m6-1,challenger-m6-3,e2e-seo-hygiene,editorial-redesign-audit}*.test.ts`.

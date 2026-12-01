# behinteck-website

**BEHINTECK** — bilingual (Persian / English) B2B industrial sourcing and technical
information platform for **titanium and titanium alloys**, with planned expansion to
other specialty metals.

> **Status: Phase 0 — Discovery & Documentation.**
> No application code, no theme, no plugin and no database tables exist yet.
> This repository currently contains planning documentation only.
> Implementation has **not** been approved to start.

---

## What this repository is

| | |
|---|---|
| Product | BEHINTECK technical sourcing platform |
| Scope (initial) | Titanium & titanium alloys |
| Audience | B2B — procurement engineers, technical buyers, industrial OEMs |
| Languages | Persian (`fa-IR`, RTL) · English (`en`, LTR) |
| Platform | WordPress · PHP 8.2+ · MySQL 8.0+ (InnoDB) |
| Core component | `behinteck-core` plugin (custom) |
| Data access | WordPress REST API (`behinteck/v1`) |

## Documentation map

Read in this order.

| Document | Purpose |
|---|---|
| [`PROJECT_CONTEXT.md`](PROJECT_CONTEXT.md) | What BEHINTECK is, what is verified vs assumed, source material inventory |
| [`docs/PROJECT_REQUIREMENTS.md`](docs/PROJECT_REQUIREMENTS.md) | Functional and non-functional requirements |
| [`docs/SYSTEM_ARCHITECTURE.md`](docs/SYSTEM_ARCHITECTURE.md) | Modular architecture, 10 subsystems, REST API surface |
| [`docs/DATABASE_PLAN.md`](docs/DATABASE_PLAN.md) | Relational schema plan, traceability columns, migrations |
| [`docs/TECHNICAL_DATA_POLICY.md`](docs/TECHNICAL_DATA_POLICY.md) | **Binding** rules on technical values, sources, copyright, claims |
| [`docs/DATA_SOURCES_REGISTER.md`](docs/DATA_SOURCES_REGISTER.md) | Every source held today, its licence status and usability |
| [`docs/DEVELOPMENT_ROADMAP.md`](docs/DEVELOPMENT_ROADMAP.md) | Phased delivery plan, decision gates, risks |

## Non-negotiable project rules

These are enforced by [`docs/TECHNICAL_DATA_POLICY.md`](docs/TECHNICAL_DATA_POLICY.md)
and must be respected by every contributor and every automated process.

1. **Never fabricate** technical values, certifications, manufacturer relationships,
   inventory, supplier availability or company credentials.
2. Every technical property must carry a **traceable source** and a
   **verification status**. Unknown values stay `NULL` / `pending_verification`.
3. **Do not reproduce** copyrighted standards (ASTM, AMS, ASME, EN, DIN, ISO, GB/T)
   or proprietary documents without written permission. Reference designations and
   scope only.
4. No standard is treated as **automatically equivalent** to another.
5. **No secrets in Git** — no credentials, API keys, passwords, DB secrets, tokens.
6. Work happens on **development branches**; `main` is never modified directly and
   no pull request is merged without the project owner's approval.

## Repository layout (planned)

Nothing below `docs/` exists yet. This is the target shape, created only after
implementation approval.

```
behinteck-website/
├── README.md
├── PROJECT_CONTEXT.md
├── docs/                       # project documentation (this phase)
├── plugins/
│   └── behinteck-core/         # custom domain plugin (CPTs, tables, REST, RFQ, admin)
│       └── migrations/         # versioned, forward-only schema migrations
│                               # CANONICAL location — the plugin owns its own schema.
│                               # See docs/DATABASE_PLAN.md section 10.1.
├── themes/
│   └── behinteck/              # presentation layer (or child theme)
├── tools/                      # import / verification / QA scripts
├── tests/                      # PHPUnit + integration tests
└── .github/workflows/          # CI: lint, static analysis, tests
```

## Contributing & workflow

- Branch from the current development branch; never commit to `main`.
- One logical change per commit, imperative mood, scoped prefix
  (`docs:`, `plugin:`, `db:`, `theme:`, `ci:`).
- Open a pull request for review. **Do not merge without owner approval.**
- Run linters and static analysis before pushing (once CI exists).

## Local environment (target, not yet provisioned)

| Component | Version |
|---|---|
| PHP | 8.2+ (`mysqli`/`pdo_mysql`, `mbstring`, `intl`, `json`, `curl`, `gd`/`imagick`, `zip`, `opcache`) |
| MySQL | 8.0+ · InnoDB · `utf8mb4` |
| WordPress | current stable |
| Tooling | Composer, WP-CLI, Node LTS (asset build only) |

Secrets are supplied through environment variables / a local, git-ignored
`wp-config-local.php`. See [`docs/DEVELOPMENT_ROADMAP.md`](docs/DEVELOPMENT_ROADMAP.md).

## Legal & identity notice

The legal entity string **بهین تکنولوژی صدف قشم** appears in the design prototype
accompanied by the note *"Use of legal identity requires authorization"*, and contact
details are marked *"pending owner approval"*. Until the project owner provides written
authorization and confirmed company details, **no company identity, address, contact
information, registration number or credential may be published** on the site.

All imagery produced to date in the brand/marketing asset package is **AI-generated
illustrative visualization** and must be labelled as such; diagrams are "not to scale".

---

*Last updated: 2026-12-01 · Phase 0 · Awaiting implementation approval.*

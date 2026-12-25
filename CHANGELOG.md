# Changelog

All notable changes to this project are documented in this file.

## [1.0.0] - 2026-12-25

### Added
- **OpenAPI 3.x Security Linter** (`apit_toolkit/openapi_lint.py`): OWASP API Security Top 10 hygiene checks (HTTPS servers, securitySchemes, per-operation auth, write requestBody schemas, 4xx responses, SHA-256 attestation).
- **Offline Contract & SLA Runner** (`apit_toolkit/contract.py`): HTTP status, latency ceiling, typed JSON schema fields, security headers, and SHA-256 verification digest.
- **Packaged CLI** (`apit-cli` via `pyproject.toml` and `apit_toolkit/cli.py`): `--version`, `lint-openapi`, and `contract-test` commands.
- **CI & Automated Release Pipeline** (`.github/workflows/ci.yml`, `.github/workflows/release.yml`): JS/HTML asset validation + Ruff, Bandit, pytest, wheel/sdist build, clean install smoke test, `SHA256SUMS.txt`, and GitHub Release publishing.
- **Security Policy** (`SECURITY.md`).

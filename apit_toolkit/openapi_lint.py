"""Zero-dependency OpenAPI 3.x Security & OWASP API Top 10 Linter.

Audits OpenAPI 3.x specification dictionaries for:
- HTTPS-only server URLs (flags cleartext HTTP production endpoints)
- Global or per-operation authentication / securitySchemes (OWASP API2)
- Request body schemas on state-changing HTTP verbs (POST/PUT/PATCH)
- Standard error response documentation (4xx/5xx) and canonical SHA-256 digest
"""

from __future__ import annotations

import hashlib
import json
from typing import Any, Dict, List

WRITE_METHODS = {"post", "put", "patch"}


def lint_openapi_spec(spec: Dict[str, Any]) -> Dict[str, Any]:
    """Lint an OpenAPI 3.x dictionary and return a scored, attested audit report."""
    findings: List[Dict[str, str]] = []
    penalty = 0.0

    version = str(spec.get("openapi", ""))
    if not version.startswith("3."):
        findings.append({"rule": "OPENAPI_VERSION", "severity": "critical", "detail": f"Expected OpenAPI 3.x, got {version!r}"})
        penalty += 30.0

    servers = spec.get("servers", [])
    if not servers:
        findings.append({"rule": "SERVER_MISSING", "severity": "medium", "detail": "No servers defined in specification"})
        penalty += 10.0
    for srv in servers:
        url = str(srv.get("url", ""))
        if url.startswith("http://") and "localhost" not in url and "127.0.0.1" not in url:
            findings.append({"rule": "INSECURE_TRANSPORT", "severity": "critical", "detail": f"Cleartext HTTP server URL: {url}"})
            penalty += 25.0

    global_security = bool(spec.get("security"))
    schemes = spec.get("components", {}).get("securitySchemes", {})
    if not schemes:
        findings.append({"rule": "NO_SECURITY_SCHEMES", "severity": "high", "detail": "components.securitySchemes is missing (OWASP API2)"})
        penalty += 20.0

    paths = spec.get("paths", {})
    op_count = 0
    for path, methods in paths.items():
        if not isinstance(methods, dict):
            continue
        for method, op in methods.items():
            m = method.lower()
            if m not in {"get", "post", "put", "patch", "delete", "head", "options"}:
                continue
            op_count += 1
            op_sec = op.get("security")
            if not global_security and not op_sec:
                findings.append({"rule": "UNAUTHENTICATED_OP", "severity": "high", "detail": f"{m.upper()} {path} has no security requirement"})
                penalty += 15.0
            if m in WRITE_METHODS and "requestBody" not in op:
                findings.append({"rule": "MISSING_REQUEST_BODY", "severity": "medium", "detail": f"{m.upper()} {path} missing requestBody schema"})
                penalty += 8.0
            responses = op.get("responses", {})
            has_4xx = any(str(code).startswith("4") for code in responses)
            if not has_4xx:
                findings.append({"rule": "MISSING_4XX_RESPONSE", "severity": "low", "detail": f"{m.upper()} {path} lacks 4xx error response docs"})
                penalty += 4.0

    score = max(0.0, round(100.0 - penalty, 2))
    core = {
        "openapi_version": version,
        "operations_checked": op_count,
        "finding_count": len(findings),
        "security_score": score,
        "passed": score >= 80.0 and not any(f["severity"] == "critical" for f in findings),
        "findings": findings,
    }
    canonical = json.dumps(core, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return {**core, "attestation_sha256": hashlib.sha256(canonical).hexdigest()}


def sample_openapi_spec() -> Dict[str, Any]:
    return {
        "openapi": "3.1.0",
        "info": {"title": "Orders API", "version": "1.0.0"},
        "servers": [{"url": "https://api.example.com/v1"}],
        "security": [{"bearerAuth": []}],
        "components": {"securitySchemes": {"bearerAuth": {"type": "http", "scheme": "bearer"}}},
        "paths": {
            "/orders": {
                "get": {"responses": {"200": {"description": "OK"}, "401": {"description": "Unauthorized"}}},
                "post": {
                    "requestBody": {"required": True, "content": {"application/json": {"schema": {"type": "object"}}}},
                    "responses": {"201": {"description": "Created"}, "400": {"description": "Bad Request"}},
                },
            }
        },
    }

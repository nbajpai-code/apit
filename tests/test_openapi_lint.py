"""Tests for the OpenAPI 3.x security and contract linter."""

from __future__ import annotations

from apit_toolkit.openapi_lint import lint_openapi_spec, sample_openapi_spec


def test_clean_openapi_spec_scores_100() -> None:
    report = lint_openapi_spec(sample_openapi_spec())
    assert report["passed"] is True
    assert report["security_score"] == 100.0
    assert report["operations_checked"] == 2
    assert len(report["attestation_sha256"]) == 64


def test_insecure_openapi_spec_flags_critical_and_high_issues() -> None:
    bad = {
        "openapi": "3.0.3",
        "servers": [{"url": "http://api.prod.example.com"}],
        "paths": {"/admin": {"post": {"responses": {"200": {"description": "OK"}}}}},
    }
    report = lint_openapi_spec(bad)
    assert report["passed"] is False
    rules = {f["rule"] for f in report["findings"]}
    assert "INSECURE_TRANSPORT" in rules
    assert "NO_SECURITY_SCHEMES" in rules
    assert "UNAUTHENTICATED_OP" in rules
    assert "MISSING_REQUEST_BODY" in rules

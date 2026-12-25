"""Tests for the offline API contract and SLA assertion runner."""

from __future__ import annotations

from apit_toolkit.contract import ContractCheck, evaluate_contract_suite, sample_contract_suite


def test_sample_contract_suite_passes_with_attestation() -> None:
    report = evaluate_contract_suite(sample_contract_suite())
    assert report["all_passed"] is True
    assert report["passed_checks"] == 1
    assert len(report["attestation_sha256"]) == 64


def test_contract_failures_reported_clearly() -> None:
    bad_case = (
        ContractCheck("POST /pay", 201, 100.0, {"tx_id": "str"}),
        {"status": 500, "latency_ms": 250.0, "headers": {}, "body": {"tx_id": 123}},
    )
    report = evaluate_contract_suite([bad_case])
    assert report["all_passed"] is False
    errs = report["results"][0]["errors"]
    assert any("status 500" in e for e in errs)
    assert any("latency" in e for e in errs)
    assert any("security header" in e for e in errs)
    assert any("expected str" in e for e in errs)

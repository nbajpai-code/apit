"""Zero-dependency Offline API Contract & SLA Assertion Runner.

Evaluates recorded HTTP API responses against contract expectations:
- Expected HTTP status code
- Latency SLA ceiling (ms)
- Required JSON body fields & primitive type assertions
- Mandatory security response headers (HSTS, X-Content-Type-Options)
- Canonical SHA-256 verification digest
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass
from typing import Any, Dict, List, Mapping, Sequence


@dataclass(frozen=True)
class ContractCheck:
    name: str
    expected_status: int
    max_latency_ms: float
    required_fields: Mapping[str, str]  # field -> "str"|"int"|"float"|"bool"|"list"|"dict"
    require_security_headers: bool = True


TYPE_MAP = {
    "str": str,
    "int": int,
    "float": (int, float),
    "bool": bool,
    "list": list,
    "dict": dict,
}


def evaluate_contract_suite(
    cases: Sequence[tuple[ContractCheck, Dict[str, Any]]],
) -> Dict[str, Any]:
    """Run offline API contract assertions across a suite of (check, response) pairs."""
    results: List[Dict[str, Any]] = []
    passed_count = 0

    for check, resp in cases:
        errors: List[str] = []
        status = int(resp.get("status", 0))
        latency_ms = float(resp.get("latency_ms", 0.0))
        headers = {str(k).lower(): str(v) for k, v in resp.get("headers", {}).items()}
        body = resp.get("body", {})

        if status != check.expected_status:
            errors.append(f"status {status} != expected {check.expected_status}")
        if latency_ms > check.max_latency_ms:
            errors.append(f"latency {latency_ms}ms > SLA {check.max_latency_ms}ms")
        if check.require_security_headers:
            for hdr in ("strict-transport-security", "x-content-type-options"):
                if hdr not in headers:
                    errors.append(f"missing security header '{hdr}'")
        if not isinstance(body, dict):
            errors.append("response body is not a JSON object")
        else:
            for field, type_name in check.required_fields.items():
                if field not in body:
                    errors.append(f"missing field '{field}'")
                else:
                    py_type = TYPE_MAP.get(type_name)
                    if py_type and not isinstance(body[field], py_type):
                        errors.append(f"field '{field}' expected {type_name}, got {type(body[field]).__name__}")

        ok = len(errors) == 0
        if ok:
            passed_count += 1
        results.append({"name": check.name, "passed": ok, "errors": errors})

    core = {
        "total_checks": len(cases),
        "passed_checks": passed_count,
        "failed_checks": len(cases) - passed_count,
        "all_passed": passed_count == len(cases),
        "results": results,
    }
    canonical = json.dumps(core, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return {**core, "attestation_sha256": hashlib.sha256(canonical).hexdigest()}


def sample_contract_suite() -> List[tuple[ContractCheck, Dict[str, Any]]]:
    return [
        (
            ContractCheck("GET /orders", 200, 150.0, {"items": "list", "total": "int"}),
            {
                "status": 200,
                "latency_ms": 42.5,
                "headers": {
                    "Strict-Transport-Security": "max-age=63072000",
                    "X-Content-Type-Options": "nosniff",
                },
                "body": {"items": [{"id": "ord-1"}], "total": 1},
            },
        ),
    ]

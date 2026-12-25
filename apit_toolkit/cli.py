"""Command-line interface for apit-toolkit (OpenAPI linter & contract runner)."""

from __future__ import annotations

import argparse
import json
import sys
from typing import Sequence

from apit_toolkit import __version__
from apit_toolkit.contract import evaluate_contract_suite, sample_contract_suite
from apit_toolkit.openapi_lint import lint_openapi_spec, sample_openapi_spec


def main(argv: Sequence[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="apit-cli",
        description="API Testing Toolkit: OpenAPI 3.x OWASP Linter & Offline Contract Runner",
    )
    parser.add_argument("--version", action="version", version=f"apit-cli {__version__}")

    sub = parser.add_subparsers(dest="command")
    sub.add_parser("lint-openapi", help="Lint sample OpenAPI 3.1 spec against OWASP API security checks")
    sub.add_parser("contract-test", help="Run sample offline HTTP contract & SLA assertion suite")

    args = parser.parse_args(argv)
    if args.command == "lint-openapi":
        result = lint_openapi_spec(sample_openapi_spec())
    elif args.command == "contract-test":
        result = evaluate_contract_suite(sample_contract_suite())
    else:
        parser.print_help()
        return 0

    print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())

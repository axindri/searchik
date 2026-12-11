from __future__ import annotations

import ast
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "src" / "searchik"

FORBIDDEN_DOMAIN = {
    "fastapi",
    "sqlalchemy",
    "httpx",
    "openai",
    "searchik.adapters",
    "searchik.api",
    "searchik.db",
    "searchik.models",
    "searchik.schemas",
    "searchik.services",
    "searchik.worker",
}

FORBIDDEN_APPLICATION = {
    "fastapi",
    "sqlalchemy",
    "httpx",
    "openai",
    "searchik.adapters",
    "searchik.api",
    "searchik.db",
    "searchik.models",
    "searchik.schemas",
    "searchik.services",
    "searchik.worker",
}


def _imports_in(package: str) -> list[tuple[Path, str]]:
    base = ROOT / package
    found: list[tuple[Path, str]] = []
    for path in base.rglob("*.py"):
        tree = ast.parse(path.read_text(encoding="utf-8"), filename=str(path))
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                for alias in node.names:
                    found.append((path, alias.name))
            elif isinstance(node, ast.ImportFrom):
                module = node.module or ""
                found.append((path, module))
    return found


def _violates(module: str, forbidden: set[str]) -> bool:
    for item in forbidden:
        if module == item or module.startswith(item + "."):
            return True
    return False


def test_domain_does_not_import_outer_layers() -> None:
    violations = [
        (path, module)
        for path, module in _imports_in("domain")
        if _violates(module, FORBIDDEN_DOMAIN)
    ]
    assert violations == [], f"domain layer leaks: {violations}"


def test_application_does_not_import_fastapi_or_sqlalchemy() -> None:
    violations = [
        (path, module)
        for path, module in _imports_in("application")
        if _violates(module, FORBIDDEN_APPLICATION)
    ]
    assert violations == [], f"application layer leaks: {violations}"

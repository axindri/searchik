from __future__ import annotations

import ast
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "src" / "searchik"

FORBIDDEN_IN_SERVICE = {
    "fastapi",
    "sqlalchemy",
    "httpx",
    "openai",
}


def _imports_in(path: Path) -> list[str]:
    tree = ast.parse(path.read_text(encoding="utf-8"), filename=str(path))
    found: list[str] = []
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                found.append(alias.name)
        elif isinstance(node, ast.ImportFrom):
            found.append(node.module or "")
    return found


def _violates(module: str, forbidden: set[str]) -> bool:
    for item in forbidden:
        if module == item or module.startswith(item + "."):
            return True
    return False


def test_domain_services_do_not_import_fastapi_or_sqlalchemy() -> None:
    for rel in ("auth/service.py", "topics/service.py"):
        path = ROOT / rel
        violations = [
            module
            for module in _imports_in(path)
            if _violates(module, FORBIDDEN_IN_SERVICE)
        ]
        assert violations == [], f"{rel} leaks: {violations}"
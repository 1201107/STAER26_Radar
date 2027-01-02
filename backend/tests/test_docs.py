import importlib.util
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]


def test_sheets_document_is_up_to_date(monkeypatch):
    monkeypatch.setattr(sys, "dont_write_bytecode", True)
    generator = ROOT / "docs/gerar_fichas.py"
    if not generator.is_file():
        pytest.skip("only the backend is present")
    spec = importlib.util.spec_from_file_location("gerar_fichas", generator)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    assert (ROOT / "docs/FICHAS.md").read_text(encoding="utf-8") == module.build(), \
        "correr: python3 docs/gerar_fichas.py"

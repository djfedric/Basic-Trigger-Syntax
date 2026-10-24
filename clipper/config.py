import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORK = ROOT / "work"
OUTPUT = ROOT / "output"


def load():
    with open(ROOT / "config.toml", "rb") as f:
        return tomllib.load(f)

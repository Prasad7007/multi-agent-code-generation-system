import pathlib
import subprocess
from typing import Tuple

from langchain_core.tools import tool

BASE_DIR = pathlib.Path(__file__).resolve().parent
PROJECT_ROOT = (BASE_DIR / "generated_project").resolve()


def safe_path_for_project(path: str | None) -> pathlib.Path:
    normalized = "." if path is None or str(path).strip() == "" else str(path).strip()
    path_obj = pathlib.Path(normalized)
    if path_obj.is_absolute():
        raise ValueError("Absolute paths are not allowed. Use project-relative paths only.")

    p = (PROJECT_ROOT / path_obj).resolve()
    try:
        p.relative_to(PROJECT_ROOT)
    except ValueError as exc:
        raise ValueError("Path outside project root is not allowed.") from exc
    return p


@tool
def write_file(path: str, content: str) -> str:
    """Writes content to a file at the specified path within the project root."""
    try:
        p = safe_path_for_project(path)
    except ValueError as e:
        return f"ERROR: {e}"
    p.parent.mkdir(parents=True, exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        f.write(content)
    return f"WROTE:{p}"


@tool
def read_file(path: str) -> str:
    """Reads content from a file at the specified path within the project root."""
    try:
        p = safe_path_for_project(path)
    except ValueError as e:
        return f"ERROR: {e}"
    if not p.exists():
        return ""
    with open(p, "r", encoding="utf-8") as f:
        return f.read()


@tool
def get_current_directory() -> str:
    """Returns the current working directory."""
    return str(PROJECT_ROOT)


@tool
def list_files(directory: str = ".") -> str:
    """Lists all files in the specified directory within the project root."""
    try:
        p = safe_path_for_project(directory)
    except ValueError as e:
        return f"ERROR: {e}"
    if not p.is_dir():
        return f"ERROR: {p} is not a directory"
    files = [str(f.relative_to(PROJECT_ROOT)) for f in p.glob("**/*") if f.is_file()]
    return "\n".join(files) if files else "No files found."

@tool
def run_cmd(cmd: str, cwd: str = None, timeout: int = 30) -> Tuple[int, str, str]:
    """Runs a shell command in the specified directory and returns the result."""
    try:
        cwd_dir = safe_path_for_project(cwd) if cwd else PROJECT_ROOT
    except ValueError as e:
        return 1, "", f"ERROR: {e}"
    res = subprocess.run(cmd, shell=True, cwd=str(cwd_dir), capture_output=True, text=True, timeout=timeout)
    return res.returncode, res.stdout, res.stderr


def init_project_root():
    PROJECT_ROOT.mkdir(parents=True, exist_ok=True)
    return str(PROJECT_ROOT)
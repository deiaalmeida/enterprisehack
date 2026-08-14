import os
import base64
import tempfile
import zipfile
import sys
from pathlib import Path

from daytona import Daytona, DaytonaConfig
from dotenv import load_dotenv


ROOT = Path(__file__).resolve().parents[1]
SANDBOX_DIR = "/home/daytona/xrose"

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

INCLUDE_PATHS = [
    ".gitignore",
    "index.html",
    "package-lock.json",
    "package.json",
    "postcss.config.js",
    "public",
    "src",
    "tailwind.config.js",
    "tsconfig.json",
    "vite.config.ts",
]


def build_archive() -> Path:
    fd, archive_name = tempfile.mkstemp(prefix="xrose-daytona-", suffix=".zip")
    os.close(fd)
    archive_path = Path(archive_name)

    with zipfile.ZipFile(archive_path, "w", zipfile.ZIP_DEFLATED) as archive:
        for relative in INCLUDE_PATHS:
            path = ROOT / relative
            if path.is_file():
                archive.write(path, relative)
                continue

            for child in path.rglob("*"):
                if child.is_file():
                    archive.write(child, child.relative_to(ROOT).as_posix())

    return archive_path


def run_or_fail(sandbox, command: str, cwd: str | None = None, timeout: int = 600) -> None:
    print(f"$ {command}")
    response = sandbox.process.exec(command, cwd=cwd, timeout=timeout)
    if response.result:
        print(response.result)
    if response.exit_code != 0:
        raise RuntimeError(f"Command failed with exit code {response.exit_code}: {command}")


def code_run_or_fail(sandbox, code: str, timeout: int = 120) -> None:
    response = sandbox.process.code_run(code, timeout=timeout)
    if response.result:
        print(response.result)
    if response.exit_code != 0:
        raise RuntimeError(f"Code transfer failed with exit code {response.exit_code}")


def upload_archive(sandbox, archive_path: Path) -> None:
    try:
        sandbox.fs.upload_file(str(archive_path), "/home/daytona/xrose.zip")
        return
    except Exception as exc:
        print(f"Direct Daytona file upload failed, using code_run transfer fallback: {exc}")

    encoded = base64.b64encode(archive_path.read_bytes()).decode("ascii")
    chunk_size = 48_000
    code_run_or_fail(
        sandbox,
        "from pathlib import Path\nPath('/home/daytona/xrose.zip.b64').write_text('', encoding='ascii')",
    )

    total_chunks = (len(encoded) + chunk_size - 1) // chunk_size
    for index in range(total_chunks):
        chunk = encoded[index * chunk_size : (index + 1) * chunk_size]
        code_run_or_fail(
            sandbox,
            "from pathlib import Path\n"
            f"with Path('/home/daytona/xrose.zip.b64').open('a', encoding='ascii') as f:\n"
            f"    f.write({chunk!r})",
        )
        print(f"Transferred archive chunk {index + 1}/{total_chunks}")

    code_run_or_fail(
        sandbox,
        "import base64\n"
        "from pathlib import Path\n"
        "Path('/home/daytona/xrose.zip').write_bytes("
        "base64.b64decode(Path('/home/daytona/xrose.zip.b64').read_text(encoding='ascii'))"
        ")\n"
        "Path('/home/daytona/xrose.zip.b64').unlink()",
    )


def main() -> int:
    load_dotenv(ROOT / ".env")
    api_key = os.getenv("DAYTONA_API_KEY")
    if not api_key:
        print("Error: DAYTONA_API_KEY is missing")
        return 1

    archive_path = build_archive()
    daytona = Daytona(DaytonaConfig(api_key=api_key))
    sandbox = daytona.create()

    try:
        print(f"Sandbox created: {sandbox.id}")
        upload_archive(sandbox, archive_path)

        run_or_fail(sandbox, f"rm -rf {SANDBOX_DIR} && mkdir -p {SANDBOX_DIR}")
        run_or_fail(sandbox, f"unzip -q /home/daytona/xrose.zip -d {SANDBOX_DIR}")
        run_or_fail(sandbox, "node --version", cwd=SANDBOX_DIR, timeout=60)
        run_or_fail(sandbox, "npm --version", cwd=SANDBOX_DIR, timeout=60)
        run_or_fail(sandbox, "npm ci", cwd=SANDBOX_DIR, timeout=900)
        run_or_fail(sandbox, "npm test", cwd=SANDBOX_DIR, timeout=600)
        run_or_fail(sandbox, "npm run build", cwd=SANDBOX_DIR, timeout=600)
        run_or_fail(
            sandbox,
            "bash -lc 'nohup npm run dev -- --host 0.0.0.0 --port 5173 > /tmp/xrose-vite.log 2>&1 &'",
            cwd=SANDBOX_DIR,
            timeout=60,
        )

        preview = sandbox.get_preview_link(5173)
        url = getattr(preview, "url", None) or str(preview)
        print(f"Preview URL: {url}")
        print(f"Sandbox ID: {sandbox.id}")
        print("Sandbox left running for preview.")
        return 0
    finally:
        archive_path.unlink(missing_ok=True)


if __name__ == "__main__":
    raise SystemExit(main())

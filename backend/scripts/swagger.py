import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
import webbrowser
from collections.abc import Callable

DEFAULT_PORT = 8000
STARTUP_TIMEOUT_SECONDS = 30.0
POLL_SECONDS = 0.3
PROBE_TIMEOUT_SECONDS = 1.0


def build_docs_url(port: int) -> str:
    return f"http://localhost:{port}/api/docs"


def build_health_url(port: int) -> str:
    return f"http://localhost:{port}/api/health"


def wait_until_ready(
    is_ready: Callable[[], bool],
    is_aborted: Callable[[], bool],
    timeout_seconds: float = STARTUP_TIMEOUT_SECONDS,
    poll_seconds: float = POLL_SECONDS,
    sleep: Callable[[float], None] = time.sleep,
    monotonic: Callable[[], float] = time.monotonic,
) -> bool:
    deadline = monotonic() + timeout_seconds
    while monotonic() < deadline:
        if is_aborted():
            return False
        if is_ready():
            return True
        sleep(poll_seconds)
    return False


def is_backend_up(port: int) -> bool:
    try:
        with urllib.request.urlopen(build_health_url(port), timeout=PROBE_TIMEOUT_SECONDS):
            return True
    except (urllib.error.URLError, OSError):
        return False


def run_server_and_open_docs(port: int) -> int:
    command = [sys.executable, "-m", "uvicorn", "app.main:app", "--reload", "--port", str(port)]
    server = subprocess.Popen(command)
    try:
        is_ready = wait_until_ready(lambda: is_backend_up(port), lambda: server.poll() is not None)
        if is_ready:
            print(f"Swagger UI: {build_docs_url(port)}", flush=True)
            webbrowser.open(build_docs_url(port))
        return server.wait()
    except KeyboardInterrupt:
        server.terminate()
        return server.wait()


def main() -> int:
    port = int(os.environ.get("PORT", DEFAULT_PORT))
    if is_backend_up(port):
        print(f"Backend is already running. Swagger UI: {build_docs_url(port)}", flush=True)
        webbrowser.open(build_docs_url(port))
        return 0
    return run_server_and_open_docs(port)


if __name__ == "__main__":
    sys.exit(main())

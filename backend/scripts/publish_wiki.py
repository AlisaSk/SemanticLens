"""Publishes docs/wiki/*.md to the GitLab wiki repository (a separate git repo: <project>.wiki.git).

Usage: publish_wiki.py [--dry-run]

Pages are added or updated; pages that exist only in the wiki are left untouched.
"""

import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

REPOSITORY_ROOT = Path(__file__).resolve().parents[2]
SOURCE_DIRECTORY = REPOSITORY_ROOT / "docs" / "wiki"
REPOSITORY_WEB_URL = os.environ.get(
    "WIKI_REPOSITORY_URL", "https://gitlab.fel.cvut.cz/B261_BECM33MLE/enjoyers"
)
DEFAULT_BRANCH = "main"
COMMIT_MESSAGE = "Update wiki from docs/wiki"
PARENT_LINK_PATTERN = re.compile(r"\]\(\.\./([^)\s]+)\)")


def wiki_file_name(source_name: str) -> str:
    return "home.md" if source_name == "Home.md" else source_name


def build_wiki_remote(origin_url: str) -> str:
    return re.sub(r"(\.git)?$", ".wiki.git", origin_url, count=1)


def rewrite_repository_links(markdown: str, repository_web_url: str) -> str:
    """Links to files outside docs/wiki must be absolute, because the wiki has no such files."""
    prefix = f"{repository_web_url}/-/blob/{DEFAULT_BRANCH}/docs/"
    return PARENT_LINK_PATTERN.sub(lambda match: f"]({prefix}{match.group(1)})", markdown)


def sync_pages(source: Path, target: Path, repository_web_url: str) -> list[str]:
    written: list[str] = []
    for page in sorted(source.glob("*.md")):
        name = wiki_file_name(page.name)
        content = rewrite_repository_links(page.read_text(encoding="utf-8"), repository_web_url)
        (target / name).write_text(content, encoding="utf-8")
        written.append(name)
    return written


def run_git(arguments: list[str], working_directory: Path | None = None) -> str:
    result = subprocess.run(
        ["git", *arguments],
        cwd=working_directory,
        check=True,
        capture_output=True,
        text=True,
    )
    return result.stdout.strip()


def publish(dry_run: bool) -> int:
    origin = run_git(["remote", "get-url", "origin"], REPOSITORY_ROOT)
    wiki_remote = build_wiki_remote(origin)
    print(f"Wiki repository: {wiki_remote}")
    with tempfile.TemporaryDirectory() as temporary_directory:
        clone = Path(temporary_directory) / "wiki"
        run_git(["clone", wiki_remote, str(clone)])
        pages = sync_pages(SOURCE_DIRECTORY, clone, REPOSITORY_WEB_URL)
        run_git(["add", "--all"], clone)
        changes = run_git(["status", "--porcelain"], clone)
        if not changes:
            print(f"Wiki is up to date ({len(pages)} pages).")
            return 0
        print(f"Changes:\n{changes}")
        if dry_run:
            print("Dry run: nothing was committed or pushed.")
            return 0
        run_git(["commit", "--message", COMMIT_MESSAGE], clone)
        run_git(["push", "--set-upstream", "origin", "HEAD"], clone)
        print("Published.")
    return 0


def main() -> int:
    if shutil.which("git") is None:
        print("git is required", file=sys.stderr)
        return 1
    try:
        return publish(dry_run="--dry-run" in sys.argv[1:])
    except subprocess.CalledProcessError as error:
        print(f"git failed: {error.stderr.strip()}", file=sys.stderr)
        return error.returncode


if __name__ == "__main__":
    sys.exit(main())

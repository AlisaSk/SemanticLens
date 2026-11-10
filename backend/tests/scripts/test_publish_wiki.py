from pathlib import Path

import pytest

from scripts.publish_wiki import (
    build_wiki_remote,
    rewrite_repository_links,
    sync_pages,
    wiki_file_name,
)

REPOSITORY_URL = "https://gitlab.example.com/group/project"


@pytest.mark.parametrize(
    ("source_name", "expected"),
    [("Home.md", "home.md"), ("Use-Cases.md", "Use-Cases.md"), ("API.md", "API.md")],
)
def test_home_page_gets_the_name_gitlab_expects(source_name: str, expected: str) -> None:
    assert wiki_file_name(source_name) == expected


@pytest.mark.parametrize(
    ("origin", "expected"),
    [
        ("fel:group/project.git", "fel:group/project.wiki.git"),
        (
            "git@gitlab.example.com:group/project.git",
            "git@gitlab.example.com:group/project.wiki.git",
        ),
        (
            "https://gitlab.example.com/group/project.git",
            "https://gitlab.example.com/group/project.wiki.git",
        ),
        (
            "https://gitlab.example.com/group/project",
            "https://gitlab.example.com/group/project.wiki.git",
        ),
    ],
)
def test_wiki_remote_is_derived_from_the_origin(origin: str, expected: str) -> None:
    assert build_wiki_remote(origin) == expected


def test_links_to_repository_files_become_absolute() -> None:
    markdown = "See [`openapi.json`](../api/openapi.json) and [report](../report.pdf)."

    result = rewrite_repository_links(markdown, REPOSITORY_URL)

    assert result == (
        f"See [`openapi.json`]({REPOSITORY_URL}/-/blob/main/docs/api/openapi.json) "
        f"and [report]({REPOSITORY_URL}/-/blob/main/docs/report.pdf)."
    )


def test_links_between_wiki_pages_and_external_links_are_kept() -> None:
    markdown = "[Use Cases](Use-Cases) and [Task](https://taskfile.dev) and [top](#top)"

    assert rewrite_repository_links(markdown, REPOSITORY_URL) == markdown


def test_sync_writes_converted_pages_and_ignores_other_files(tmp_path: Path) -> None:
    source = tmp_path / "source"
    target = tmp_path / "target"
    source.mkdir()
    target.mkdir()
    (source / "Home.md").write_text("# Home\n[api](../api/openapi.json)\n")
    (source / "Team.md").write_text("# Team\n")
    (source / "notes.txt").write_text("not a page")

    written = sync_pages(source, target, REPOSITORY_URL)

    assert sorted(written) == ["Team.md", "home.md"]
    assert (target / "Team.md").read_text() == "# Team\n"
    assert f"{REPOSITORY_URL}/-/blob/main/docs/api/openapi.json" in (target / "home.md").read_text()
    assert not (target / "notes.txt").exists()


def test_sync_keeps_pages_that_exist_only_in_the_wiki(tmp_path: Path) -> None:
    source = tmp_path / "source"
    target = tmp_path / "target"
    source.mkdir()
    target.mkdir()
    (source / "Team.md").write_text("# Team\n")
    (target / "Written-In-Browser.md").write_text("keep me")

    sync_pages(source, target, REPOSITORY_URL)

    assert (target / "Written-In-Browser.md").read_text() == "keep me"

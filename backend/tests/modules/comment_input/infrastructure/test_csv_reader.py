import pytest

from app.modules.comment_input.domain.errors import (
    EmptyBatchError,
    EmptyCommentRowsError,
    InvalidCsvError,
    MissingColumnError,
    TooManyCommentsError,
)
from app.modules.comment_input.infrastructure.csv_reader import CsvCommentBatchReader

reader = CsvCommentBatchReader()


def test_reads_comment_text_column() -> None:
    batch = reader.read(b"id,comment_text\n1,hello\n2,world\n")

    assert batch.comments == ("hello", "world")


def test_ignores_other_columns_and_column_order() -> None:
    batch = reader.read(b"comment_text,author\nnice video,anna\n")

    assert batch.comments == ("nice video",)


def test_supports_quoted_multiline_comments() -> None:
    batch = reader.read(b'comment_text\n"line one\nline two, with comma"\n')

    assert batch.comments == ("line one\nline two, with comma",)


def test_supports_utf8_bom_and_windows_line_endings() -> None:
    batch = reader.read("﻿comment_text\r\nprivet\r\n".encode())

    assert batch.comments == ("privet",)


def test_missing_column_reports_found_columns() -> None:
    with pytest.raises(MissingColumnError) as error:
        reader.read(b"id,text\n1,hello\n")

    assert error.value.details == {"expected": "comment_text", "found": ["id", "text"]}


def test_header_only_file_is_an_empty_batch() -> None:
    with pytest.raises(EmptyBatchError):
        reader.read(b"comment_text\n")


def test_empty_file_is_invalid_csv() -> None:
    with pytest.raises(InvalidCsvError):
        reader.read(b"")


def test_binary_content_is_invalid_csv() -> None:
    with pytest.raises(InvalidCsvError):
        reader.read(b"\x89PNG\r\n\x1a\n\xff\xfe\x00")


def test_blank_comment_cells_are_reported_by_row() -> None:
    with pytest.raises(EmptyCommentRowsError) as error:
        reader.read(b"id,comment_text\n1,ok\n2,\n3,   \n")

    assert error.value.details == {"rows": [2, 3]}


def test_rows_shorter_than_header_count_as_empty_comments() -> None:
    with pytest.raises(EmptyCommentRowsError) as error:
        reader.read(b"id,comment_text\n1,ok\n2\n")

    assert error.value.details == {"rows": [2]}


def test_too_many_rows_are_rejected() -> None:
    content = b"comment_text\n" + b"text\n" * 1001

    with pytest.raises(TooManyCommentsError):
        reader.read(content)

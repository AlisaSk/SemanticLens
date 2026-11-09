import csv
import io

from app.modules.comment_input.domain.entities import CommentBatch
from app.modules.comment_input.domain.errors import InvalidCsvError, MissingColumnError
from app.modules.comment_input.domain.rules import COMMENT_COLUMN_NAME


class CsvCommentBatchReader:
    """Reads the `comment_text` column of a UTF-8 CSV file into a validated batch."""

    def read(self, content: bytes) -> CommentBatch:
        text = self._decode(content)
        rows = self._parse_rows(text)
        return CommentBatch.from_texts(row.get(COMMENT_COLUMN_NAME) or "" for row in rows)

    def _decode(self, content: bytes) -> str:
        if not content.strip():
            raise InvalidCsvError("the file is empty")
        try:
            return content.decode("utf-8-sig")
        except UnicodeDecodeError as error:
            raise InvalidCsvError("the file is not valid UTF-8 text") from error

    def _parse_rows(self, text: str) -> list[dict[str, str | None]]:
        reader = csv.DictReader(io.StringIO(text, newline=""))
        try:
            columns = reader.fieldnames or []
            if COMMENT_COLUMN_NAME not in columns:
                raise MissingColumnError(columns)
            return list(reader)
        except csv.Error as error:
            raise InvalidCsvError(str(error)) from error

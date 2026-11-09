from app.modules.comment_input.domain.ports import CommentBatchReader
from app.modules.toxicity.application.prediction import ToxicityModelRegistry, analyze_texts
from app.modules.toxicity.domain.entities import BatchAnalysisResult, ToxicityModelKind


class AnalyzeBatchUseCase:
    def __init__(self, registry: ToxicityModelRegistry, reader: CommentBatchReader) -> None:
        self._registry = registry
        self._reader = reader

    def execute(
        self, csv_content: bytes, requested_model: ToxicityModelKind | None = None
    ) -> BatchAnalysisResult:
        batch = self._reader.read(csv_content)
        kind, model = self._registry.resolve(requested_model)
        analyses = analyze_texts(model, batch.comments)
        return BatchAnalysisResult(model=kind, analyses=analyses)

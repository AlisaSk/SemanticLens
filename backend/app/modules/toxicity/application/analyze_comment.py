from app.modules.comment_input.domain.entities import ensure_comment_text
from app.modules.toxicity.application.prediction import ToxicityModelRegistry, analyze_texts
from app.modules.toxicity.domain.entities import CommentAnalysisResult, ToxicityModelKind


class AnalyzeCommentUseCase:
    def __init__(self, registry: ToxicityModelRegistry) -> None:
        self._registry = registry

    def execute(
        self, text: str, requested_model: ToxicityModelKind | None = None
    ) -> CommentAnalysisResult:
        ensure_comment_text(text)
        kind, model = self._registry.resolve(requested_model)
        (analysis,) = analyze_texts(model, [text])
        return CommentAnalysisResult(model=kind, analysis=analysis)

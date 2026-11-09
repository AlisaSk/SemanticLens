from app.modules.toxicity.domain.entities import (
    BatchAnalysisResult,
    CommentAnalysis,
    CommentAnalysisResult,
    ToxicityCategory,
)
from app.modules.toxicity.presentation.schemas import (
    AnalyzeBatchResponse,
    AnalyzeCommentResponse,
    BatchRowSchema,
    CommentAnalysisSchema,
    ToxicityScoresSchema,
)


def to_analysis_schema(analysis: CommentAnalysis) -> CommentAnalysisSchema:
    scores = ToxicityScoresSchema(
        **{category.value: analysis.scores.score_of(category) for category in ToxicityCategory}
    )
    return CommentAnalysisSchema(
        text=analysis.text,
        is_toxic=analysis.is_toxic,
        overall_score=analysis.scores.overall,
        scores=scores,
    )


def to_comment_response(result: CommentAnalysisResult) -> AnalyzeCommentResponse:
    return AnalyzeCommentResponse(model=result.model, analysis=to_analysis_schema(result.analysis))


def to_batch_response(result: BatchAnalysisResult) -> AnalyzeBatchResponse:
    rows = [
        BatchRowSchema(row=row, **to_analysis_schema(analysis).model_dump())
        for row, analysis in enumerate(result.analyses, start=1)
    ]
    return AnalyzeBatchResponse(
        model=result.model, total=len(rows), toxic_count=result.toxic_count, results=rows
    )

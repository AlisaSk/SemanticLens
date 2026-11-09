from pydantic import BaseModel, Field

from app.modules.toxicity.domain.entities import ToxicityModelKind


class ToxicityScoresSchema(BaseModel):
    toxic: float = Field(ge=0, le=1)
    severe_toxic: float = Field(ge=0, le=1)
    obscene: float = Field(ge=0, le=1)
    threat: float = Field(ge=0, le=1)
    insult: float = Field(ge=0, le=1)
    identity_hate: float = Field(ge=0, le=1)


class CommentAnalysisSchema(BaseModel):
    text: str
    is_toxic: bool = Field(description="True when the highest category score is at least 0.5.")
    overall_score: float = Field(ge=0, le=1, description="Highest score across all categories.")
    scores: ToxicityScoresSchema


class BatchRowSchema(CommentAnalysisSchema):
    row: int = Field(ge=1, description="1-based row number of the comment, header excluded.")


class AnalyzeCommentRequest(BaseModel):
    text: str = Field(description="Comment to check.", examples=["You are such an idiot!"])
    model: ToxicityModelKind | None = Field(
        default=None, description="Model to use. The server default is used when omitted."
    )


class AnalyzeCommentResponse(BaseModel):
    model: ToxicityModelKind
    analysis: CommentAnalysisSchema


class AnalyzeBatchResponse(BaseModel):
    model: ToxicityModelKind
    total: int = Field(ge=1, description="Number of analyzed comments.")
    toxic_count: int = Field(ge=0)
    results: list[BatchRowSchema]

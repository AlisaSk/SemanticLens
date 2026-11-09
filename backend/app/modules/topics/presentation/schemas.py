from pydantic import BaseModel, Field

from app.modules.topics.domain.entities import TopicModelKind


class TopicSchema(BaseModel):
    id: int
    label: str
    keywords: list[str]
    comment_count: int = Field(ge=1)
    share: float = Field(ge=0, le=1, description="Fraction of all comments in this topic.")


class TopicPointSchema(BaseModel):
    row: int = Field(ge=1, description="1-based row number of the comment, header excluded.")
    text: str
    topic_id: int
    x: float = Field(description="Horizontal position on the 2D map.")
    y: float = Field(description="Vertical position on the 2D map.")


class DiscoverTopicsResponse(BaseModel):
    model: TopicModelKind
    total: int = Field(ge=1, description="Number of comments placed on the map.")
    topics: list[TopicSchema]
    points: list[TopicPointSchema]

import hashlib
import re
from collections.abc import Sequence

from app.modules.toxicity.domain.entities import ToxicityCategory, ToxicityScores

KEYWORD_SCORE = 0.9
EXTRA_KEYWORD_BONUS = 0.03
BACKGROUND_SCORE_CEILING = 0.08

KEYWORDS: dict[ToxicityCategory, frozenset[str]] = {
    ToxicityCategory.TOXIC: frozenset(
        {"idiot", "stupid", "moron", "dumb", "trash", "garbage", "shut", "loser", "hate"}
    ),
    ToxicityCategory.SEVERE_TOXIC: frozenset({"die", "disgusting", "worthless", "scum"}),
    ToxicityCategory.OBSCENE: frozenset({"damn", "hell", "crap", "shit", "fuck", "ass"}),
    ToxicityCategory.THREAT: frozenset({"kill", "murder", "hurt", "destroy", "beat"}),
    ToxicityCategory.INSULT: frozenset({"idiot", "stupid", "moron", "dumb", "loser", "ugly"}),
    ToxicityCategory.IDENTITY_HATE: frozenset({"racist", "nazi", "bigot", "subhuman"}),
}

WORD_PATTERN = re.compile(r"[a-z']+")


class MockToxicityModel:
    """Deterministic keyword-based stand-in used for the demo until real models are wired in."""

    def predict(self, texts: Sequence[str]) -> list[ToxicityScores]:
        return [self._score_text(text) for text in texts]

    def _score_text(self, text: str) -> ToxicityScores:
        words = WORD_PATTERN.findall(text.lower())
        return ToxicityScores(
            {category: self._score_category(category, words, text) for category in ToxicityCategory}
        )

    def _score_category(self, category: ToxicityCategory, words: list[str], text: str) -> float:
        hits = sum(1 for word in words if word in KEYWORDS[category])
        if hits == 0:
            return self._background_score(category, text)
        return min(1.0, KEYWORD_SCORE + EXTRA_KEYWORD_BONUS * (hits - 1))

    def _background_score(self, category: ToxicityCategory, text: str) -> float:
        digest = hashlib.sha256(f"{category}:{text}".encode()).digest()
        return round(digest[0] / 255 * BACKGROUND_SCORE_CEILING, 4)

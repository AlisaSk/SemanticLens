import hashlib
from collections.abc import Sequence

from app.modules.toxicity.domain.entities import ToxicityCategory, ToxicityScores
from app.modules.toxicity.infrastructure.models.keyword_matcher import KeywordMatcher

KEYWORD_SCORE = 0.9
EXTRA_KEYWORD_BONUS = 0.03
BACKGROUND_SCORE_CEILING = 0.08

KEYWORDS: dict[ToxicityCategory, tuple[str, ...]] = {
    ToxicityCategory.TOXIC: (
        "idiot",
        "stupid",
        "moron",
        "dumb",
        "trash",
        "garbage",
        "shut",
        "loser",
        "hate",
    ),
    ToxicityCategory.SEVERE_TOXIC: ("die", "disgusting", "worthless", "scum"),
    ToxicityCategory.OBSCENE: (
        "damn",
        "dmn",
        "hell",
        "crap",
        "shit",
        "sht",
        "fuck",
        "fck",
        "fuk",
        "ass",
        "asshole",
        "bitch",
        "btch",
        "piss",
    ),
    ToxicityCategory.THREAT: ("kill", "murder", "hurt", "destroy", "beat"),
    ToxicityCategory.INSULT: ("idiot", "stupid", "moron", "dumb", "loser", "ugly", "bastard"),
    ToxicityCategory.IDENTITY_HATE: ("racist", "nazi", "bigot", "subhuman"),
}

MATCHERS: dict[ToxicityCategory, KeywordMatcher] = {
    category: KeywordMatcher(words) for category, words in KEYWORDS.items()
}


class MockToxicityModel:
    """Deterministic keyword-based stand-in used for the demo until real models are wired in."""

    def predict(self, texts: Sequence[str]) -> list[ToxicityScores]:
        return [self._score_text(text) for text in texts]

    def _score_text(self, text: str) -> ToxicityScores:
        return ToxicityScores(
            {category: self._score_category(category, text) for category in ToxicityCategory}
        )

    def _score_category(self, category: ToxicityCategory, text: str) -> float:
        hits = MATCHERS[category].count_matches(text)
        if hits == 0:
            return self._background_score(category, text)
        return min(1.0, KEYWORD_SCORE + EXTRA_KEYWORD_BONUS * (hits - 1))

    def _background_score(self, category: ToxicityCategory, text: str) -> float:
        digest = hashlib.sha256(f"{category}:{text}".encode()).digest()
        return round(digest[0] / 255 * BACKGROUND_SCORE_CEILING, 4)

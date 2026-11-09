import re
from collections.abc import Iterable

MASK_CHARACTERS = "*#%&"
LEET_ALTERNATIVES: dict[str, str] = {
    "a": "@4",
    "b": "8",
    "e": "3",
    "i": "1!|",
    "l": "1|",
    "o": "0",
    "s": "$5",
    "t": "7",
    "u": "v",
}
MAX_LETTER_REPEAT = 3
LETTER_SEPARATOR = r"[.\-_]?"
WORD_SUFFIX = r"(?:s|es|ing|er|ers)?"
WORD_START = r"(?<![a-z0-9])"
WORD_END = r"(?![a-z0-9])"
LOWERCASE_WORD = re.compile(r"[a-z]+")


class KeywordMatcher:
    """Counts keyword occurrences, including popular obfuscations such as f*ck, sh!t or 1d10t.

    Every letter of a keyword may appear as itself (repeated up to a few times), as a leet
    substitute, or as one mask character. Letters may be separated by `.`, `-` or `_`.
    Whole words only; a match made only of mask characters is ignored.
    """

    def __init__(self, keywords: Iterable[str]) -> None:
        words = sorted(set(keywords), key=len, reverse=True)
        for word in words:
            if not LOWERCASE_WORD.fullmatch(word):
                raise ValueError(f"Keyword must contain only lowercase letters: {word!r}")
        self._pattern = self._compile(words)

    def count_matches(self, text: str) -> int:
        if self._pattern is None:
            return 0
        matches = self._pattern.finditer(text.lower())
        return sum(1 for match in matches if not self._is_only_masks(match.group()))

    def _compile(self, words: list[str]) -> re.Pattern[str] | None:
        if not words:
            return None
        alternatives = "|".join(self._build_word_pattern(word) for word in words)
        return re.compile(f"{WORD_START}(?:{alternatives}){WORD_SUFFIX}{WORD_END}")

    def _build_word_pattern(self, word: str) -> str:
        return LETTER_SEPARATOR.join(self._build_letter_pattern(letter) for letter in word)

    def _build_letter_pattern(self, letter: str) -> str:
        spellings = re.escape(letter + LEET_ALTERNATIVES.get(letter, ""))
        masks = re.escape(MASK_CHARACTERS)
        return f"(?:[{spellings}]{{1,{MAX_LETTER_REPEAT}}}|[{masks}])"

    def _is_only_masks(self, matched_text: str) -> bool:
        return all(character in MASK_CHARACTERS for character in matched_text)

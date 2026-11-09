import time

import pytest

from app.modules.toxicity.infrastructure.models.keyword_matcher import KeywordMatcher


@pytest.mark.parametrize(
    "text",
    [
        "fuck",
        "FUCK",
        "f*ck",
        "f**k",
        "f***",
        "f#ck",
        "f%ck",
        "fvck",
        "fuuuck",
        "f.u.c.k",
        "f-u-c-k",
        "f_u_c_k",
        "what the f*cking hell",
        "you f*cker",
        "(f*ck)",
        "f*ck!!!",
    ],
)
def test_matches_obfuscated_variants_of_a_keyword(text: str) -> None:
    assert KeywordMatcher(["fuck"]).count_matches(text) == 1


@pytest.mark.parametrize(
    ("keyword", "text"),
    [
        ("shit", "sh!t"),
        ("shit", "sh1t"),
        ("shit", "$hit"),
        ("shit", "$h!t"),
        ("shit", "5h1t"),
        ("ass", "a$$"),
        ("ass", "@ss"),
        ("ass", "@$$"),
        ("ass", "a**"),
        ("idiot", "1d10t"),
        ("idiot", "!d!0t"),
        ("idiot", "id*ot"),
        ("idiot", "idi*t"),
        ("kill", "k1ll"),
        ("kill", "k!ll"),
        ("kill", "k*ll"),
        ("kill", "killing"),
        ("stupid", "st*pid"),
        ("stupid", "stup!d"),
        ("moron", "m0ron"),
        ("moron", "m0r0n"),
        ("damn", "d@mn"),
        ("damn", "d*mn"),
        ("fck", "f*k"),
    ],
)
def test_matches_leet_and_masked_spellings(keyword: str, text: str) -> None:
    assert KeywordMatcher([keyword]).count_matches(text) == 1


@pytest.mark.parametrize(
    "text",
    ["hello", "fun", "luck", "duck", "fact", "truck", "fac*", "f", "fu", "***", "****", "!!!", ""],
)
def test_ignores_text_that_is_not_the_keyword(text: str) -> None:
    assert KeywordMatcher(["fuck"]).count_matches(text) == 0


@pytest.mark.parametrize(
    "text",
    ["pass", "class", "bass", "grass", "assets", "assess", "massive", "a s s", "a ** b", "a**2"],
)
def test_requires_whole_words(text: str) -> None:
    assert KeywordMatcher(["ass"]).count_matches(text) == 0


@pytest.mark.parametrize("text", ["diet", "soldier", "died", "audience"])
def test_short_keyword_does_not_match_inside_other_words(text: str) -> None:
    assert KeywordMatcher(["die"]).count_matches(text) == 0


def test_hyphen_does_not_hide_a_whole_word() -> None:
    assert KeywordMatcher(["die"]).count_matches("die-hard fan of die") == 2


def test_counts_every_occurrence_across_keywords() -> None:
    matcher = KeywordMatcher(["fuck", "shit", "ass"])

    assert matcher.count_matches("f*ck this sh!t, a$$ and more shit") == 4


def test_prefers_the_longer_keyword_on_the_same_word() -> None:
    assert KeywordMatcher(["ass", "asshole"]).count_matches("you @sshole") == 1


def test_matching_is_case_insensitive() -> None:
    assert KeywordMatcher(["idiot"]).count_matches("ID*OT and Idiot") == 2


def test_rejects_keywords_that_are_not_lowercase_letters() -> None:
    with pytest.raises(ValueError, match="lowercase letters"):
        KeywordMatcher(["f*ck"])


def test_matcher_without_keywords_matches_nothing() -> None:
    assert KeywordMatcher([]).count_matches("anything f*ck") == 0


def test_long_masked_input_is_matched_in_reasonable_time() -> None:
    matcher = KeywordMatcher(["motherfucker", "fuck", "shit"])
    hostile_text = "m" + "*" * 5000 + "a " + "f" + "*" * 5000 + "x"

    started = time.perf_counter()
    matcher.count_matches(hostile_text)

    assert time.perf_counter() - started < 1.0

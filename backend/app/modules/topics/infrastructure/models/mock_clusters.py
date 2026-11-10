import re
from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class MockCluster:
    label: str
    keywords: tuple[str, ...]
    center_x: float
    center_y: float
    trigger_pattern: re.Pattern[str]

    def count_triggers(self, lowercase_text: str) -> int:
        return len(self.trigger_pattern.findall(lowercase_text))


def _compile_triggers(*fragments: str) -> re.Pattern[str]:
    """Fragments match from the start of a word; end a fragment with \\b to require a whole word."""
    return re.compile(r"(?<![a-z0-9])(?:" + "|".join(fragments) + ")")


# Positions follow the UI concept: top-left, top-right, bottom-left, bottom-right.
CLUSTERS = (
    MockCluster(
        label="Video Quality",
        keywords=("camera", "sound", "editing"),
        center_x=-0.5,
        center_y=0.5,
        trigger_pattern=_compile_triggers(
            "camera",
            "audio",
            r"sound\b",
            "soundtrack",
            "edit",
            "resolution",
            "4k",
            "1080p",
            "lighting",
            "footage",
            "microphone",
            r"mic\b",
            "visuals",
            "color grad",
            "cinematograph",
            "blurry",
            "transition",
            "slow motion",
            "stabiliz",
            "lens",
            r"fps\b",
            "bitrate",
        ),
    ),
    MockCluster(
        label="Price Discussion",
        keywords=("price", "value", "cost"),
        center_x=0.5,
        center_y=0.5,
        trigger_pattern=_compile_triggers(
            "pric",
            "overpric",
            "cost",
            "expensive",
            "cheap",
            "worth",
            "money",
            "afford",
            "discount",
            r"deals?\b",
            "budget",
            r"\$\d",
            "dollar",
            r"sales?\b",
            "pay",
            "paid",
            "subscription",
            "value",
            "bucks",
            "refund",
        ),
    ),
    MockCluster(
        label="Negative Reactions",
        keywords=("criticism", "complaint", "bad"),
        center_x=-0.5,
        center_y=-0.5,
        trigger_pattern=_compile_triggers(
            "terrible",
            "awful",
            "hate",
            "worst",
            "disappoint",
            "boring",
            "waste",
            "annoying",
            "complain",
            "cringe",
            "trash",
            "unwatchable",
            "garbage",
            "clickbait",
            "dislike",
            "ridiculous",
            "useless",
            "horrible",
            "pathetic",
            "suck",
            r"lame\b",
            "not funny",
        ),
    ),
    MockCluster(
        label="Content Feedback",
        keywords=("suggestion", "request", "idea"),
        center_x=0.5,
        center_y=-0.5,
        trigger_pattern=_compile_triggers(
            "please",
            "suggest",
            "would love",
            "could you",
            "can you",
            "request",
            "next video",
            "idea",
            "tutorial",
            r"make a\b",
            "part 2",
            "more of",
            "cover",
            "review of",
            r"do a\b",
            "topic",
            "collab",
        ),
    ),
)

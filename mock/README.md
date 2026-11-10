# Mock files

Shared sample files for demos and tests. Upload them in the app or send them to the API.

## topic_comments_100.csv

100 YouTube-style comments for topic discovery (UC-3), 25 in each of 4 groups.

| Column | Used by the API | Meaning |
|--------|-----------------|---------|
| `id` | no | Row id |
| `comment_text` | yes | The comment (the only column the backend reads) |
| `expected_topic` | no | Ground truth: `Video Quality`, `Price Discussion`, `Negative Reactions` or `Content Feedback` |

The rows are shuffled across the groups. The mock topic model reproduces `expected_topic` exactly (a backend test checks this), so the demo map shows the four groups. A trained model will cluster the comments on its own; `expected_topic` can then be used to check how close it gets.

The same file works for toxicity batch analysis, since it has a `comment_text` column.

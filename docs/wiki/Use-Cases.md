# Use Cases

Online platforms receive large numbers of comments every day. Some contain toxic language, and reviewing them manually takes time. It can also be difficult to understand the main topics in thousands of comments.

SemanticLens lets users analyze individual comments or upload CSV files and explore the results through a simple interface.

## Non-functional requirements

| ID | Requirement |
|----|-------------|
| NFR-1 | The interface is easy to understand without ML knowledge. Results and error messages use plain language. |
| NFR-2 | Checking one comment is fast, and CSV files with up to 1,000 comments are supported. |
| NFR-3 | Model training and evaluation can be repeated with the same code, data splits and settings. |

## Functional requirements

The MVP covers FR-1 to FR-7. Topic discovery (FR-8) is planned for the next stage.

| ID | Name | Description |
|----|------|-------------|
| FR-1 | Single comment | Users can enter a comment and check it for toxicity. |
| FR-2 | CSV upload | Users can upload a CSV file with comments in a `comment_text` column. |
| FR-3 | Input checks | The backend rejects empty comments, invalid CSV files, missing columns, empty comment rows and files with more than 1,000 comments. The app explains what needs to be fixed. |
| FR-4 | Toxicity scores | Each comment gets a score for six categories: toxic, severe toxic, obscene, threat, insult and identity hate. |
| FR-5 | Results | Users see each comment next to its scores. Results for an uploaded file appear in a table. |
| FR-6 | Download | Users can download batch results as a CSV file with the original comments and their scores. |
| FR-7 | Loading and errors | The app shows when analysis is running. If it fails, the app shows an error and lets the user try again. |
| FR-8 | Topic discovery | Users upload comments and explore groups on an interactive 2D map. Selecting a group or point shows the related comments. |

## UC-1 Single Comment Analysis

Related requirements: FR-1, FR-3, FR-4, FR-5, FR-7.

1. The user enters a comment and clicks **Analyze**.
2. The app shows that analysis is running. The backend checks the text and runs the model.
3. The user sees the comment and scores for all six toxicity categories.

**Alternative flows**

- The comment is empty: the app asks the user to enter text.
- Analysis fails: the app shows an error and lets the user try again.

API: `POST /api/toxicity/analyze`

## UC-2 Batch Analysis

Related requirements: FR-2, FR-3, FR-4, FR-5, FR-6, FR-7.

1. The user opens batch analysis. The page explains the CSV format and the 1,000-comment limit.
2. The user selects a file and clicks **Analyze**.
3. The backend checks the file and analyzes the comments. The app shows that analysis is running.
4. The user reviews the results in a table and downloads them as a CSV file.

**Alternative flows**

- The file has a problem: the app explains what to fix, for example a missing `comment_text` column, empty rows, or more than 1,000 comments.
- Analysis fails: the user can try again.

API: `POST /api/toxicity/batch`. The CSV download is built in the browser from the displayed results.

## UC-3 Topic Discovery Extension

Related requirements: FR-2, FR-3, FR-7, FR-8.

1. The user opens topic discovery and uploads a CSV file.
2. The backend checks the file using the same rules as batch analysis.
3. The model groups similar comments, and the app shows them on a 2D map.
4. The user selects a group or point to read the related comments.

**Alternative flows**

- The file is invalid: the app explains what to fix.
- The model cannot produce usable groups: the app tells the user.

API: `POST /api/topics/discover`

Demo file: [`mock/topic_comments_100.csv`](https://gitlab.fel.cvut.cz/B261_BECM33MLE/enjoyers/-/blob/main/mock/topic_comments_100.csv) (100 comments in 4 groups). In the app, selecting a topic card or a point on the map shows the comments of that topic.

## Implementation status

| Use case | Backend | Frontend |
|----------|---------|----------|
| UC-1 | Mock model | Done |
| UC-2 | Mock model | Done |
| UC-3 | Mock model | Done (demo on mock data) |

Real models (TF-IDF + Logistic Regression for toxicity, Sentence Transformers + K-Means for topics) replace the mocks in the second stage.

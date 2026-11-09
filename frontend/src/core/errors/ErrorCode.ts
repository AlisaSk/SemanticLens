export enum ErrorCode {
  EmptyComment = 'empty_comment',
  EmptyBatch = 'empty_batch',
  EmptyCommentRows = 'empty_comment_rows',
  TooManyComments = 'too_many_comments',
  InvalidCsv = 'invalid_csv',
  MissingColumn = 'missing_column',
  ModelNotAvailable = 'model_not_available',
  AnalysisFailed = 'analysis_failed',
  NoUsableTopics = 'no_usable_topics',
  RequestValidationFailed = 'request_validation_failed',
  NotFound = 'not_found',
  InternalError = 'internal_error',
  // Raised on the client only
  NetworkError = 'network_error',
  InvalidFile = 'invalid_file',
  UnexpectedResponse = 'unexpected_response',
}

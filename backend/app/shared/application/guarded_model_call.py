from collections.abc import Callable

from app.shared.domain.errors import AnalysisFailedError, DomainError


def guarded_model_call[Result](call: Callable[[], Result]) -> Result:
    """Lets domain errors through and turns any other model failure into AnalysisFailedError."""
    try:
        return call()
    except DomainError:
        raise
    except Exception as error:
        raise AnalysisFailedError(f"{type(error).__name__}: {error}") from error

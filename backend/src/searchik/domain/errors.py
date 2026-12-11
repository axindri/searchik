class DomainError(Exception):
    """Base domain/application error."""


class NotFoundError(DomainError):
    pass


class ConflictError(DomainError):
    pass


class ValidationError(DomainError):
    pass


class AuthError(DomainError):
    pass


class SearchError(DomainError):
    pass


class NotifyError(DomainError):
    pass

"""Domain exception hierarchy and FastAPI exception handlers."""

import logging

from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse

logger = logging.getLogger("traceforge.exceptions")


class TraceforgeError(Exception):
    """Base application exception with safe HTTP status and machine-readable code."""

    def __init__(
        self,
        message: str,
        *,
        code: str = "traceforge_error",
        status_code: int = status.HTTP_500_INTERNAL_SERVER_ERROR,
    ) -> None:
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code


class ConfigurationError(TraceforgeError):
    def __init__(self, message: str) -> None:
        super().__init__(
            message,
            code="configuration_error",
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


class ResourceNotFoundError(TraceforgeError):
    def __init__(self, message: str) -> None:
        super().__init__(
            message,
            code="resource_not_found",
            status_code=status.HTTP_404_NOT_FOUND,
        )


class ValidationDomainError(TraceforgeError):
    def __init__(self, message: str) -> None:
        super().__init__(
            message,
            code="validation_error",
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        )


def register_exception_handlers(app: FastAPI) -> None:
    """Attach safe, consistent JSON error handlers without leaking internal traces."""

    @app.exception_handler(TraceforgeError)
    async def handle_traceforge_error(request: Request, exc: TraceforgeError) -> JSONResponse:
        logger.warning(
            "Domain error on %s %s: %s",
            request.method,
            request.url.path,
            exc.code,
        )
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "error": {
                    "code": exc.code,
                    "message": exc.message,
                }
            },
        )

    @app.exception_handler(Exception)
    async def handle_unexpected_error(request: Request, _exc: Exception) -> JSONResponse:
        logger.exception("Unhandled error on %s %s", request.method, request.url.path)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "error": {
                    "code": "internal_server_error",
                    "message": "An unexpected server error occurred.",
                }
            },
        )

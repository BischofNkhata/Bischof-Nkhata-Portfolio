from .auth import router as auth_router
from .contact import router as contact_router
from .labs import router as labs_router
from .projects import router as projects_router
from .stats import router as stats_router

__all__ = [
    "auth_router",
    "projects_router",
    "labs_router",
    "contact_router",
    "stats_router",
]

import sys
import os
from fastapi import (
    FastAPI,
)
from contextlib import (
    asynccontextmanager,
)
from typing import (
    AsyncGenerator,
)
from app.api.router import (
    api_router,
)
from app.db.session import (
    create_db_session,
)

project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(project_root)

print("Starting the FastAPI application...")


@asynccontextmanager
async def lifespan(
    app: FastAPI,
) -> AsyncGenerator[
    None,
    None,
]:
    """Manage the lifespan of the application.

    Args:
        app (FastAPI): The application instance.

    Returns:
        AsyncGenerator[None, None]: An asynchronous generator yielding
                                    control to the application.
    """
    # Startup: Initialize database connection
    app.state.db = create_db_session("app.db")
    print("Database connection established")

    # Yield control to the application
    yield

    # Shutdown: Close database connection
    app.state.db.close()
    print("Database connection closed")


app = FastAPI(
    title="Transactions API",
    version="1.2.0",
    description="Transactions API for the Web Engineering project.",
    lifespan=lifespan,
)


app.include_router(
    api_router,
    prefix="/api",
)

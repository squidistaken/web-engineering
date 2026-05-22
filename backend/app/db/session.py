from .base import (
    SQLiteDatabase,
)


def create_db_session(
    db_path: str,
) -> SQLiteDatabase:
    """Create the database session.

    Args:
        db_path (str): The path to the database.

    Returns:
        SQLiteDatabase: The initialiased database session.
    """
    return SQLiteDatabase(db_path)

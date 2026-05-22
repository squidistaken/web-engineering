from ..db.base import (
    SQLiteDatabase,
)
from abc import (
    ABC,
)


class BaseController(ABC):
    """Abstract Base Class (ABC) for a CRUD controller."""

    def __init__(
        self,
        db: SQLiteDatabase,
        table: str,
    ) -> None:
        """Initialise the controller, storing the table, and database to
        utilise.

        Args:
            table(str): The table to use.
            db (SQLiteDatabase): The database to use.
        """
        self.db = db
        self.table = table

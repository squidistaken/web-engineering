from .base import (
    BaseController,
)
from ..db.base import (
    SQLiteDatabase,
)
from typing import (
    List,
    Dict,
    Any,
)


class ClientController(BaseController):
    """Class for a CRUD controller for clients."""

    def __init__(
        self,
        db: SQLiteDatabase,
        table: str = "transactions",
    ) -> None:
        """Initialise the controller, storing the table and database to
        utilise.

        Args:
            db (SQLiteDatabase): The database to use.
            table (str): The table to use. Defaults to "transactions".
        """
        super().__init__(
            db,
            table,
        )

    def _get_client_transactions(
        self,
        client_id: int,
        parameters: Dict[
            str,
            Any,
        ],
    ) -> List[
        Dict[
            str,
            Any,
        ]
    ]:
        """Get the transactions for a specific client.

        Args:
            client_id (int): The client ID.
            parameters (Dict[str, Any]): The query parameters.

        Returns:
            List[Dict[str, Any]]: A list of transactions for a specific client.
        """
        query_parameters = {"client_id": client_id}

        query_parameters.update(parameters)

        return self.db.get_data(
            self.table,
            query_parameters,
        )

    def _delete_client_transactions(
        self,
        client_id: int,
        parameters: Dict[
            str,
            Any,
        ],
    ) -> None:
        """Delete all transactions for a specific client.

        Args:
            client_id (int): The client ID.
            parameters (Dict[str, Any]): The query parameters.
        """
        query_parameters = {"client_id": client_id}

        query_parameters.update(parameters)

        self.db.delete_data(
            self.table,
            query_parameters,
        )

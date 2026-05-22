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


class MerchantController(BaseController):
    """Class for a CRUD controller for merchants."""

    def __init__(
        self,
        db: SQLiteDatabase,
        table: str = "merchants",
    ) -> None:
        """Initialise the controller, storing the table and database to
        utilise.

        Args:
            db (SQLiteDatabase): The database to use.
            table (str): The table to use. Defaults to "merchants".
        """
        super().__init__(
            db,
            table,
        )

    def _get_merchant_by_id(
        self,
        merchant_id: int,
    ) -> List[
        Dict[
            str,
            Any,
        ]
    ]:
        """Get the merchant by merchant ID.

        Args:
            merchant_id (int): The merchant ID.

        Returns:
            List[Dict[str, Any]]: A merchant as a list with one item.
        """
        parameters = {"merchant_id": merchant_id}
        result = self.db.get_data(
            self.table,
            parameters,
        )

        if result == []:
            return [
                {
                    "merchant_id": merchant_id,
                    "merchant_city": None,
                    "merchant_state": None,
                    "zip": None,
                    "mcc": 0,
                    "online": True,
                }
            ]

        return result

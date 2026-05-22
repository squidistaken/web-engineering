from .base import (
    BaseController,
)
from typing import (
    Dict,
    Any,
    List,
)
from ..schemas.transaction import (
    TransactionCreate,
    TransactionUpdate,
)
from datetime import (
    datetime,
)
import sqlite3


class TransactionController(BaseController):
    """Class for a CRUD controller for transactions."""

    def __init__(
        self,
        db,
        table: str = "transactions",
    ):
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

    def _get_transactions(
        self,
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
        """Get all transactions.

        Args:
            parameters (Dict[str, Any]): The parameters needed for executing
                                         the request.

        Returns:
            List[Dict[str, Any]]: A list of transactions.
        """
        return self.db.get_data(
            self.table,
            parameters,
        )

    def _post_transaction(
        self,
        data: TransactionCreate,
    ) -> int:
        """Inserts the transaction into the database.

        Args:
            data (TransactionCreate): The data to be inserted.

        Returns:
            int: The ID of the newly created transaction.
        """
        latest_id = self.db.get_data(
            self.table,
            {
                "order": "DESC",
                "limit": 1,
            },
        )
        new_id = latest_id[0]["id"] + 1 if latest_id else 0

        transaction = data.model_dump()
        transaction["id"] = new_id
        transaction["date"] = datetime.now().isoformat()
        transaction["errors"] = (
            ",".join(transaction["errors"]) if transaction["errors"] else ""
        )
        self.db.insert_data(
            self.table,
            [transaction],
        )

        return new_id

    def _get_transactions_by_id(
        self,
        transaction_id: int,
    ) -> List[
        Dict[
            str,
            Any,
        ]
    ]:
        """Get the transaction based on the transaction ID.

        Args:
            transaction_id (int): The transaction ID to search for.

        Returns:
            List[Dict[str, Any]]: A list of returned transaction data.
        """
        parameters = {"id": transaction_id}

        return self.db.get_data(
            self.table,
            parameters,
        )

    def _patch_transactions_by_id(
        self,
        transaction_id: int,
        data: TransactionUpdate,
    ) -> None:
        """Partially updates the transaction with the given transaction_id.

        Args:
            transaction_id (int): The ID of the transaction to be updated.
            data (TransactionUpdate): The data to update.
        """
        transaction = data.model_dump()
        parameters = {"id": transaction_id}

        self.db.update_data(
            self.table,
            transaction,
            parameters,
        )

    def _delete_transactions_by_id(
        self,
        transaction_id: int,
    ) -> None:
        """Deletes the transaction with the given transaction_id.

        Args:
            transaction_id (int): The ID of the transaction to be deleted.
        """
        parameters = {"id": transaction_id}

        self.db.delete_data(
            self.table,
            parameters,
        )

    def _get_transaction_averages(
        self,
        parameters: Dict[
            str,
            Any,
        ],
    ) -> float:
        """Averages all transactions given the parameters.

        Args:
            parameters (Dict[str, Any]): The parameters needed for executing
                                         the request.

        Returns:
            float: The average amount of transactions.
        """
        year = parameters["year"]
        month = parameters["month"]
        start_date = f"{year}-{month:02d}-01"
        end_date = (
            f"{year + 1}-01-01"
            if month == 12
            else f"{year}-{month + 1:02d}-01"
        )
        sql = """
        SELECT AVG(t.amount) AS average_amount
        FROM transactions t
        WHERE t.merchant_id IN (
            SELECT m.merchant_id
            FROM merchants m
            WHERE m.merchant_city = ?
            AND m.online = 0
        )
        AND t.date >= ?
        AND t.date < ?
        """
        params = [
            parameters["merchant_city"],
            start_date,
            end_date,
        ]

        try:
            self.db.cursor.execute(
                sql,
                params,
            )

            result = self.db.cursor.fetchone()

            return result[0] if result else 0.0
        except sqlite3.Error as e:
            raise sqlite3.Error(f"Error retrieving average amount: {e}")

    def _get_transaction_totals(
        self,
        parameters: Dict[
            str,
            Any,
        ],
    ) -> Dict[
        str,
        float,
    ]:
        """Get the total amounts for transactions grouped by day.

        Args:
            parameters (Dict[str, Any]): The parameters needed for executing
                                         the request.

        Returns:
            Dict[str, float]: A dictionary mapping days to total amounts.
        """
        sql = """
        SELECT
            DATE(t.date) AS day,
            SUM(t.amount) AS total_amount
        FROM transactions t
        WHERE t.merchant_id IN (
            SELECT m.merchant_id
            FROM merchants m
            WHERE m.merchant_state = ?
            AND m.online = 0
        )
        AND strftime('%m', t.date) = printf('%02d', ?)
        GROUP BY DATE(t.date)
        ORDER BY day ASC
        LIMIT ?
        """
        params = [
            parameters["merchant_state"],
            parameters["month"],
            parameters["batch_size"],
        ]

        try:
            self.db.cursor.execute(
                sql,
                params,
            )

            rows = self.db.cursor.fetchall()

            return {day: total_amount for day, total_amount in rows}
        except sqlite3.Error as e:
            raise sqlite3.Error(f"Error retrieving total amounts: {e}")

    def _get_transaction_extremes(
        self,
        parameters: Dict[
            str,
            Any,
        ],
    ) -> List[int]:
        """Returns ordered transaction_ids for the top or bottom N transactions
        across a specific year or the previous M years.

        Args:
            parameters (Dict[str, Any]): The parameters needed for executing
                                         the request.

        Returns:
            List[int]: A list of transaction IDs.
        """
        extreme_type = parameters.get("extreme_type")
        n = parameters.get("n")
        year = parameters.get("year")
        m_years = parameters.get(
            "m_years",
            0,
        )
        years = (
            [year - i for i in range(m_years + 1)]
            if year is not None
            else [datetime.now().year - i for i in range(m_years + 1)]
        )
        date_clauses = []
        params = []

        for y in years:
            date_clauses.append("(t.date >= ? AND t.date < ?)")
            params.extend(
                [
                    f"{y}-01-01 00:00:00",
                    f"{y + 1}-01-01 00:00:00",
                ]
            )

        where_clause = " OR ".join(date_clauses)
        order = "DESC" if extreme_type == "top" else "ASC"
        sql = f"""
            SELECT t.id
            FROM {self.table} t
            WHERE {where_clause}
            ORDER BY t.amount {order}
            LIMIT ?
        """

        params.append(n)

        try:
            self.db.cursor.execute(
                sql,
                params,
            )

            return [row[0] for row in self.db.cursor.fetchall()]
        except sqlite3.Error as e:
            raise sqlite3.Error(f"Error retrieving extreme transactions: {e}")

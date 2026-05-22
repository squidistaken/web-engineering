import sqlite3
from typing import (
    List,
    Dict,
    Any,
    Tuple,
)


# Constants
TRANSACTION_CONDITIONS = {
    "year": "strftime('%Y', date)",
    "month": "strftime('%m', date)",
    "id": "id",
    "client_id": "client_id",
    "merchant_id": "merchant_id",
}
MERCHANT_CONDITIONS = {
    "merchant_state": "merchant_state",
    "merchant_city": "merchant_city",
    "online": "online",
    "zip_code": "zip_code",
}


class SQLiteDatabase:
    """Class for an SQLite Database"""

    def __init__(
        self,
        db_path: str,
    ) -> None:
        """Initialise the database connection.

        Args:
            db_path (str): The path to the database file.
        """
        self.conn = sqlite3.connect(db_path)
        self.cursor = self.conn.cursor()

    def _build_conditions(
        self,
        parameters: Dict[
            str,
            Any,
        ],
    ) -> Tuple[
        List[str],
        List[Any],
    ]:
        """Build SQL conditions and parameters for WHERE clauses.

        Args:
            parameters (Dict[str, Any]): The parameters to build SQL conditions
                                         from.

        Returns:
            Tuple[List[str], List[Any]]: A tuple containing the list of SQL
                                         conditions and the list of parameters.

        Raises:
            ValueError: If there is an error building conditions.
        """
        try:
            conditions = []
            params = []

            for (
                param,
                value,
            ) in parameters.items():
                if param in TRANSACTION_CONDITIONS and value is not None:
                    column_expr = TRANSACTION_CONDITIONS[param]
                    match param:
                        case "year":
                            value = str(value)
                        case "month":
                            value = f"{int(value):02d}"
                    conditions.append(f"{column_expr} = ?")
                    params.append(value)
                elif param in MERCHANT_CONDITIONS and value is not None:
                    column_expr = MERCHANT_CONDITIONS[param]
                    conditions.append(f"m.{column_expr} = ?")
                    params.append(value)

            return (
                conditions,
                params,
            )
        except Exception as e:
            raise ValueError(f"Error building SQL conditions: {e}")

    def create_table(
        self,
        table_name: str,
        columns: Dict[
            str,
            str,
        ],
    ) -> None:
        """Create a table with the specified columns and data types.

        Args:
            table_name (str): The name of the table to create.
            columns (Dict[str, str]): A dictionary mapping column names to
                                      their data types.

        Raises:
            sqlite3.Error: If there is an error creating the table.
        """
        columns_sql = ", ".join(
            [f"{name} {dtype}" for name, dtype in columns.items()]
        )

        cursor = None
        try:
            cursor = self.conn.cursor()
            cursor.execute(
                f"CREATE TABLE IF NOT EXISTS {table_name} ({columns_sql})"
            )
            self.conn.commit()

        except sqlite3.Error as e:
            if self.conn:
                self.conn.rollback()
            raise sqlite3.Error(f"Error creating table {table_name}: {e}")

        finally:
            if cursor and cursor != self.cursor:
                cursor.close()

    def create_index(
        self,
        table_name: str,
        column_name: str,
    ) -> None:
        """Create an index on a specified column.

        Args:
            table_name (str): The name of the table to create an index on.
            column_name (str): The name of the column to index.

        Raises:
            sqlite3.Error: If there is an error creating the index.
        """
        index_suffix = column_name.replace(
            ", ",
            "_",
        ).replace(
            ",",
            "_",
        )
        index_name = f"idx_{table_name}_{index_suffix}"
        sql = (
            f"CREATE INDEX IF NOT EXISTS {index_name} ON {table_name}"
            + f"({column_name})"
        )

        cursor = None
        try:
            cursor = self.conn.cursor()
            cursor.execute(sql)
            self.conn.commit()

        except sqlite3.Error as e:
            if self.conn:
                self.conn.rollback()
            raise sqlite3.Error(
                f"Error creating index {index_name} on {table_name}.{column_name}: {e}"
            )

        finally:
            if cursor and cursor != self.cursor:
                cursor.close()

    def insert_data(
        self,
        table_name: str,
        data: List[
            Dict[
                str,
                Any,
            ]
        ],
    ) -> None:
        """Insert data into the specified table.

        Args:
            table_name (str): The name of the table to insert data into.
            data (List[Dict[str, any]]): The data to insert.

        Raises:
            ValueError: If there is no data to insert.
            sqlite3.Error: If there is an error inserting data.
        """
        if not data:
            raise ValueError("No data to insert.")

        columns = ", ".join(data[0].keys())
        placeholders = ", ".join(["?"] * len(data[0]))
        sql = f"INSERT INTO {table_name} ({columns}) VALUES ({placeholders})"

        cursor = None
        try:
            cursor = self.conn.cursor()
            cursor.executemany(
                sql,
                [list(row.values()) for row in data],
            )
            self.conn.commit()

        except sqlite3.Error as e:
            if self.conn:
                self.conn.rollback()
            raise sqlite3.Error(
                f"Error inserting {len(data)} rows into {table_name}: {e}"
            )

        finally:
            if cursor and cursor != self.cursor:
                cursor.close()

    def update_data(
        self,
        table_name: str,
        data: Dict[
            str,
            Any,
        ],
        conditions: Dict[
            str,
            Any,
        ],
    ) -> None:
        """Update data in the specified table.

        Args:
            table_name (str): The name of the table to update.
            data (Dict[str, Any]): The data to update.
            conditions (Dict[str, Any]): The conditions for the update.

        Raises:
            sqlite3.Error: If there is an error updating data.
        """
        if isinstance(
            data["errors"],
            list,
        ):
            data["errors"] = ",".join(data["errors"])

        set_clause = ", ".join([f"{key} = ?" for key in data.keys()])
        (
            conditions_list,
            condition_params,
        ) = self._build_conditions(conditions)
        sql = f"UPDATE {table_name} SET {set_clause} WHERE " + " AND ".join(
            conditions_list
        )
        params = list(data.values()) + condition_params

        cursor = None
        try:
            cursor = self.conn.cursor()
            cursor.execute(
                sql,
                params,
            )
            self.conn.commit()

        except sqlite3.Error as e:
            if self.conn:
                self.conn.rollback()
            raise sqlite3.Error(f"Error updating data in {table_name}: {e}")

        finally:
            if cursor and cursor != self.cursor:
                cursor.close()

    def delete_data(
        self,
        table_name: str,
        conditions: Dict[
            str,
            Any,
        ],
    ) -> None:
        """Delete data from a table given a dictionary of conditions.

        Args:
            table_name (str): The name of the table to delete data from.
            conditions (Dict[str, Any]): The conditions for the delete
                                         operation.

        Raises:
            sqlite3.Error: If there is an error deleting data.
        """
        (
            conditions_list,
            params,
        ) = self._build_conditions(conditions)

        sql = f"DELETE FROM {table_name}"
        if conditions_list:
            sql += " WHERE " + " AND ".join(conditions_list)

        cursor = None
        try:
            cursor = self.conn.cursor()
            cursor.execute(
                sql,
                params,
            )
            self.conn.commit()
        except sqlite3.Error as e:
            if self.conn:
                self.conn.rollback()
            raise sqlite3.Error(f"Error deleting data from {table_name}: {e}")

        finally:
            if cursor and cursor != self.cursor:
                cursor.close()

    def get_data(
        self,
        table_name: str,
        conditions: dict[
            str,
            Any,
        ],
    ) -> List[
        Dict[
            str,
            Any,
        ]
    ]:
        """Get data from a table given dictionary of conditions.

        Args:
            table_name (str): The name of the table to retrieve data from.
            conditions (dict): The conditions for the retrieval operation.

        Returns:
            List[Dict[str, Any]]: A list of retrieved data rows.

        Raises:
            sqlite3.Error: If there is an error retrieving data.
        """
        has_merchant_conditions = any(
            field in MERCHANT_CONDITIONS for field in conditions.keys()
        )

        if has_merchant_conditions:
            sql = f"SELECT * FROM {table_name} LEFT JOIN merchants m ON {table_name}.merchant_id = m.merchant_id"
        else:
            sql = f"SELECT * FROM {table_name}"

        (
            conditions_list,
            params,
        ) = self._build_conditions(conditions)

        # If there are conditions, add a WHERE clause for mapping.
        if conditions_list:
            sql += " WHERE " + " AND ".join(conditions_list)

        # Add ORDER BY clause based on the order condition.
        order = conditions.get(
            "order",
            "DESC",
        )
        if "order" in conditions:
            sql += f" ORDER BY id {order}"

        # Pagination, limit, offset.
        limit = conditions.get(
            "limit",
            25,
        )
        page = conditions.get("page")
        offset = conditions.get(
            "offset",
            0,
        )

        if page is not None:
            base_offset = (page - 1) * limit
            total_offset = base_offset + offset
        else:
            total_offset = offset

        sql += f" LIMIT {limit} OFFSET {total_offset}"

        cursor = None
        try:
            cursor = self.conn.cursor()
            cursor.execute(
                sql,
                params,
            )
            rows = cursor.fetchall()
            column_names = [
                description[0] for description in cursor.description
            ]
            transactions = [
                dict(
                    zip(
                        column_names,
                        row,
                    )
                )
                for row in rows
            ]
            for txn in transactions:
                if txn.get("errors") is not None:
                    txn["errors"] = txn["errors"].split(",")
            return transactions

        except sqlite3.Error as e:
            raise sqlite3.Error(
                f"Error retrieving data from {table_name}: {e}"
            )

        finally:
            if cursor and cursor != self.cursor:
                cursor.close()

    def close(
        self,
    ) -> None:
        """Close the database connection."""
        try:
            if hasattr(self, "conn") and self.conn:
                self.conn.close()
        except Exception as e:
            # Log the error but don't raise - we want to ensure cleanup happens
            print(f"Warning: Error closing database connection: {e}")
        finally:
            self.conn = None
            if hasattr(self, "cursor") and self.cursor:
                self.cursor = None

    def __enter__(self):
        """Context manager entry."""
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        """Context manager exit - ensures proper cleanup."""
        self.close()
        return False

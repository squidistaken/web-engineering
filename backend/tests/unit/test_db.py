import unittest
from unittest.mock import (
    patch,
    MagicMock,
)
from app.db.base import (
    SQLiteDatabase,
)


class TestSQLiteDatabase(unittest.TestCase):
    """Class to test SQLiteDatabase from base.py"""

    @patch("app.db.base.sqlite3.connect")
    def test_create_table(
        self,
        mock_connect: MagicMock,
    ) -> None:
        """Test the method create_table.

        Args:
            mock_connect (MagicMock): The mock connection.
        """
        mock_conn = MagicMock()
        mock_connect.return_value = mock_conn
        db = SQLiteDatabase("mock_db")

        db.create_table(
            "test",
            {
                "col1": "INT",
                "col2": "TEXT",
            },
        )
        mock_conn.cursor().execute.assert_called_once()

    @patch("app.db.base.sqlite3.connect")
    def test_insert_data(
        self,
        mock_connect: MagicMock,
    ) -> None:
        """Test the method insert_data.

        Args:
            mock_connect (MagicMock): The mock connection.
        """
        mock_conn = MagicMock()
        mock_connect.return_value = mock_conn
        db = SQLiteDatabase("mock_db")
        test_data = [
            {
                "col1": 1,
                "col2": "test",
            }
        ]

        db.insert_data(
            "test",
            test_data,
        )
        self.assertEqual(
            mock_conn.cursor().executemany.call_count,
            1,
        )

    @patch("app.db.base.sqlite3.connect")
    def test_close(
        self,
        mock_connect: MagicMock,
    ) -> None:
        """Test the method close.

        Args:
            mock_connect (MagicMock): The mock connection.
        """
        mock_conn = MagicMock()
        mock_connect.return_value = mock_conn
        db = SQLiteDatabase("mock_db")

        db.close()
        mock_conn.close.assert_called_once()

    @patch("app.db.base.sqlite3.connect")
    def test_delete_data(
        self,
        mock_connect: MagicMock,
    ) -> None:
        """Test the method delete_data.

        Args:
            mock_connect (MagicMock): The mock connection.
        """
        mock_conn = MagicMock()
        mock_connect.return_value = mock_conn
        db = SQLiteDatabase("mock_db")
        parameters = {"col1": 1}

        db.delete_data(
            "test",
            parameters,
        )
        mock_conn.cursor().execute.assert_called_once()
        mock_conn.commit.assert_called_once()

    @patch("app.db.base.sqlite3.connect")
    def test_get_data(
        self,
        mock_connect: MagicMock,
    ) -> None:
        """Test the method retrieve_data.

        Args:
            mock_connect (MagicMock): The mock connection.
        """
        mock_conn = MagicMock()
        mock_connect.return_value = mock_conn
        db = SQLiteDatabase("mock_db")
        parameters = {"col1": 1}

        db.get_data(
            "test",
            parameters,
        )
        mock_conn.cursor().execute.assert_called_once()

    @patch("app.db.base.sqlite3.connect")
    def test_retrieve_data_with_order_limit_offset(
        self,
        mock_connect: MagicMock,
    ) -> None:
        """Test the method retrieve_data with order, limit, and offset.

        Args:
            mock_connect (MagicMock): The mock connection.
        """
        mock_conn = MagicMock()
        mock_connect.return_value = mock_conn
        db = SQLiteDatabase("mock_db")
        parameters = {
            "order": "ASC",
            "limit": 10,
            "offset": 5,
        }

        db.get_data(
            "test",
            parameters,
        )
        mock_conn.cursor().execute.assert_called_once()

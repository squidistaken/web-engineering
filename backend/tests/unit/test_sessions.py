import unittest
from unittest.mock import (
    patch,
    MagicMock,
)
from app.db.session import (
    create_db_session,
)


class TestSessions(unittest.TestCase):
    """Class to test session.py"""

    @patch("app.db.session.SQLiteDatabase")
    def test_create_db_session(
        self,
        mock_db: MagicMock,
    ) -> None:
        """Test the method create_db_session.

        Args:
            mock_db (MagicMock): The mock database.
        """
        create_db_session("mock_db")
        mock_db.assert_called_once_with("mock_db")

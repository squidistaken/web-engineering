import unittest
from unittest.mock import MagicMock, patch
from fastapi import FastAPI
from fastapi.testclient import TestClient
from datetime import datetime
from app.api.router import api_router

app = FastAPI()
app.include_router(api_router)


class TestTransactions(unittest.TestCase):
    """Class to test transactions endpoint from transactions.py."""

    def setUp(self) -> None:
        """Set up class."""
        self.app = FastAPI()
        self.app.include_router(api_router)
        self.client = TestClient(self.app)
        self.app.state.db = MagicMock()

    @patch("app.api.endpoints.transactions.TransactionController")
    @patch("app.api.endpoints.transactions.MerchantController")
    def test_get_transactions(
        self,
        mock_merchant_controller: MagicMock,
        mock_transaction_controller: MagicMock,
    ) -> None:
        """Test the method get_transactions.

        Args:
            mock_merchant_controller (MagicMock): The merchant controller mock
                                                  connection.
            mock_transaction_controller (MagicMock): The transaction controller
                                                     mock connection.
        """
        mock_transaction_controller_instance = MagicMock()
        mock_merchant_controller_instance = MagicMock()
        mock_transaction_controller.return_value = (
            mock_transaction_controller_instance
        )
        mock_merchant_controller.return_value = (
            mock_merchant_controller_instance
        )
        mock_transaction_controller_instance._get_transactions.return_value = [
            {
                "id": 1,
                "date": datetime.now().isoformat(),
                "client_id": 1,
                "card_id": 1,
                "amount": 100.0,
                "use_chip": "Chip Transaction",
                "merchant_id": 1,
                "errors": [],
            }
        ]
        mock_merchant_controller_instance._get_merchant_by_id.return_value = [
            {
                "merchant_id": 1,
                "name": "Merchant 1",
                "city": "City 1",
                "state": "ST",
                "zip_code": "12345",
                "mcc": "1234",
                "online": False,
            }
        ]
        response = self.client.get("/transactions/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()), 1)

    @patch("app.api.endpoints.transactions.TransactionController")
    def test_create_transaction(
        self, mock_transaction_controller: MagicMock
    ) -> None:
        """Test the method create_transaction.

        Args:
            mock_transaction_controller (MagicMock): The transaction controller
                                                     mock connection.
        """
        mock_transaction_controller_instance = MagicMock()
        mock_transaction_controller.return_value = (
            mock_transaction_controller_instance
        )
        mock_transaction_controller_instance._post_transaction.return_value = 1
        mock_transaction_controller_instance._get_transactions_by_id.return_value = [
            {
                "id": 1,
                "date": datetime.now().isoformat(),
                "client_id": 1,
                "card_id": 1,
                "amount": 100.0,
                "use_chip": "Chip Transaction",
                "merchant_id": 1,
                "errors": [],
            }
        ]
        response = self.client.post(
            "/transactions/",
            json={
                "client_id": 1,
                "card_id": 1,
                "merchant_id": 1,
                "amount": 100.0,
                "use_chip": "Chip Transaction",
                "errors": [],
            },
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["id"], 1)

    @patch("app.api.endpoints.transactions.TransactionController")
    @patch("app.api.endpoints.transactions.MerchantController")
    def test_get_transaction_by_id(
        self,
        mock_merchant_controller: MagicMock,
        mock_transaction_controller: MagicMock,
    ) -> None:
        """Test the method get_transaction_by_id.

        Args:
            mock_merchant_controller (MagicMock): The merchant controller mock
                                                  connection.
            mock_transaction_controller (MagicMock): The transaction controller
                                                     mock connection.
        """
        mock_transaction_controller_instance = MagicMock()
        mock_merchant_controller_instance = MagicMock()
        mock_transaction_controller.return_value = (
            mock_transaction_controller_instance
        )
        mock_merchant_controller.return_value = (
            mock_merchant_controller_instance
        )
        mock_transaction_controller_instance._get_transactions_by_id.return_value = [
            {
                "id": 1,
                "date": datetime.now().isoformat(),
                "client_id": 1,
                "card_id": 1,
                "amount": 100.0,
                "use_chip": "Chip Transaction",
                "merchant_id": 1,
                "errors": [""],
            }
        ]
        mock_merchant_controller_instance._get_merchant_by_id.return_value = [
            {
                "merchant_id": 1,
                "name": "Merchant 1",
                "city": "City 1",
                "state": "ST",
                "zip_code": "12345",
                "mcc": "1234",
                "online": False,
            }
        ]

        response = self.client.get("/transactions/1")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["transaction"]["transaction_id"], 1)
        # Test that errors field is preserved as a list
        self.assertIsInstance(response.json()["transaction"]["errors"], list)
        self.assertEqual(response.json()["transaction"]["errors"], [""])

    @patch("app.api.endpoints.transactions.TransactionController")
    def test_update_transaction(
        self, mock_transaction_controller: MagicMock
    ) -> None:
        """Test the method update_transaction.

        Args:
            mock_transaction_controller (MagicMock): The transaction controller
                                                     mock connection.
        """
        mock_transaction_controller_instance = MagicMock()
        mock_transaction_controller.return_value = (
            mock_transaction_controller_instance
        )
        mock_transaction_controller_instance._patch_transactions_by_id.return_value = (
            None
        )
        mock_transaction_controller_instance._get_transactions_by_id.return_value = [
            {
                "id": 1,
                "date": datetime.now().isoformat(),
                "client_id": 1,
                "card_id": 1,
                "amount": 150.0,
                "use_chip": "Chip Transaction",
                "merchant_id": 1,
                "errors": [""],
            }
        ]
        # Test partial update - only send amount field
        response = self.client.patch(
            "/transactions/1",
            json={"amount": 150.0},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["amount"], 150.0)
        # Test that errors field is preserved as a list in update response
        self.assertIsInstance(response.json()["errors"], list)
        self.assertEqual(response.json()["errors"], [""])

    @patch("app.api.endpoints.transactions.TransactionController")
    def test_delete_transaction(
        self, mock_transaction_controller: MagicMock
    ) -> None:
        """Test the method delete_transaction.

        Args:
            mock_transaction_controller (MagicMock): The transaction controller
                                                     mock connection.
        """
        mock_transaction_controller_instance = MagicMock()
        mock_transaction_controller.return_value = (
            mock_transaction_controller_instance
        )
        mock_transaction_controller_instance._delete_transactions_by_id.return_value = (
            None
        )
        response = self.client.delete("/transactions/1")

        self.assertEqual(response.status_code, 204)

    @patch("app.api.endpoints.transactions.TransactionController")
    def test_get_average_amount(self, mock_transaction_controller):
        """Test the method get_average_amount.

        Args:
            mock_transaction_controller (MagicMock): The transaction controller
                                                     mock connection.
        """
        mock_transaction_controller_instance = MagicMock()
        mock_transaction_controller.return_value = (
            mock_transaction_controller_instance
        )

        mock_transaction_controller_instance._get_transaction_averages.return_value = (
            100.0
        )
        response = self.client.get(
            "/transactions/stats/averages?city=City&year=2023&month=1"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["average_amount"], 100.0)

    @patch("app.api.endpoints.transactions.TransactionController")
    def test_get_total_amount(
        self, mock_transaction_controller: MagicMock
    ) -> None:
        """Test the method get_total_amount.

        Args:
            mock_transaction_controller (MagicMock): The transaction controller
                                                     mock connection.
        """
        mock_transaction_controller_instance = MagicMock()
        mock_transaction_controller.return_value = (
            mock_transaction_controller_instance
        )
        mock_transaction_controller_instance._get_transaction_totals.return_value = {
            "2023-01-01": 100.0,
            "2023-01-02": 200.0,
        }
        response = self.client.get(
            "/transactions/stats/totals?state=ST&month=1"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()), 2)

    @patch("app.api.endpoints.transactions.TransactionController")
    @patch("app.api.endpoints.transactions.MerchantController")
    def test_get_extreme_transactions(
        self,
        mock_merchant_controller: MagicMock,
        mock_transaction_controller: MagicMock,
    ) -> None:
        """Test the method get_extreme_transactions.

        Args:
            mock_merchant_controller (MagicMock): The merchant controller mock
                                                  connection.
            mock_transaction_controller (MagicMock): The transaction controller
                                                     mock connection.
        """
        mock_transaction_controller_instance = MagicMock()
        mock_merchant_controller_instance = MagicMock()
        mock_transaction_controller.return_value = (
            mock_transaction_controller_instance
        )
        mock_merchant_controller.return_value = (
            mock_merchant_controller_instance
        )
        mock_transaction_controller_instance._get_transaction_extremes.return_value = [
            1,
            2,
        ]
        mock_transaction_controller_instance._get_transactions_by_id.side_effect = [
            [
                {
                    "id": 1,
                    "date": datetime.now().isoformat(),
                    "client_id": 1,
                    "card_id": 1,
                    "amount": 100.0,
                    "use_chip": "Chip Transaction",
                    "merchant_id": 1,
                    "errors": [],
                }
            ],
            [
                {
                    "id": 2,
                    "date": datetime.now().isoformat(),
                    "client_id": 2,
                    "card_id": 2,
                    "amount": 200.0,
                    "use_chip": "Chip Transaction",
                    "merchant_id": 2,
                    "errors": [],
                }
            ],
        ]
        mock_merchant_controller_instance._get_merchant_by_id.side_effect = [
            [
                {
                    "merchant_id": 1,
                    "name": "Merchant 1",
                    "city": "City 1",
                    "state": "ST",
                    "zip_code": "12345",
                    "mcc": "1234",
                    "online": False,
                }
            ],
            [
                {
                    "merchant_id": 2,
                    "name": "Merchant 2",
                    "city": "City 2",
                    "state": "ST",
                    "zip_code": "12345",
                    "mcc": "1234",
                    "online": False,
                }
            ],
        ]
        response = self.client.get("/transactions/stats/extremes?type=top&n=2")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()), 2)

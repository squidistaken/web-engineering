from datetime import (
    datetime,
)
from typing import (
    Literal,
    List,
    Optional,
    Dict,
    Any,
)
from pydantic import (
    BaseModel,
    field_validator,
    Field,
)
from .merchant import (
    MerchantResponse,
)
from .base import (
    BaseSchema,
)


# Constants
CHIP_TYPE = Literal[
    "Online Transaction",
    "Swipe Transaction",
    "Chip Transaction",
]
ERROR_TYPE = Literal[
    "",
    "Insufficient Balance",
    "Technical Glitch",
    "Bad CVV",
    "Bad Card Number",
    "Bad PIN",
    "Bad Expiration",
    "Bad Zipcode",
]


class TransactionUpdate(BaseModel):
    """Class for transaction update schema."""

    client_id: Optional[int] = Field(
        None,
        description="The client ID.",
    )
    card_id: Optional[int] = Field(
        None,
        description="The card ID.",
    )
    amount: Optional[float] = Field(
        None,
        description="The transaction amount.",
    )
    use_chip: Optional[CHIP_TYPE] = Field(
        None,
        description="The method of transaction.",
    )
    merchant_id: Optional[int] = Field(
        None,
        description="The merchant ID.",
    )
    errors: Optional[List[str]] = Field(
        None,
        description="The list of errors associated with the transaction.",
        examples=[[""]],
    )


class TransactionCreate(BaseModel):
    """Class for transaction creation schema."""

    client_id: int = Field(
        ...,
        description="The client ID.",
    )
    card_id: int = Field(
        ...,
        description="The card ID.",
    )
    amount: float = Field(
        ...,
        description="The transaction amount.",
    )
    use_chip: CHIP_TYPE = Field(
        ...,
        description="The method of transaction.",
    )
    merchant_id: int = Field(
        ...,
        description="The merchant ID.",
    )
    errors: Optional[List[str]] = Field(
        None,
        description="The list of errors associated with the transaction.",
        examples=[[""]],
    )

    @field_validator("use_chip")
    def validate_use_chip(
        cls,
        value: str,
    ) -> str:
        """Validate the use_chip field.

        Args:
            value (str): The value to validate.

        Returns:
            str: The validated value.

        Raises:
            ValueError: If the value is not one of the allowed types.
        """
        if value not in CHIP_TYPE.__args__:
            raise ValueError(f"use_chip must be one of {CHIP_TYPE.__args__}")

        return value

    @field_validator(
        "errors",
        mode="before",
    )
    def validate_errors(
        cls,
        value: Optional[List[str]],
    ) -> Optional[List[str]]:
        """Validate the errors field.

        Args:
            value (Optional[List[str]]): The list of errors to validate.

        Returns:
            Optional[List[str]]: A list of validated errors.

        Raises:
            ValueError: If any error in the list is not one of the allowed
                        types.
        """
        if value is not None:
            for error in value:
                if error not in ERROR_TYPE.__args__:
                    raise ValueError(
                        f"Each error must be one of {ERROR_TYPE.__args__}"
                    )

        return value


class TransactionResponse(BaseSchema):
    """Class for transaction response schema."""

    transaction_id: int = Field(
        ...,
        alias="id",
        description="The transaction ID.",
        examples=[15471192],
    )
    date: datetime = Field(
        ...,
        description="The date of the transaction.",
        examples=["2015-01-01T00:01:00"],
    )
    client_id: int = Field(
        ...,
        description="The client ID.",
        examples=[316],
    )
    card_id: int = Field(
        ...,
        description="The card ID.",
        examples=[2038],
    )
    amount: float = Field(
        ...,
        description="The transaction amount.",
        examples=[69.55],
    )
    use_chip: CHIP_TYPE = Field(
        ...,
        description="The method of transaction.",
        examples=["Chip Transaction"],
    )
    merchant_id: Optional[int] = Field(
        None, description="The merchant ID.", examples=[79360]
    )
    errors: Optional[List[str]] = Field(
        None,
        description="The list of errors associated with the transaction.",
        examples=[[""]],
    )

    def to_csv_row(
        self,
    ) -> Dict[
        str,
        Any,
    ]:
        """Convert the schema to a CSV row object.

        Returns:
            Dict[str, Any]: A mapped dictionary to create a CSV-serialisable
                            object.
        """
        data = self.model_dump(by_alias=True)
        return {k: self._normalise_value(v, k) for k, v in data.items()}


class TransactionWithMerchantResponse(BaseSchema):
    """Class for transaction with merchant response schema."""

    transaction: "TransactionResponse" = Field(
        ...,
        description="The transaction details.",
    )
    merchant: MerchantResponse = Field(
        ...,
        description="The associated merchant details to the transaction.",
    )

    def to_csv_row(
        self,
    ) -> Dict[
        str,
        Any,
    ]:
        """Convert the schema to a CSV row object.

        Returns:
            Dict[str, Any]: A mapped dictionary to create a CSV-serialisable
                            object.
        """
        return {
            **self.transaction.to_csv_row(),
            **self.merchant.to_csv_row(),
        }

    def to_json(
        self,
    ):
        """Convert the schema to JSON.

        Returns:
            Dict[str, Any]: A mapped dictionary to create a JSON-serialisable
                            object.
        """
        return {
            "transaction": self.transaction.to_json(),
            "merchant": self.merchant.to_json(),
        }


class TransactionAverageResponse(BaseSchema):
    """Class for transaction average schema."""

    merchant_city: str = Field(
        ...,
        description="The city of the merchant.",
        examples=["Mesa"],
    )
    year: int = Field(
        ...,
        ge=1900,
        le=2100,
        description="The year of the transaction.",
        examples=[2016],
    )
    month: int = Field(
        ...,
        ge=1,
        le=12,
        description="The month of the transaction.",
        examples=[1],
    )
    average_amount: float = Field(
        ...,
        description="The average amount for the given transactions.",
        examples=[35.37304482701948],
    )

    def to_csv_row(
        self,
    ) -> Dict[
        str,
        Any,
    ]:
        """Convert the schema to a CSV row object.

        Returns:
            Dict[str, Any]: A mapped dictionary to create a CSV-serialisable
                            object.
        """
        return self.model_dump()


class TransactionTotalResponse(BaseSchema):
    """Class for transaction total schema."""

    date: str = Field(
        ...,
        description="The date of the transactions.",
        examples=["2015-01-01"],
    )
    total_amount: float = Field(
        0.0, description="The total amount for the date.", examples=[69224.94]
    )

    def to_csv_row(
        self,
    ) -> Dict[
        str,
        Any,
    ]:
        """Convert the schema to a CSV row object.

        Returns:
            Dict[str, Any]: A mapped dictionary to create a CSV-serialisable
                            object.
        """
        return self.model_dump()

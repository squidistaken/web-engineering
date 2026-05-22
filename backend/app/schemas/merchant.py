from pydantic import (
    BaseModel,
    model_validator,
    Field,
)
from typing import (
    Any,
    Optional,
    Dict,
)
from ..schemas.base import (
    BaseSchema,
)


class MerchantCreate(BaseModel):
    """Class for merchant creation schema."""

    merchant_city: Optional[str] = Field(
        None,
        description="The city of the merchant.",
    )
    merchant_state: Optional[str] = Field(
        None,
        description="The state of the merchant.",
    )
    zip_code: Optional[int] = Field(
        None,
        description="The ZIP code of the merchant.",
    )
    mcc: int = Field(
        ...,
        description="The merchant category code.",
    )
    online: bool = Field(
        ...,
        description="Whether the merchant operates online.",
    )

    @model_validator(mode="before")
    def validate_online_merchant(
        cls,
        data: Any,
    ) -> Any:
        """Validate and adjust fields for online merchants.

        Args:
            data (Any): The input data to validate.

        Returns:
            Any: A validated and possibly modified data output.
        """
        if isinstance(
            data,
            dict,
        ):
            if data.get("online"):
                data["merchant_city"] = "ONLINE"
                data["merchant_state"] = None
                data["zip"] = None
        return data


class MerchantResponse(BaseSchema):
    """Class for merchant response schema."""

    merchant_id: int = Field(
        ..., description="The merchant ID.", examples=[79360]
    )
    merchant_city: Optional[str] = Field(
        None, description="The city of the merchant.", examples=["Giddings"]
    )
    merchant_state: Optional[str] = Field(
        None,
        min_length=2,
        max_length=2,
        description="The state of the merchant.",
        examples=["TX"],
    )
    zip_code: Optional[int] = Field(
        None,
        alias="zip",
        description="The ZIP code of the merchant.",
        examples=[78942],
    )
    mcc: int = Field(
        ...,
        description="The merchant category code.",
        examples=[5411],
    )
    online: bool = Field(
        ...,
        description="Whether the merchant operates online.",
        examples=[False],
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

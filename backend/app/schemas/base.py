from fastapi.responses import (
    Response,
    JSONResponse,
)
from pandas import (
    DataFrame,
)
from io import (
    StringIO,
)
from typing import (
    Iterable,
    Union,
    Dict,
    Any,
)
from pydantic import (
    BaseModel,
)
from abc import (
    ABC,
    abstractmethod,
)
from datetime import (
    datetime,
)


class BaseSchema(
    BaseModel,
    ABC,
):
    def to_json(
        self,
    ) -> Dict[
        str,
        Any,
    ]:
        """Convert the schema to JSON.

        Returns:
            Dict[str, Any]: A mapped dictionary to create a JSON-serialisable
                            object.
        """
        data = self.model_dump()
        normalized = {}
        for k, v in data.items():
            # Only normalize datetime values for JSON, preserve lists and other types
            if isinstance(v, datetime):
                normalized[k] = self._normalise_value(v, k)
            else:
                normalized[k] = v
        return normalized

    @abstractmethod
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
        pass

    def _normalise_value(
        self,
        value: Any,
        key: str = None,
    ) -> Any:
        """Normalise values in the object during conversion.

        Args:
            value (Any): The value.
            key (str, optional): The key/field name. Defaults to None.

        Returns:
            Any: A normalised value.
        """
        if isinstance(
            value,
            datetime,
        ):
            return value.isoformat()
        if isinstance(
            value,
            list,
        ):
            return ", ".join(
                map(
                    str,
                    value,
                )
            )
        return value

    @classmethod
    def csv_response(
        cls,
        rows: Iterable["BaseSchema"],
    ) -> Response:
        """Convert a list of BaseSchema objects to a CSV response.

        Args:
            rows (Iterable[BaseSchema]): The list of BaseSchema objects to
                                         convert to CSV.

        Returns:
            Response: A response object with CSV content.
        """
        data = [row.to_csv_row() for row in rows]
        df = DataFrame(data)
        stream = StringIO()

        df.to_csv(
            stream,
            index=False,
        )

        return Response(
            content=stream.getvalue(),
            media_type="text/csv",
        )

    @classmethod
    def json_response(
        cls,
        data: Union[
            "BaseSchema",
            Iterable["BaseSchema"],
        ],
    ) -> JSONResponse:
        """Convert a BaseSchema object or a list of BaseSchema objects to a
        JSON response.

        Args:
            data (Union[BaseSchema, Iterable[BaseSchema]]): The data to convert
                                                            to JSON.

        Returns:
            JSONResponse: A response object with JSON content.
        """
        if isinstance(
            data,
            BaseSchema,
        ):
            payload = data.to_json()

        else:
            payload = [
                (
                    item.to_json()
                    if isinstance(
                        item,
                        BaseSchema,
                    )
                    else item
                )
                for item in data
            ]

        return JSONResponse(
            content=payload,
            media_type="application/json",
        )

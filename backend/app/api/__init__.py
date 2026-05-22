from enum import (
    Enum,
)
from fastapi import (
    Query,
)


class FormatType(
    str,
    Enum,
):
    """Enum for response formats."""

    json = "json"
    csv = "csv"


FORMAT_DEFAULT = Query(
    FormatType.json,
    description="The format in which to return the response data.",
)

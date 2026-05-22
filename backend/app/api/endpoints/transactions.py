from fastapi import (
    APIRouter,
    Body,
    Query,
    Path,
    Request,
    HTTPException,
)
from typing import List
from ...schemas.transaction import (
    TransactionCreate,
    TransactionUpdate,
    TransactionResponse,
    TransactionWithMerchantResponse,
    TransactionAverageResponse,
    TransactionTotalResponse,
)
from ...schemas.merchant import MerchantResponse
from ...api import FormatType, FORMAT_DEFAULT
from enum import Enum
from ...crud.transaction import (
    TransactionController,
)
from ...crud.merchant import MerchantController

router = APIRouter()


class BatchSizeType(int, Enum):
    ten = 10
    twenty = 20
    fifty = 50
    hundred = 100


class ExtremeType(str, Enum):
    top = "top"
    bottom = "bottom"


# region Regular Endpoints
@router.get(
    "/",
    summary="All transactions.",
    response_model=List[TransactionWithMerchantResponse],
    responses={
        200: {
            "content": {
                "text/csv": {
                    "schema": {
                        "type": "string",
                        "format": "binary",
                    },
                    "example": "id,date,client_id,card_id,amount,use_chip,merchant_id,errors,merchant_city,merchant_state,zip_code,mcc,online\n15471192,2015-01-01T00:01:00,316,2038,69.55,Chip Transaction,79360,,Giddings,TX,78942,5411,False",
                }
            },
            "description": "A list of transactions.",
        }
    },
)
async def get_transactions(
    request: Request,
    year: int = Query(
        None,
        description="The year for which to retrieve data.",
    ),
    month: int = Query(
        None,
        description="The month for which to retrieve data.",
    ),
    state: str = Query(
        None,
        min_length=2,
        max_length=2,
        description="The US state abbreviation to filter transactions.",
    ),
    city: str = Query(
        None,
        description="The city to filter transactions.",
    ),
    page: int = Query(
        0,
        description="The page number to return.",
    ),
    limit: int = Query(
        25,
        description="The maximum number of items to return in the response.",
    ),
    offset: int = Query(
        0,
        description="The number of items to skip before starting to collect the result set.",
    ),
    format: FormatType = FORMAT_DEFAULT,
):
    """Gets a list of all transactions."""
    try:
        db = request.app.state.db
        if not db:
            raise HTTPException(
                status_code=500, detail="Database connection not available"
            )

        transaction_controller = TransactionController(db)
        merchant_controller = MerchantController(db)
        parameters = {
            "year": year,
            "month": month,
            "merchant_state": state,
            "merchant_city": city,
            "page": page,
            "limit": limit,
            "offset": offset,
        }

        transactions = transaction_controller._get_transactions(parameters)
        if not transactions:
            return TransactionWithMerchantResponse.json_response([])

        result = []
        for txn in transactions:
            try:
                merchant = merchant_controller._get_merchant_by_id(
                    txn["merchant_id"]
                )[0]
                result.append(
                    TransactionWithMerchantResponse(
                        transaction=TransactionResponse(**txn),
                        merchant=MerchantResponse(**merchant),
                    )
                )
            except IndexError:
                # Merchant not found.
                continue
            except Exception as e:
                raise HTTPException(
                    status_code=500,
                    detail=f"Error processing transaction {txn.get('id', 'unknown')}: {str(e)}",
                )

        if format == "csv":
            return TransactionWithMerchantResponse.csv_response(result)

        return TransactionWithMerchantResponse.json_response(result)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Error retrieving transactions: {str(e)}"
        )


@router.post(
    "/",
    summary="Create a new transaction.",
    response_model=TransactionResponse,
    status_code=201,
)
async def create_transaction(
    request: Request, body: TransactionCreate
) -> TransactionResponse:
    """Create a new transaction with the provided details."""
    try:
        db = request.app.state.db
        if not db:
            raise HTTPException(
                status_code=500, detail="Database connection not available"
            )

        transaction_controller = TransactionController(db)

        # Validate input data
        if not body:
            raise HTTPException(
                status_code=400, detail="Transaction data is required"
            )

        new_id = transaction_controller._post_transaction(body)
        if not new_id:
            raise HTTPException(
                status_code=500, detail="Failed to create transaction"
            )

        transaction = transaction_controller._get_transactions_by_id(new_id)[0]
        return TransactionResponse(**transaction)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Error creating transaction: {str(e)}"
        )


@router.get(
    "/{id}",
    summary="Transaction by ID.",
    response_model=TransactionWithMerchantResponse,
    responses={
        200: {
            "content": {
                "text/csv": {
                    "schema": {
                        "type": "string",
                        "format": "binary",
                    },
                    "example": "id,date,client_id,card_id,amount,use_chip,merchant_id,errors,merchant_city,merchant_state,zip_code,mcc,online\15471192,2015-01-01T00:01:00,316,2038,69.55,Chip Transaction,79360,,Giddings,TX,78942,5411,False",
                }
            },
            "description": "The details of the transaction.",
        }
    },
)
async def get_transaction_by_id(
    request: Request,
    transaction_id: int = Path(
        ...,
        alias="id",
        description="The unique identifier of the transaction.",
    ),
    format: FormatType = FORMAT_DEFAULT,
):
    """Get a transaction by its ID."""
    try:
        db = request.app.state.db
        if not db:
            raise HTTPException(
                status_code=500, detail="Database connection not available"
            )

        transaction_controller = TransactionController(db)
        merchant_controller = MerchantController(db)

        transactions = transaction_controller._get_transactions_by_id(
            transaction_id
        )
        if not transactions:
            raise HTTPException(
                status_code=404,
                detail=f"Transaction with id {transaction_id} not found",
            )
        transaction = transactions[0]

        merchants = merchant_controller._get_merchant_by_id(
            transaction["merchant_id"]
        )
        if not merchants:
            raise HTTPException(
                status_code=404,
                detail=f"Merchant with id {transaction['merchant_id']} not found",
            )
        merchant = merchants[0]
        result = TransactionWithMerchantResponse(
            transaction=TransactionResponse(**transaction),
            merchant=MerchantResponse(**merchant),
        )

        if format == "csv":
            return TransactionWithMerchantResponse.csv_response([result])

        return TransactionWithMerchantResponse.json_response(result)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error retrieving transaction {transaction_id}: {str(e)}",
        )


@router.patch(
    "/{id}",
    summary="Partially update a transaction.",
    response_model=TransactionResponse,
)
async def update_transaction(
    request: Request,
    transaction_id: int = Path(
        ...,
        alias="id",
        description="The unique identifier of the transaction.",
    ),
    body: TransactionUpdate = Body(
        None,
        description="The updated transaction details",
    ),
) -> TransactionResponse:
    """Partially update a transaction by its ID."""
    try:
        db = request.app.state.db
        if not db:
            raise HTTPException(
                status_code=500, detail="Database connection not available"
            )

        transaction_controller = TransactionController(db)

        # Validate input
        if not body:
            raise HTTPException(
                status_code=400, detail="Update data is required"
            )

        # Check if transaction exists before updating
        existing_transaction = transaction_controller._get_transactions_by_id(
            transaction_id
        )
        if not existing_transaction:
            raise HTTPException(
                status_code=404,
                detail=f"Transaction with id {transaction_id} not found",
            )

        transaction_controller._patch_transactions_by_id(transaction_id, body)

        transaction = transaction_controller._get_transactions_by_id(
            transaction_id
        )[0]
        return TransactionResponse(**transaction)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error updating transaction {transaction_id}: {str(e)}",
        )


@router.delete(
    "/{id}",
    summary="Delete a transaction by ID.",
    status_code=204,
)
async def delete_transaction(
    request: Request,
    transaction_id: int = Path(
        ...,
        alias="id",
        description="The unique identifier of the transaction.",
    ),
) -> None:
    """Delete a transaction by its ID."""
    try:
        db = request.app.state.db
        if not db:
            raise HTTPException(
                status_code=500, detail="Database connection not available"
            )

        controller = TransactionController(db)

        # Check if transaction exists before deleting
        existing_transaction = controller._get_transactions_by_id(
            transaction_id
        )
        if not existing_transaction:
            raise HTTPException(
                status_code=404,
                detail=f"Transaction with id {transaction_id} not found",
            )

        controller._delete_transactions_by_id(transaction_id)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error deleting transaction {transaction_id}: {str(e)}",
        )


# endregion


# region Special Endpoints
@router.get(
    "/stats/averages",
    summary="Average amount per processed transaction in a city per month and year, excluding online transactions.",
    response_model=TransactionAverageResponse,
    responses={
        200: {
            "content": {
                "text/csv": {
                    "schema": {
                        "type": "string",
                        "format": "binary",
                    },
                    "example": "merchant_city,year,month,average_amount\nMesa,2016,1,35.37304482701948",
                }
            },
            "description": "The average amount for the given transactions.",
        }
    },
)
async def get_average_amount(
    request: Request,
    city: str = Query(
        ...,
        description="The city to filter transactions.",
    ),
    year: int = Query(
        ...,
        ge=1900,
        le=2100,
        description="The year for which to retrieve data.",
    ),
    month: int = Query(
        ...,
        ge=1,
        le=12,
        description="The month for which to retrieve data.",
    ),
    format: FormatType = FORMAT_DEFAULT,
):
    """Get the average amount per processed transaction in a city per month and
    year, excluding online transactions.
    """
    try:
        db = request.app.state.db
        if not db:
            raise HTTPException(
                status_code=500, detail="Database connection not available"
            )

        transaction_controller = TransactionController(db)
        parameters = {
            "merchant_city": city,
            "year": year,
            "month": month,
        }

        average_amount = transaction_controller._get_transaction_averages(
            parameters
        )

        result = TransactionAverageResponse(
            merchant_city=city,
            year=year,
            month=month,
            average_amount=(
                average_amount if average_amount is not None else 0.0
            ),
        )

        if format == "csv":
            return TransactionAverageResponse.csv_response([result])

        return TransactionAverageResponse.json_response(result)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error calculating average amount for {city} {year}-{month:02d}: {str(e)}",
        )


@router.get(
    "/stats/totals",
    summary="Total amount in process transactions per day for a given state and month.",
    response_model=List[TransactionTotalResponse],
    responses={
        200: {
            "content": {
                "text/csv": {
                    "schema": {
                        "type": "string",
                        "format": "binary",
                    },
                    "example": "date,total_amount\n2015-01-01,69224.94",
                }
            },
            "description": "The total amounts for the given state and month.",
        }
    },
)
async def get_total_amount(
    request: Request,
    state: str = Query(
        ...,
        min_length=2,
        max_length=2,
        description="The US state abbreviation to filter transactions.",
    ),
    month: int = Query(
        ...,
        ge=1,
        le=12,
        description="The month for which to retrieve data.",
    ),
    batch_size: BatchSizeType = Query(
        BatchSizeType.ten,
        description="The transactions entries to batch to contribute to the day.",
    ),
    format: FormatType = FORMAT_DEFAULT,
):
    """Gets the total amount in process transactions per day at a given US
    state and for a given calendar month returned in batches."""
    try:
        db = request.app.state.db
        if not db:
            raise HTTPException(
                status_code=500, detail="Database connection not available"
            )

        transaction_controller = TransactionController(db)
        parameters = {
            "merchant_state": state,
            "month": month,
            "batch_size": batch_size,
        }

        totals = transaction_controller._get_transaction_totals(parameters)
        result = [
            TransactionTotalResponse(date=date, total_amount=amount)
            for date, amount in totals.items()
        ]

        if format == "csv":
            return TransactionTotalResponse.csv_response(result)

        return TransactionTotalResponse.json_response(result)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error calculating total amounts for {state} month {month}: {str(e)}",
        )


@router.get(
    "/stats/extremes",
    summary="Top or bottom N transactions.",
    response_model=List[TransactionWithMerchantResponse],
    responses={
        200: {
            "content": {
                "text/csv": {
                    "schema": {
                        "type": "string",
                        "format": "binary",
                    },
                    "example": "id,date,client_id,card_id,amount,use_chip,merchant_id,errors,merchant_city,merchant_state,zip_code,mcc,online\n17165833,2015-12-30T12:22:00,1259,2006,4645.71,Chip Transaction,85983,,Wilton,CT,6897,5932,False",
                }
            },
            "description": "The top or bottom N transactions.",
        }
    },
)
async def get_extreme_transactions(
    request: Request,
    extreme_type: ExtremeType = Query(
        ...,
        alias="type",
        description="Whether to retrieve the top or bottom transactions.",
    ),
    n: int = Query(
        ...,
        description="The number of top or bottom transactions to retrieve.",
    ),
    year: int = Query(
        None,
        ge=1900,
        le=2100,
        description="The year for which to retrieve data.",
    ),
    m_years: int = Query(
        0,
        ge=0,
        description="The number of previous years to consider.",
    ),
    format: FormatType = FORMAT_DEFAULT,
):
    """Gets the top or bottom N transactions for a specific year or for the
    previous M years.
    """
    try:
        db = request.app.state.db
        if not db:
            raise HTTPException(
                status_code=500, detail="Database connection not available"
            )

        transaction_controller = TransactionController(db)
        merchant_controller = MerchantController(db)
        parameters = {
            "extreme_type": extreme_type,
            "n": n,
            "year": year,
            "m_years": m_years,
        }

        transaction_ids = transaction_controller._get_transaction_extremes(
            parameters
        )
        result = []

        for txn_id in transaction_ids:
            try:
                transaction = transaction_controller._get_transactions_by_id(
                    txn_id
                )[0]
                merchant = merchant_controller._get_merchant_by_id(
                    transaction["merchant_id"]
                )[0]

                result.append(
                    TransactionWithMerchantResponse(
                        transaction=TransactionResponse(**transaction),
                        merchant=MerchantResponse(**merchant),
                    )
                )
            except IndexError:
                # Skip transactions with missing merchants
                continue
            except Exception as e:
                raise HTTPException(
                    status_code=500,
                    detail=f"Error processing transaction {txn_id}: {str(e)}",
                )

        if format == "csv":
            return TransactionWithMerchantResponse.csv_response(result)

        return TransactionWithMerchantResponse.json_response(result)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error retrieving extreme transactions: {str(e)}",
        )


# endregion

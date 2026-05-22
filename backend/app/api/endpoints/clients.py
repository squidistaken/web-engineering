from fastapi import (
    APIRouter,
    Path,
    Query,
    Request,
    HTTPException,
)
from typing import (
    List,
    Optional,
)
from ...schemas.transaction import (
    TransactionWithMerchantResponse,
    TransactionResponse,
)
from ...schemas.merchant import (
    MerchantResponse,
)
from ...api import (
    FormatType,
    FORMAT_DEFAULT,
)
from ...crud.client import (
    ClientController,
)
from ...crud.merchant import (
    MerchantController,
)

router = APIRouter()


@router.get(
    "/{client_id}/transactions",
    summary="Transactions for a client.",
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
async def get_client_transactions(
    request: Request,
    client_id: int = Path(
        ...,
        description="The unique identifier of the client.",
    ),
    year: Optional[int] = Query(
        None,
        ge=1900,
        le=2100,
        description="The year for which to retrieve data.",
    ),
    month: Optional[int] = Query(
        None,
        ge=1,
        le=12,
        description="The month for which to retrieve data.",
    ),
    page: int = Query(
        0,
        description="The page number to return.",
    ),
    limit: int = Query(
        25,
        ge=1,
        le=100,
        description="The maximum number of items to return in the response.",
    ),
    offset: int = Query(
        0,
        ge=0,
        description="The number of items to skip before starting to collect the result set.",
    ),
    format: FormatType = FORMAT_DEFAULT,
):
    """Gets a list of transactions for a specific client."""
    try:
        db = request.app.state.db
        if not db:
            raise HTTPException(
                status_code=500, detail="Database connection not available"
            )

        controller = ClientController(db)
        merchant_controller = MerchantController(db)
        parameters = {
            "year": year,
            "month": month,
            "page": page,
            "limit": limit,
            "offset": offset,
        }

        transactions = controller._get_client_transactions(
            client_id, parameters
        )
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
                # Skip transactions with missing merchants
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
            status_code=500,
            detail=f"Error retrieving transactions for client {client_id}: {str(e)}",
        )


@router.delete(
    "/{client_id}/transactions",
    summary="Delete transactions for a client",
    status_code=204,
)
async def delete_client_transactions(
    request: Request,
    client_id: int = Path(
        ...,
        description="The unique identifier of the client.",
    ),
    year: Optional[int] = Query(
        None,
        ge=1900,
        le=2100,
        description="The year for which to retrieve data.",
    ),
    month: Optional[int] = Query(
        None,
        ge=1,
        le=12,
        description="The month for which to retrieve data.",
    ),
) -> None:
    """Deletes all transactions for a specific client."""
    try:
        db = request.app.state.db
        if not db:
            raise HTTPException(
                status_code=500, detail="Database connection not available"
            )

        controller = ClientController(db)
        parameters = {
            "year": year,
            "month": month,
        }

        # Check if client has transactions before deleting
        existing_transactions = controller._get_client_transactions(
            client_id, parameters
        )
        if not existing_transactions:
            return

        controller._delete_client_transactions(client_id, parameters)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error deleting transactions for client {client_id}: {str(e)}",
        )

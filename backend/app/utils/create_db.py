import os
import argparse
from ..db.session import (
    create_db_session,
)
import pandas as pd
from typing import (
    Set,
)
import traceback


def create_db(
    csv_path: str,
    table_name: str,
) -> None:
    """Import CSV data into an SQLite database.

    Args:
        csv_path (str): The filepath to the CSV to import and extract into a
                        database.
        table_name (str): The name of the table and database.
    """

    project_root = os.path.dirname(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    )
    db_path = os.path.join(project_root, "app.db")

    if os.path.exists(db_path):
        print("Database already exists. Skipping DB creation.")
        return

    print(f"Creating new database at: {db_path}")

    merchant_columns = {
        "merchant_id": "INTEGER",
        "merchant_city": "TEXT",
        "merchant_state": "TEXT",
        "zip": "INTEGER",
        "mcc": "INTEGER",
        "online": "BOOLEAN",
    }
    transaction_columns = {
        "id": "INTEGER PRIMARY KEY AUTOINCREMENT",
        "date": "TEXT",
        "client_id": "TEXT",
        "card_id": "TEXT",
        "amount": "REAL",
        "use_chip": "TEXT",
        "merchant_id": "INTEGER",
        "errors": "TEXT",
        "FOREIGN KEY (merchant_id)": "REFERENCES merchants(merchant_id)",
    }

    # Process data in chunks to reduce memory usage
    chunk_size = 100000
    merchant_batch = []
    transaction_batch = []
    seen_merchants: Set[int] = set()
    total_rows_processed = 0

    db = create_db_session(db_path)
    db.create_table(
        "merchants",
        merchant_columns,
    )
    db.create_table(
        table_name,
        transaction_columns,
    )

    # Read and process CSV in chunks
    try:
        for chunk in pd.read_csv(csv_path, chunksize=chunk_size):
            if "id" in chunk.columns:
                chunk["id"] = pd.to_numeric(chunk["id"], downcast="integer")
            if "amount" in chunk.columns:
                chunk["amount"] = pd.to_numeric(
                    chunk["amount"], downcast="float"
                )
            if "merchant_id" in chunk.columns:
                chunk["merchant_id"] = pd.to_numeric(
                    chunk["merchant_id"], downcast="integer"
                )
            if "mcc" in chunk.columns:
                chunk["mcc"] = pd.to_numeric(chunk["mcc"], downcast="integer")
            if "zip" in chunk.columns:
                chunk["zip"] = pd.to_numeric(chunk["zip"], downcast="integer")

            # Create online column based on merchant_city
            chunk["online"] = (chunk["merchant_city"] == "ONLINE").astype(
                "bool"
            )

            # Process merchant data.
            merchant_chunk = chunk[
                [
                    "merchant_id",
                    "mcc",
                    "online",
                    "merchant_city",
                    "merchant_state",
                    "zip",
                ]
            ].copy()

            # Add unique merchants to batch
            for _, merchant_row in merchant_chunk.iterrows():
                merchant_id = merchant_row["merchant_id"]
                if merchant_id not in seen_merchants:
                    seen_merchants.add(merchant_id)
                    merchant_batch.append(merchant_row.to_dict())

            # Process transaction data
            transaction_chunk = chunk[
                [
                    "id",
                    "date",
                    "client_id",
                    "card_id",
                    "amount",
                    "use_chip",
                    "merchant_id",
                    "errors",
                ]
            ].copy()

            transaction_batch.extend(transaction_chunk.to_dict("records"))

            # Insert batches periodically to manage memory
            if len(merchant_batch) >= 5000:
                db.insert_data("merchants", merchant_batch)
                merchant_batch = []

            if len(transaction_batch) >= 200000:
                db.insert_data(table_name, transaction_batch)
                transaction_batch = []
                total_rows_processed += 200000
                print(f"Processed {total_rows_processed} transactions...")
    except pd.errors.EmptyDataError:
        raise ValueError(
            f"CSV file {csv_path} appears to be empty or corrupted"
        )
    except Exception as e:
        db.close()
        raise RuntimeError(f"Error processing CSV file: {e}")

    # Insert any remaining data
    if merchant_batch:
        db.insert_data("merchants", merchant_batch)

    if transaction_batch:
        db.insert_data(table_name, transaction_batch)
        total_rows_processed += len(transaction_batch)
        print(
            f"Processed final batch. Total: {total_rows_processed} transactions..."
        )

    # Create indexes to speed up query performance.
    db.create_index(
        table_name,
        "client_id",
    )
    db.create_index(
        table_name,
        "merchant_id",
    )
    db.create_index(
        table_name,
        "date",
    )
    db.create_index(
        table_name,
        "merchant_id, date",
    )
    db.create_index(
        "merchants",
        "merchant_id",
    )
    db.create_index(
        "merchants",
        "merchant_state, online",
    )
    db.create_index(
        "merchants",
        "merchant_city, online, merchant_id",
    )
    db.close()
    print(f"Data from '{csv_path}' imported successfully.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="Import CSV data into an SQLite database."
    )
    parser.add_argument(
        "--csv",
        help="The path to the CSV file to import."
        + "Defaults to 'data/processed/transactions_data_2015_2017.csv'",
        default="data/processed/transactions_data_2015_2017.csv",
    )
    parser.add_argument(
        "--name",
        "--n",
        default="transactions",
        help="The name of the table to create. Defaults to 'transactions'.",
    )
    args = parser.parse_args()

    try:
        # Check if CSV file exists
        if not os.path.exists(args.csv):
            raise FileNotFoundError(f"CSV file not found: {args.csv}")

        if os.path.getsize(args.csv) == 0:
            raise ValueError(f"CSV file is empty: {args.csv}")

        create_db(
            args.csv,
            args.name,
        )

        # Verify database was created.
        project_root = os.path.dirname(
            os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        )
        db_path = os.path.join(project_root, "app.db")
        if os.path.exists(db_path) and os.path.getsize(db_path) > 0:
            print(f"Database created successfully: {db_path}")
        else:
            raise RuntimeError(
                f"Database file was not created properly: {db_path}"
            )

    except Exception as e:
        print(f"ERROR: {type(e).__name__}: {e}")

        traceback.print_exc()
        exit(1)

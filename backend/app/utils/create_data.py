import kagglehub
import os
import shutil
import pandas as pd
import traceback

# Constants
RAW_DIR = "data/raw/"
PROCESSED_DIR = "data/processed/"
RAW_FILE = os.path.join(
    RAW_DIR,
    "transactions_data.csv",
)


def download_data() -> str:
    """Download transaction fraud dataset from Kaggle.

    Returns:
        str: The path to the dataset.
    """
    if os.path.exists(RAW_FILE):
        print(f"Dataset already exists: {RAW_FILE}")
        return RAW_FILE

    os.makedirs(
        RAW_DIR,
        exist_ok=True,
    )

    print("Downloading dataset...")

    download_path = kagglehub.dataset_download(
        handle="computingvictor/transactions-fraud-datasets",
        path="transactions_data.csv",
    )
    target_path = shutil.copy(
        download_path,
        RAW_FILE,
    )

    print(f"Saved new dataset: {target_path}")

    return target_path


def filter_data(
    path: str = RAW_FILE,
    date_column: str = "date",
    start_year: int = 2015,
    end_year: int = 2017,
) -> str:
    """Filter a dataset via year range.

    Args:
        path (str, optional): The path to the raw dataset. Defaults to
                              RAW_FILE.
        date_column (str, optional): The column for dates in the dataset.
                                     Defaults to "date".
        start_year (int, optional): The start year. Defaults to 2015.
        end_year (int, optional): The end year. Defaults to 2017.

    Raises:
        FileNotFoundError: If the raw dataset is not found.
        ValueError: If the starting year is greater than the ending year.
        KeyError: If the date column is missing.
        ValueError: If there is no data in between the year ranges.

    Returns:
        str: _description_
    """
    out_path = os.path.join(
        PROCESSED_DIR,
        f"transactions_data_{start_year}_{end_year}.csv",
    )

    if os.path.exists(out_path):
        print(f"Filtered dataset already exists: {out_path}")
        return out_path

    if not os.path.exists(path):
        raise FileNotFoundError(
            f"Input dataset not found: {path}\n"
            f"Download it first using download_data()"
        )

    if start_year > end_year:
        raise ValueError(
            "Starting year must be less than or equal to the" + "ending year."
        )

    # Check file size
    file_size_mb = os.path.getsize(path) / (1024 * 1024)
    print(f"Raw dataset size: {file_size_mb:.1f} MB")
    print(f"Filtering data between {start_year}–{end_year}.")
    print("Processing in chunks to avoid memory issues...")

    # Process in chunks to handle large files
    chunk_size = 100000
    first_chunk = True
    total_rows = 0
    chunks_processed = 0

    os.makedirs(
        PROCESSED_DIR,
        exist_ok=True,
    )

    for chunk in pd.read_csv(
        path,
        parse_dates=[date_column],
        chunksize=chunk_size,
    ):
        if first_chunk:
            if date_column not in chunk.columns:
                raise KeyError(
                    f"The date column '{date_column}' is missing.\n"
                    f"Available columns: {list(chunk.columns)}"
                )
            first_chunk = False

        # Strip "$" from 'amount' and convert to float
        chunk["amount"] = chunk["amount"].replace(
            r"[\$,]",
            "",
            regex=True,
        )

        # Convert 'zip' to int
        chunk["zip"] = chunk["zip"]

        # Mutation: Only keep data where merchant_state is respected.
        chunk = chunk[
            chunk["merchant_state"].astype(str).str.fullmatch(r"[A-Z]{2}")
        ]

        # Filter data by year
        mask = (chunk[date_column].dt.year >= start_year) & (
            chunk[date_column].dt.year <= end_year
        )
        filtered_chunk = chunk.loc[mask]

        if not filtered_chunk.empty:
            # Write to file (append after first write)
            filtered_chunk.to_csv(
                out_path,
                mode="a",
                header=(total_rows == 0),
                index=False,
            )
            total_rows += len(filtered_chunk)

        chunks_processed += 1
        if chunks_processed % 10 == 0:
            print(
                f"  Processed {chunks_processed * chunk_size:,} rows, kept {total_rows:,} so far..."
            )

    if total_rows == 0:
        raise ValueError(
            f"No data found for year range {start_year}–{end_year}."
        )

    print(f"Filtered dataset saved: {out_path} ({total_rows:,} rows)")

    return out_path


if __name__ == "__main__":
    try:
        data_path = download_data()
        filtered_path = filter_data(path=data_path)

        # Verify the filtered file exists and has content.
        if (
            os.path.exists(filtered_path)
            and os.path.getsize(filtered_path) > 0
        ):
            print(f"Data ready at: {filtered_path}")
        else:
            raise FileNotFoundError(
                f"Filtered data file is empty or missing: {filtered_path}"
            )

    except Exception as e:
        print(f"ERROR: {type(e).__name__}: {e}")

        traceback.print_exc()
        exit(1)

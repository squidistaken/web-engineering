# Structure
* FastAPI
* SQLite

# Setup

We use [uv](https://docs.astral.sh/uv/) as our project/virtual environment manager. This assumes your root directory is `backend/`.

1. Initialise project and create the virtual environment.

```bash
uv sync
```

```bash
source .venv/bin/activate
```

2. Create data and database using the initialization script:

```bash
./init_data.sh
```

This script will:
- Download the raw dataset if it doesn't exist
- Process and filter the data to create `transactions_data_2015_2017.csv`
- Create the SQLite database with the processed data

Alternatively, you can run the individual steps:

```bash
# Download and process data
uv run python -m app.utils.create_data

# Create database
uv run python -m app.utils.create_db [--csv] [--name/--n]
```

The optional `--csv` argument can be used for any variation of the original dataset, provided the columns remain the same.

The optional `--name` argument sets the name of the table to create.

# Running it
This assumes your root directory is `backend/`.

```bash
fastapi dev
```

Open [http://localhost:8000](http://localhost:8000) with your browser to see the result.

## Docker Deployment

The Docker container will automatically run the initialization script on first startup if no database exists. The container checks for both the existence and size of the database file to determine if initialization is needed.

## Troubleshooting

If you're experiencing issues with data not being available:

1. **Check if the database exists and has content:**
   ```bash
   ls -lh app.db
   ```

2. **Force re-initialization by removing the database:**
   ```bash
   rm -f app.db
   ./init_data.sh
   ```

3. **Check the data files:**
   ```bash
   ls -lh data/raw/ data/processed/
   ```

4. **Run individual steps for debugging:**
   ```bash
   # Test data download and processing
   uv run python -m app.utils.create_data
   
   # Test database creation
   uv run python -m app.utils.create_db
   ```

# Tests
## Unit
```bash
uv run python -m unittest discover -s tests
```
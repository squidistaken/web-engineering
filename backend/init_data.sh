#!/bin/bash

if [ -d "/app" ]; then
    cd /app || exit 1
fi

if [ -f "app.db" ] && [ -s "app.db" ]; then
    echo "Database already exists with data."
else
    if [ -f "data/processed/transactions_data_2015_2017.csv" ] && [ -s "data/processed/transactions_data_2015_2017.csv" ]; then
        echo "Processed data already exists."
    else
        if [ -f "data/raw/transactions_data.csv" ] && [ -s "data/raw/transactions_data.csv" ]; then
            echo "Raw data exists, processing..."
            uv run python -m app.utils.create_data
        else
            echo "Downloading raw data..."
            uv run python -m app.utils.create_data
        fi
    fi
    
    echo "Creating database..."
    uv run python -m app.utils.create_db
fi

echo "Starting API server..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8080 --reload
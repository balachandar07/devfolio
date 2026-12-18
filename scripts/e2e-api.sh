#!/bin/sh
set -eu

cd "$(dirname "$0")/../backend"

database_file="${E2E_DATABASE_FILE:-/tmp/devfolio-e2e.sqlite3}"
upload_dir="${E2E_UPLOAD_DIR:-/tmp/devfolio-e2e-uploads}"
rm -f "$database_file"
mkdir -p "$upload_dir"

export DATABASE_URL="sqlite+pysqlite:///${database_file}"
export JWT_SECRET="${E2E_JWT_SECRET:-test-only-secret-must-be-32-bytes}"
export JWT_EXPIRE_MINUTES="${JWT_EXPIRE_MINUTES:-60}"
export CORS_ORIGINS="${CORS_ORIGINS:-http://127.0.0.1:3000}"
export ENVIRONMENT=development
export UPLOAD_DIR="$upload_dir"
unset CLOUDINARY_CLOUD_NAME CLOUDINARY_API_KEY CLOUDINARY_API_SECRET STORAGE_PROVIDER \
  R2_ACCOUNT_ID R2_ACCESS_KEY_ID R2_SECRET_ACCESS_KEY R2_BUCKET || true

if [ -x .venv/bin/alembic ]; then
  .venv/bin/alembic upgrade head
  exec .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
fi

alembic upgrade head
exec uvicorn app.main:app --host 127.0.0.1 --port 8000

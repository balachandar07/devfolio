import os

os.environ.setdefault("DATABASE_URL", "sqlite+pysqlite:///:memory:")
os.environ.setdefault("JWT_SECRET", "test-only-secret-must-be-32-bytes")
os.environ.setdefault("JWT_EXPIRE_MINUTES", "15")
os.environ.setdefault("CORS_ORIGINS", "")
os.environ.setdefault("UPLOAD_DIR", "uploads")
os.environ["ENVIRONMENT"] = "development"
for _r2_name in ("R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET"):
    os.environ.pop(_r2_name, None)

import os

os.environ.setdefault("DATABASE_URL", "sqlite+pysqlite:///:memory:")
os.environ.setdefault("JWT_SECRET", "test-only-secret-must-be-32-bytes")
os.environ.setdefault("JWT_EXPIRE_MINUTES", "15")
os.environ.setdefault("CORS_ORIGINS", "")
os.environ.setdefault("UPLOAD_DIR", "uploads")

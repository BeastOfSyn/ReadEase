"""MongoDB database connection using Motor (async driver)."""
from motor.motor_asyncio import AsyncIOMotorClient

from core.config import settings


class Database:
    """Async MongoDB database manager."""

    client: AsyncIOMotorClient | None = None
    db = None

    @classmethod
    async def connect(cls) -> None:
        """Connect to MongoDB securely with a connection timeout."""
        # Added serverSelectionTimeoutMS for graceful errors rather than infinite hangs
        cls.client = AsyncIOMotorClient(
            settings.MONGODB_URL,
            serverSelectionTimeoutMS=5000
        )
        cls.db = cls.client[settings.DATABASE_NAME]
        # Create indexes on startup
        await cls._create_indexes()

    @classmethod
    async def disconnect(cls) -> None:
        """Disconnect from MongoDB."""
        if cls.client:
            cls.client.close()
            cls.client = None
            cls.db = None

    @classmethod
    async def _create_indexes(cls) -> None:
        """Create required indexes for SRS collections."""
        if cls.db is None:
            return

        # users
        await cls.db.users.create_index("email", unique=True)
        await cls.db.users.create_index("google_id", sparse=True)

        # documents
        await cls.db.documents.create_index("user_id")
        await cls.db.documents.create_index([("user_id", 1), ("created_at", -1)])

        # phonics_sessions
        await cls.db.phonics_sessions.create_index("user_id")
        await cls.db.phonics_sessions.create_index([("user_id", 1), ("created_at", -1)])

        # reading_sessions
        await cls.db.reading_sessions.create_index("user_id")
        await cls.db.reading_sessions.create_index([("user_id", 1), ("created_at", -1)])
        await cls.db.reading_sessions.create_index("document_id")

        # annotations - text index for full-text search
        try:
            await cls.db.annotations.create_index([("content", "text")])
        except Exception:
            pass  # index may already exist
        await cls.db.annotations.create_index("user_id")
        await cls.db.annotations.create_index("document_id")

        # audit_log
        await cls.db.audit_log.create_index("created_at")
        await cls.db.audit_log.create_index("admin_id")


async def get_db():
    """FastAPI dependency: get database instance."""
    return Database.db

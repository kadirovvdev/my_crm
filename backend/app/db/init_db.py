from app.db.session import Base, engine, SessionLocal
from app.core.security import get_password_hash
from loguru import logger


def init_db():
    # Import all models so Base knows about them
    from app.models import user, contact, company, deal, task, activity  # noqa

    logger.info("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables created.")

    db = SessionLocal()
    try:
        _create_superuser(db)
        _create_default_pipeline_stages(db)
    finally:
        db.close()


def _create_superuser(db):
    from app.models.user import User
    from app.core.config import settings

    existing = db.query(User).filter(User.email == settings.FIRST_SUPERUSER_EMAIL).first()
    if existing:
        logger.info("Superuser already exists, skipping.")
        return

    superuser = User(
        email=settings.FIRST_SUPERUSER_EMAIL,
        hashed_password=get_password_hash(settings.FIRST_SUPERUSER_PASSWORD),
        full_name=settings.FIRST_SUPERUSER_FULL_NAME,
        role="admin",
        is_active=True,
        is_superuser=True,
    )
    db.add(superuser)
    db.commit()
    logger.info(f"Superuser created: {settings.FIRST_SUPERUSER_EMAIL}")


def _create_default_pipeline_stages(db):
    from app.models.deal import PipelineStage

    existing = db.query(PipelineStage).first()
    if existing:
        return

    stages = [
        PipelineStage(name="Lead", order=1, color="#6366f1"),
        PipelineStage(name="Qualified", order=2, color="#8b5cf6"),
        PipelineStage(name="Proposal", order=3, color="#f59e0b"),
        PipelineStage(name="Negotiation", order=4, color="#f97316"),
        PipelineStage(name="Closed Won", order=5, color="#10b981"),
        PipelineStage(name="Closed Lost", order=6, color="#ef4444"),
    ]
    db.add_all(stages)
    db.commit()
    logger.info("Default pipeline stages created.")

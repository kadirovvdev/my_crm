from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Float, Boolean, Date
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base


class PipelineStage(Base):
    __tablename__ = "pipeline_stages"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    order = Column(Integer, nullable=False, default=0)
    color = Column(String(20), default="#6366f1")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    deals = relationship("Deal", back_populates="stage")


class Deal(Base):
    __tablename__ = "deals"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    value = Column(Float, default=0.0)
    currency = Column(String(10), default="USD")
    probability = Column(Integer, default=0)  # 0-100
    status = Column(String(50), default="open")  # open, won, lost
    priority = Column(String(20), default="medium")  # low, medium, high
    expected_close_date = Column(Date, nullable=True)
    actual_close_date = Column(Date, nullable=True)
    description = Column(Text, nullable=True)
    lost_reason = Column(String(255), nullable=True)
    tags = Column(String(500), nullable=True)
    is_active = Column(Boolean, default=True)

    # Foreign keys
    stage_id = Column(Integer, ForeignKey("pipeline_stages.id"), nullable=True)
    contact_id = Column(Integer, ForeignKey("contacts.id"), nullable=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    stage = relationship("PipelineStage", back_populates="deals")
    contact = relationship("Contact", back_populates="deals")
    company = relationship("Company", back_populates="deals")
    owner = relationship("User", back_populates="deals", foreign_keys=[owner_id])
    tasks = relationship("Task", back_populates="deal")
    activities = relationship("Activity", back_populates="deal")

from sqlalchemy import (
    Boolean, Column, Integer, String, DateTime,
    ForeignKey, Text, Float
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base


class Contact(Base):
    __tablename__ = "contacts"

    id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    email = Column(String(255), index=True, nullable=True)
    phone = Column(String(50), nullable=True)
    mobile = Column(String(50), nullable=True)
    title = Column(String(100), nullable=True)
    department = Column(String(100), nullable=True)
    status = Column(String(50), default="active")  # active, inactive, lead, prospect
    source = Column(String(100), nullable=True)  # website, referral, cold_call, etc.
    notes = Column(Text, nullable=True)
    avatar_url = Column(String(500), nullable=True)
    linkedin_url = Column(String(500), nullable=True)
    twitter_url = Column(String(500), nullable=True)
    website = Column(String(500), nullable=True)
    address_street = Column(String(255), nullable=True)
    address_city = Column(String(100), nullable=True)
    address_state = Column(String(100), nullable=True)
    address_country = Column(String(100), nullable=True)
    address_zip = Column(String(20), nullable=True)
    tags = Column(String(500), nullable=True)  # comma-separated
    is_active = Column(Boolean, default=True)

    # Foreign keys
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    company = relationship("Company", back_populates="contacts")
    owner = relationship("User", back_populates="contacts", foreign_keys=[owner_id])
    deals = relationship("Deal", back_populates="contact")
    tasks = relationship("Task", back_populates="contact")
    activities = relationship("Activity", back_populates="contact")

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"

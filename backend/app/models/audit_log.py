from sqlalchemy import Column, BigInteger, Integer, String, DateTime, ForeignKey, Text, JSON, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import INET, UUID
import enum
from app.database import Base

class EventCategory(str, enum.Enum):
    AUTH = "auth"
    USER = "user"
    COMPANY = "company"
    DOCUMENT = "document"
    SIGNER = "signer"
    SYSTEM = "system"
    SECURITY = "security"

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(BigInteger, primary_key=True, index=True)

    company_id = Column(Integer, ForeignKey("companies.id", ondelete="SET NULL"))
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"))
    document_id = Column(Integer, ForeignKey("documents.id", ondelete="SET NULL"))
    signer_id = Column(Integer, ForeignKey("signers.id", ondelete="SET NULL"))

    event_type = Column(String(100), nullable=False, index=True)
    event_category = Column(Enum(EventCategory), nullable=False, index=True)

    actor_type = Column(String(50))
    actor_email = Column(String(255), index=True)

    action_description = Column(Text)

    ip_address = Column(INET)
    user_agent = Column(Text)
    request_id = Column(UUID(as_uuid=True))

    event_metadata = Column(JSON)

    previous_log_hash = Column(String(64))
    current_log_hash = Column(String(64))

    timestamp = Column(DateTime, server_default=func.now(), nullable=False, index=True)

    # Relationships
    company = relationship("Company", back_populates="audit_logs")
    user = relationship("User", back_populates="audit_logs")
    document = relationship("Document", back_populates="audit_logs")
    signer = relationship("Signer", back_populates="audit_logs")

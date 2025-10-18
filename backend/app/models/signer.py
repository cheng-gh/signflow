from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Enum, Text, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import UUID, INET
import enum
import uuid
from app.database import Base

class SignerStatus(str, enum.Enum):
    PENDING = "pending"
    SENT = "sent"
    OPENED = "opened"
    SIGNED = "signed"
    DECLINED = "declined"
    EXPIRED = "expired"

class Signer(Base):
    __tablename__ = "signers"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id", ondelete="CASCADE"), nullable=False)

    signer_name = Column(String(255), nullable=False)
    signer_email = Column(String(255), nullable=False, index=True)
    signer_phone = Column(String(50))
    signer_id_number = Column(String(50))

    signing_order = Column(Integer, default=1)
    depends_on_signer_id = Column(Integer, ForeignKey("signers.id", ondelete="SET NULL"))

    unique_token = Column(UUID(as_uuid=True), unique=True, default=uuid.uuid4, index=True)
    token_expires_at = Column(DateTime)

    status = Column(Enum(SignerStatus), default=SignerStatus.PENDING, index=True)

    sent_at = Column(DateTime)
    opened_at = Column(DateTime)
    signed_at = Column(DateTime)
    declined_at = Column(DateTime)

    signature_image_path = Column(String(1000))
    signature_method = Column(String(50), default="drawn")

    ip_address = Column(INET)
    user_agent = Column(Text)
    geolocation = Column(JSON)
    device_info = Column(JSON)

    id_verification_status = Column(String(50))
    id_document_path = Column(String(1000))

    decline_reason = Column(Text)

    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    # Relationships
    document = relationship("Document", back_populates="signers")
    audit_logs = relationship("AuditLog", back_populates="signer")

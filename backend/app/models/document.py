from sqlalchemy import Column, Integer, String, BigInteger, Boolean, DateTime, ForeignKey, Enum, Text, ARRAY
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.database import Base

class DocumentStatus(str, enum.Enum):
    DRAFT = "draft"
    SENT = "sent"
    PARTIALLY_SIGNED = "partially_signed"
    FULLY_SIGNED = "fully_signed"
    CANCELLED = "cancelled"
    EXPIRED = "expired"

class FileType(str, enum.Enum):
    PDF = "pdf"
    DOCX = "docx"
    DOC = "doc"
    ODT = "odt"
    RTF = "rtf"

class ConversionStatus(str, enum.Enum):
    NOT_NEEDED = "not_needed"
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"

class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="CASCADE"), nullable=False)
    created_by_user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"))

    document_name = Column(String(500), nullable=False)
    document_type = Column(String(100))

    original_filename = Column(String(500), nullable=False)
    original_file_path = Column(String(1000), nullable=False)
    file_type = Column(Enum(FileType), nullable=False)
    original_file_size_bytes = Column(BigInteger)

    pdf_filename = Column(String(500))
    pdf_file_path = Column(String(1000))
    pdf_file_size_bytes = Column(BigInteger)

    file_hash = Column(String(64), nullable=False)

    conversion_status = Column(Enum(ConversionStatus))
    conversion_error = Column(Text)

    status = Column(Enum(DocumentStatus), default=DocumentStatus.DRAFT)

    requires_all_signatures = Column(Boolean, default=True)
    signing_deadline = Column(DateTime)

    description = Column(Text)
    tags = Column(ARRAY(String))

    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    sent_at = Column(DateTime)
    completed_at = Column(DateTime)

    # Relationships
    company = relationship("Company", back_populates="documents")
    created_by_user = relationship("User", back_populates="documents", foreign_keys=[created_by_user_id])
    signers = relationship("Signer", back_populates="document", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="document")

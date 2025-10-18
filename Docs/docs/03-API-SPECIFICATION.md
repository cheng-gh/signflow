# SignFlow - API Specification

## 🌐 API Overview

**Base URL:** `http://localhost:8000/api`  
**API Version:** v1  
**Protocol:** REST  
**Authentication:** JWT Bearer Token  
**Content-Type:** `application/json`

---

## 🔐 Authentication

### Login

**Endpoint:** `POST /api/auth/login`

**Request:**
```json
{
  "email": "user@company.com",
  "password": "SecurePassword123!"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "token_type": "bearer",
    "expires_in": 1800,
    "user": {
      "id": 123,
      "email": "user@company.com",
      "full_name": "John Doe",
      "role": "user",
      "company_id": 5,
      "company_name": "ABC Real Estate",
      "language": "he"
    }
  },
  "message": "Login successful",
  "timestamp": "2024-10-17T14:30:00Z"
}
```

**Errors:**
- `401` Invalid credentials
- `403` Account inactive
- `429` Too many login attempts

---

### Logout

**Endpoint:** `POST /api/auth/logout`  
**Auth Required:** Yes

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged out successfully",
  "timestamp": "2024-10-17T14:30:00Z"
}
```

---

### Get Current User

**Endpoint:** `GET /api/auth/me`  
**Auth Required:** Yes

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 123,
    "email": "user@company.com",
    "full_name": "John Doe",
    "phone": "+972-50-1234567",
    "role": "user",
    "company_id": 5,
    "company": {
      "id": 5,
      "name": "ABC Real Estate",
      "is_active": true
    },
    "language": "he",
    "is_active": true,
    "created_at": "2024-01-15T10:00:00Z",
    "last_login": "2024-10-17T14:30:00Z"
  }
}
```

---

### Refresh Token

**Endpoint:** `POST /api/auth/refresh`  
**Auth Required:** Yes (expired token OK)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "token_type": "bearer",
    "expires_in": 1800
  }
}
```

---

## 🏢 Companies API (Super Admin Only)

### List Companies

**Endpoint:** `GET /api/companies`  
**Auth Required:** Yes (super_admin)

**Query Parameters:**
- `page` (int, default: 1)
- `per_page` (int, default: 20)
- `is_active` (bool, optional)
- `search` (string, optional)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "companies": [
      {
        "id": 1,
        "company_name": "ABC Real Estate",
        "contact_email": "admin@abc-re.com",
        "contact_phone": "+972-50-1234567",
        "is_active": true,
        "user_count": 5,
        "document_count": 156,
        "subscription_expires_at": "2025-12-31T23:59:59Z",
        "created_at": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "per_page": 20,
      "total": 23,
      "pages": 2
    }
  }
}
```

---

### Create Company

**Endpoint:** `POST /api/companies`  
**Auth Required:** Yes (super_admin)

**Request:**
```json
{
  "company_name": "XYZ Properties Ltd",
  "contact_email": "admin@xyz.com",
  "contact_phone": "+972-50-9876543",
  "max_users": 10,
  "max_documents_per_month": 200,
  "storage_limit_gb": 10.0,
  "subscription_expires_at": "2025-12-31T23:59:59Z"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": 24,
    "company_name": "XYZ Properties Ltd",
    "contact_email": "admin@xyz.com",
    "is_active": true,
    "created_at": "2024-10-17T14:30:00Z"
  },
  "message": "Company created successfully"
}
```

---

### Update Company

**Endpoint:** `PUT /api/companies/{company_id}`  
**Auth Required:** Yes (super_admin)

**Request:**
```json
{
  "company_name": "XYZ Properties Ltd (Updated)",
  "is_active": false,
  "max_users": 15
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 24,
    "company_name": "XYZ Properties Ltd (Updated)",
    "is_active": false,
    "updated_at": "2024-10-17T14:35:00Z"
  },
  "message": "Company updated successfully"
}
```

---

### Get Company Details

**Endpoint:** `GET /api/companies/{company_id}`  
**Auth Required:** Yes (super_admin)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "company_name": "ABC Real Estate",
    "contact_email": "admin@abc-re.com",
    "contact_phone": "+972-50-1234567",
    "is_active": true,
    "max_users": 10,
    "max_documents_per_month": 200,
    "storage_limit_gb": 10.0,
    "subscription_expires_at": "2025-12-31T23:59:59Z",
    "created_at": "2024-01-01T00:00:00Z",
    "stats": {
      "active_users": 5,
      "total_documents": 156,
      "documents_this_month": 12,
      "storage_used_gb": 2.3,
      "last_activity": "2024-10-17T14:00:00Z"
    }
  }
}
```

---

## 👥 Users API

### List Users

**Endpoint:** `GET /api/users`  
**Auth Required:** Yes (company_admin or super_admin)

**Query Parameters:**
- `page` (int, default: 1)
- `per_page` (int, default: 20)
- `role` (string, optional: user, company_admin)
- `is_active` (bool, optional)
- `search` (string, optional)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": 123,
        "email": "agent1@abc-re.com",
        "full_name": "Sarah Agent",
        "phone": "+972-50-1111111",
        "role": "user",
        "language": "he",
        "is_active": true,
        "created_at": "2024-05-01T10:00:00Z",
        "last_login": "2024-10-17T09:00:00Z",
        "document_count": 45
      }
    ],
    "pagination": {
      "page": 1,
      "per_page": 20,
      "total": 5,
      "pages": 1
    }
  }
}
```

---

### Create User

**Endpoint:** `POST /api/users`  
**Auth Required:** Yes (company_admin or super_admin)

**Request:**
```json
{
  "email": "newagent@abc-re.com",
  "password": "SecurePassword123!",
  "full_name": "David Agent",
  "phone": "+972-50-2222222",
  "role": "user",
  "language": "he"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": 124,
    "email": "newagent@abc-re.com",
    "full_name": "David Agent",
    "role": "user",
    "is_active": true,
    "created_at": "2024-10-17T14:30:00Z"
  },
  "message": "User created successfully. Activation email sent."
}
```

---

### Update User

**Endpoint:** `PUT /api/users/{user_id}`  
**Auth Required:** Yes (company_admin or super_admin or self)

**Request:**
```json
{
  "full_name": "David Agent (Updated)",
  "phone": "+972-50-3333333",
  "language": "en",
  "is_active": false
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 124,
    "email": "newagent@abc-re.com",
    "full_name": "David Agent (Updated)",
    "phone": "+972-50-3333333",
    "language": "en",
    "is_active": false,
    "updated_at": "2024-10-17T14:35:00Z"
  },
  "message": "User updated successfully"
}
```

---

### Delete User

**Endpoint:** `DELETE /api/users/{user_id}`  
**Auth Required:** Yes (company_admin or super_admin)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "User deleted successfully",
  "timestamp": "2024-10-17T14:40:00Z"
}
```

---

## 📄 Documents API

### List Documents

**Endpoint:** `GET /api/documents`  
**Auth Required:** Yes

**Query Parameters:**
- `page` (int, default: 1)
- `per_page` (int, default: 20)
- `status` (string, optional)
- `search` (string, optional)
- `created_by` (int, optional - admin only)
- `date_from` (date, optional)
- `date_to` (date, optional)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "documents": [
      {
        "id": 789,
        "document_name": "Real Estate Contract - 123 Main St",
        "document_type": "Real Estate Contract",
        "status": "partially_signed",
        "file_type": "docx",
        "created_by": {
          "id": 123,
          "name": "Sarah Agent",
          "email": "agent1@abc-re.com"
        },
        "signers": {
          "total": 2,
          "signed": 1,
          "pending": 1,
          "declined": 0
        },
        "created_at": "2024-10-15T10:00:00Z",
        "sent_at": "2024-10-15T10:30:00Z",
        "signing_deadline": "2024-10-20T23:59:59Z"
      }
    ],
    "pagination": {
      "page": 1,
      "per_page": 20,
      "total": 156,
      "pages": 8
    }
  }
}
```

---

### Upload Document

**Endpoint:** `POST /api/documents/upload`  
**Auth Required:** Yes  
**Content-Type:** `multipart/form-data`

**Request:**
```
POST /api/documents/upload
Content-Type: multipart/form-data

file: <binary file data>
document_name: "Real Estate Contract"
document_type: "Real Estate Contract"
description: "Contract for property at 123 Main St"
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": 790,
    "document_name": "Real Estate Contract",
    "original_filename": "contract_template.docx",
    "file_type": "docx",
    "file_size_bytes": 245678,
    "status": "draft",
    "conversion_status": "pending",
    "created_at": "2024-10-17T14:30:00Z"
  },
  "message": "Document uploaded successfully. Converting to PDF..."
}
```

---

### Get Document Details

**Endpoint:** `GET /api/documents/{document_id}`  
**Auth Required:** Yes

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 789,
    "document_name": "Real Estate Contract - 123 Main St",
    "document_type": "Real Estate Contract",
    "description": "Contract for property at 123 Main St",
    "status": "partially_signed",
    "file_type": "docx",
    "original_filename": "contract_template.docx",
    "pdf_filename": "contract_template.pdf",
    "file_hash": "abc123def456...",
    "file_size_bytes": 245678,
    "conversion_status": "completed",
    "created_by": {
      "id": 123,
      "name": "Sarah Agent",
      "email": "agent1@abc-re.com"
    },
    "signers": [
      {
        "id": 1,
        "name": "Jane Client",
        "email": "jane@client.com",
        "phone": "+972-50-1111111",
        "signing_order": 1,
        "status": "signed",
        "sent_at": "2024-10-15T10:30:00Z",
        "signed_at": "2024-10-15T14:47:50Z",
        "ip_address": "5.6.7.8"
      },
      {
        "id": 2,
        "name": "John Client",
        "email": "john@client.com",
        "phone": "+972-50-2222222",
        "signing_order": 2,
        "status": "pending",
        "sent_at": "2024-10-15T14:48:00Z"
      }
    ],
    "created_at": "2024-10-15T10:00:00Z",
    "sent_at": "2024-10-15T10:30:00Z",
    "signing_deadline": "2024-10-20T23:59:59Z"
  }
}
```

---

### Add Signer

**Endpoint:** `POST /api/documents/{document_id}/signers`  
**Auth Required:** Yes

**Request:**
```json
{
  "signer_name": "Jane Client",
  "signer_email": "jane@client.com",
  "signer_phone": "+972-50-1111111",
  "signing_order": 1,
  "send_immediately": false
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": 3,
    "document_id": 789,
    "signer_name": "Jane Client",
    "signer_email": "jane@client.com",
    "signing_order": 1,
    "status": "pending",
    "unique_token": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "token_expires_at": "2024-10-19T14:30:00Z",
    "created_at": "2024-10-17T14:30:00Z"
  },
  "message": "Signer added successfully"
}
```

---

### Send Document for Signing

**Endpoint:** `POST /api/documents/{document_id}/send`  
**Auth Required:** Yes

**Request:**
```json
{
  "message": "Please review and sign this contract.",
  "send_via": ["email", "whatsapp"],
  "signing_deadline_hours": 48
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "document_id": 789,
    "signers_notified": 2,
    "notifications_sent": {
      "email": 2,
      "whatsapp": 2,
      "sms": 0
    },
    "sent_at": "2024-10-17T14:30:00Z",
    "signing_deadline": "2024-10-19T14:30:00Z"
  },
  "message": "Document sent for signing"
}
```

---

### Download Document

**Endpoint:** `GET /api/documents/{document_id}/download`  
**Auth Required:** Yes

**Query Parameters:**
- `version` (string: original, pdf, signed - default: signed)

**Response (200 OK):**
```
Content-Type: application/pdf
Content-Disposition: attachment; filename="contract_signed.pdf"

<binary PDF data>
```

---

### Get Document Audit Trail

**Endpoint:** `GET /api/documents/{document_id}/audit-trail`  
**Auth Required:** Yes

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "document_id": 789,
    "document_name": "Real Estate Contract",
    "events": [
      {
        "timestamp": "2024-10-15T10:00:00Z",
        "event_type": "document_created",
        "actor": "Sarah Agent (agent1@abc-re.com)",
        "ip_address": "1.2.3.4",
        "description": "Document created"
      },
      {
        "timestamp": "2024-10-15T10:30:00Z",
        "event_type": "document_sent",
        "actor": "Sarah Agent",
        "recipients": ["jane@client.com", "john@client.com"],
        "description": "Document sent to 2 signers"
      },
      {
        "timestamp": "2024-10-15T14:45:00Z",
        "event_type": "signing_link_opened",
        "actor": "jane@client.com",
        "ip_address": "5.6.7.8",
        "location": "Tel Aviv, Israel",
        "description": "Signing link opened"
      },
      {
        "timestamp": "2024-10-15T14:47:50Z",
        "event_type": "signature_completed",
        "actor": "jane@client.com",
        "ip_address": "5.6.7.8",
        "device": "iPhone 13 Pro, iOS 17",
        "description": "Document signed"
      }
    ]
  }
}
```

---

### Cancel Document

**Endpoint:** `POST /api/documents/{document_id}/cancel`  
**Auth Required:** Yes

**Request:**
```json
{
  "reason": "Client requested changes"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Document cancelled successfully",
  "timestamp": "2024-10-17T14:40:00Z"
}
```

---

## ✍️ Signing API (Public - No Auth)

### Get Signing Page Info

**Endpoint:** `GET /api/signing/{token}`  
**Auth Required:** No

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "signer": {
      "name": "Jane Client",
      "email": "jane@client.com"
    },
    "document": {
      "name": "Real Estate Contract",
      "created_by": "ABC Real Estate",
      "sent_at": "2024-10-15T10:30:00Z"
    },
    "status": "pending",
    "expires_at": "2024-10-19T14:30:00Z",
    "is_expired": false,
    "signing_order": 1,
    "depends_on_completed": true
  }
}
```

**Errors:**
- `404` Token not found
- `410` Token expired
- `400` Already signed

---

### View Document PDF

**Endpoint:** `GET /api/signing/{token}/document`  
**Auth Required:** No

**Response (200 OK):**
```
Content-Type: application/pdf

<binary PDF data>
```

---

### Submit Signature

**Endpoint:** `POST /api/signing/{token}/sign`  
**Auth Required:** No  
**Content-Type:** `multipart/form-data`

**Request:**
```
POST /api/signing/{token}/sign
Content-Type: multipart/form-data

signature_image: <base64 PNG data>
signer_name: "Jane Client"
signer_id_number: "123456789" (optional)
terms_accepted: true
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "signer_id": 1,
    "document_id": 789,
    "signed_at": "2024-10-17T14:47:50Z",
    "ip_address": "5.6.7.8",
    "location": "Tel Aviv, Israel"
  },
  "message": "Document signed successfully. A copy has been sent to your email."
}
```

**Errors:**
- `400` Invalid signature data
- `404` Token not found
- `410` Token expired
- `409` Already signed
- `403` Waiting for previous signer

---

### Decline Signing

**Endpoint:** `POST /api/signing/{token}/decline`  
**Auth Required:** No

**Request:**
```json
{
  "reason": "I need more time to review"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Signing request declined",
  "timestamp": "2024-10-17T14:50:00Z"
}
```

---

## 📊 Reports API

### My Activity Report

**Endpoint:** `GET /api/reports/my-activity`  
**Auth Required:** Yes

**Query Parameters:**
- `date_from` (date, default: 30 days ago)
- `date_to` (date, default: today)
- `format` (string: json, pdf, excel, csv - default: json)

**Response (200 OK - JSON):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 123,
      "name": "Sarah Agent",
      "email": "agent1@abc-re.com"
    },
    "period": {
      "start": "2024-09-17",
      "end": "2024-10-17"
    },
    "summary": {
      "documents_created": 15,
      "documents_sent": 12,
      "documents_signed": 10,
      "documents_pending": 2,
      "login_count": 47,
      "last_login": "2024-10-17T14:30:00Z"
    },
    "timeline": [
      {
        "date": "2024-10-17",
        "actions": [
          {
            "time": "14:30:00",
            "action": "document_created",
            "details": "Created: Real Estate Contract"
          }
        ]
      }
    ]
  }
}
```

**Response (200 OK - PDF):**
```
Content-Type: application/pdf
Content-Disposition: attachment; filename="activity_report_2024-10-17.pdf"

<binary PDF data>
```

---

### Company Activity Report

**Endpoint:** `GET /api/reports/company-activity`  
**Auth Required:** Yes (company_admin or super_admin)

**Query Parameters:**
- `date_from` (date)
- `date_to` (date)
- `format` (string: json, pdf, excel, csv)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "company": {
      "id": 1,
      "name": "ABC Real Estate"
    },
    "period": {
      "start": "2024-10-01",
      "end": "2024-10-31"
    },
    "statistics": {
      "documents": {
        "total": 156,
        "signed": 142,
        "pending": 14,
        "cancelled": 0,
        "success_rate": 91.0
      },
      "users": {
        "total": 5,
        "active": 4
      },
      "performance": {
        "avg_time_to_sign": "2.5 hours",
        "fastest_sign": "5 minutes",
        "slowest_sign": "3 days"
      }
    },
    "top_users": [
      {
        "name": "Sarah Agent",
        "email": "agent1@abc-re.com",
        "documents_created": 45
      }
    ]
  }
}
```

---

### System Report

**Endpoint:** `GET /api/reports/system`  
**Auth Required:** Yes (super_admin only)

**Query Parameters:**
- `date_from` (date)
- `date_to` (date)
- `format` (string: json, pdf, excel)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "period": {
      "start": "2024-10-01",
      "end": "2024-10-31"
    },
    "companies": {
      "total": 23,
      "active": 20,
      "suspended": 3,
      "new_this_month": 2
    },
    "documents": {
      "total_created": 2345,
      "total_signed": 2100,
      "success_rate": 89.5
    },
    "system_health": {
      "uptime": "99.8%",
      "emails_sent": 4690,
      "emails_failed": 23,
      "storage_used_gb": 2.3,
      "api_calls": 45678
    }
  }
}
```

---

## 🔔 Notifications API

### Send Test Email

**Endpoint:** `POST /api/notifications/test-email`  
**Auth Required:** Yes

**Request:**
```json
{
  "to_email": "test@example.com",
  "subject": "Test Email",
  "message": "This is a test email from SignFlow"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Test email sent successfully",
  "timestamp": "2024-10-17T14:30:00Z"
}
```

---

## ❌ Error Responses

### Standard Error Format

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request data",
    "details": {
      "email": ["Invalid email format"],
      "password": ["Password must be at least 8 characters"]
    }
  },
  "timestamp": "2024-10-17T14:30:00Z"
}
```

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| VALIDATION_ERROR | 400 | Invalid request data |
| UNAUTHORIZED | 401 | Not authenticated |
| FORBIDDEN | 403 | Not authorized |
| NOT_FOUND | 404 | Resource not found |
| CONFLICT | 409 | Resource already exists |
| RATE_LIMIT_EXCEEDED | 429 | Too many requests |
| INTERNAL_ERROR | 500 | Server error |
| SERVICE_UNAVAILABLE | 503 | Service temporarily down |

---

## 🔒 Rate Limiting

```
Authentication endpoints: 5 requests/minute
General API: 100 requests/minute per user
Upload endpoints: 10 requests/minute
```

**Rate Limit Headers:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1634483400
```

---

## 📡 Webhooks (Future)

### Available Events

```
document.created
document.sent
document.signed
document.completed
document.declined
document.expired
signer.opened
signer.signed
user.created
company.created
```

### Webhook Payload

```json
{
  "event": "document.signed",
  "timestamp": "2024-10-17T14:47:50Z",
  "data": {
    "document_id": 789,
    "signer_id": 1,
    "signer_email": "jane@client.com",
    "signed_at": "2024-10-17T14:47:50Z"
  }
}
```

---

**API Version:** 1.0  
**Last Updated:** 2024-10-17

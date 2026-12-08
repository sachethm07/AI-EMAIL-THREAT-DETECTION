from typing import Literal

from pydantic import BaseModel, EmailStr, Field


class Register(BaseModel):
    email: EmailStr
    name: str = Field(min_length=1, max_length=80)
    password: str = Field(min_length=8, max_length=72)
    role: Literal["viewer", "analyst"] = "analyst"
    terms_accepted: bool = Field(default=False)
    terms_version: str = Field(default="2026-11-v1", max_length=32)


class TermsMetadata(BaseModel):
    version: str
    effective_date: str
    title: str
    status: str
    privacy_policy_status: str


class Login(BaseModel):
    email: EmailStr
    password: str = Field(max_length=72)


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str


class RoleUpdate(BaseModel):
    role: Literal["viewer", "analyst", "admin"]


class UserStatusUpdate(BaseModel):
    disabled: bool


class AnalyzeRequest(BaseModel):
    raw_email: str = Field(min_length=20, max_length=5_000_000)


class IocIn(BaseModel):
    type: Literal["ip", "domain", "url", "email", "hash"]
    value: str = Field(min_length=1, max_length=2000)
    severity: Literal["low", "medium", "high"] = "high"
    source: str = Field(default="manual", max_length=80)


class KeyConfig(BaseModel):
    api_key: str = Field(min_length=8, max_length=150)


class SmtpConfig(BaseModel):
    smtp_host: str = Field(min_length=1, max_length=200)
    smtp_port: int = Field(default=587, ge=1, le=65535)
    smtp_user: str = Field(default="", max_length=120)
    smtp_password: str = Field(default="", max_length=120)
    alert_from: str = Field(default="", max_length=120)
    alert_to: str = Field(default="", max_length=120)


class ImapConfig(BaseModel):
    imap_enabled: bool = True
    imap_host: str = Field(min_length=1, max_length=200)
    imap_user: str = Field(default="", max_length=120)
    imap_password: str = Field(default="", max_length=120)
    imap_poll_seconds: int = Field(default=120, ge=10, le=3600)

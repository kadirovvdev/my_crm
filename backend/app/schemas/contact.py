from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


class ContactBase(BaseModel):
    first_name: str
    last_name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    mobile: Optional[str] = None
    title: Optional[str] = None
    department: Optional[str] = None
    status: str = "active"
    source: Optional[str] = None
    notes: Optional[str] = None
    avatar_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    twitter_url: Optional[str] = None
    website: Optional[str] = None
    address_street: Optional[str] = None
    address_city: Optional[str] = None
    address_state: Optional[str] = None
    address_country: Optional[str] = None
    address_zip: Optional[str] = None
    tags: Optional[str] = None
    company_id: Optional[int] = None


class ContactCreate(ContactBase):
    pass


class ContactUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    mobile: Optional[str] = None
    title: Optional[str] = None
    department: Optional[str] = None
    status: Optional[str] = None
    source: Optional[str] = None
    notes: Optional[str] = None
    avatar_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    website: Optional[str] = None
    address_street: Optional[str] = None
    address_city: Optional[str] = None
    address_state: Optional[str] = None
    address_country: Optional[str] = None
    address_zip: Optional[str] = None
    tags: Optional[str] = None
    company_id: Optional[int] = None
    owner_id: Optional[int] = None
    is_active: Optional[bool] = None


class CompanyBasic(BaseModel):
    id: int
    name: str
    model_config = {"from_attributes": True}


class OwnerBasic(BaseModel):
    id: int
    full_name: str
    email: str
    model_config = {"from_attributes": True}


class ContactResponse(ContactBase):
    id: int
    is_active: bool
    owner_id: Optional[int] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    company: Optional[CompanyBasic] = None
    owner: Optional[OwnerBasic] = None

    model_config = {"from_attributes": True}


class ContactList(BaseModel):
    id: int
    first_name: str
    last_name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    title: Optional[str] = None
    status: str
    company: Optional[CompanyBasic] = None
    owner: Optional[OwnerBasic] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class PaginatedContacts(BaseModel):
    items: List[ContactList]
    total: int
    page: int
    size: int
    pages: int

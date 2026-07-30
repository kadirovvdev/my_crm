from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class CompanyBase(BaseModel):
    name: str
    domain: Optional[str] = None
    industry: Optional[str] = None
    size: Optional[str] = None
    annual_revenue: Optional[float] = None
    phone: Optional[str] = None
    website: Optional[str] = None
    email: Optional[str] = None
    description: Optional[str] = None
    logo_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    address_street: Optional[str] = None
    address_city: Optional[str] = None
    address_state: Optional[str] = None
    address_country: Optional[str] = None
    address_zip: Optional[str] = None
    tags: Optional[str] = None
    status: str = "active"


class CompanyCreate(CompanyBase):
    pass


class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    domain: Optional[str] = None
    industry: Optional[str] = None
    size: Optional[str] = None
    annual_revenue: Optional[float] = None
    phone: Optional[str] = None
    website: Optional[str] = None
    email: Optional[str] = None
    description: Optional[str] = None
    logo_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    address_street: Optional[str] = None
    address_city: Optional[str] = None
    address_state: Optional[str] = None
    address_country: Optional[str] = None
    address_zip: Optional[str] = None
    tags: Optional[str] = None
    status: Optional[str] = None
    is_active: Optional[bool] = None
    owner_id: Optional[int] = None


class OwnerBasic(BaseModel):
    id: int
    full_name: str
    email: str
    model_config = {"from_attributes": True}


class CompanyResponse(CompanyBase):
    id: int
    is_active: bool
    owner_id: Optional[int] = None
    owner: Optional[OwnerBasic] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    contact_count: Optional[int] = 0
    deal_count: Optional[int] = 0

    model_config = {"from_attributes": True}


class CompanyList(BaseModel):
    id: int
    name: str
    industry: Optional[str] = None
    size: Optional[str] = None
    status: str
    owner: Optional[OwnerBasic] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class PaginatedCompanies(BaseModel):
    items: List[CompanyList]
    total: int
    page: int
    size: int
    pages: int

from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, date


class PipelineStageResponse(BaseModel):
    id: int
    name: str
    order: int
    color: str
    is_active: bool

    model_config = {"from_attributes": True}


class DealBase(BaseModel):
    title: str
    value: float = 0.0
    currency: str = "USD"
    probability: int = 0
    status: str = "open"
    priority: str = "medium"
    expected_close_date: Optional[date] = None
    description: Optional[str] = None
    tags: Optional[str] = None
    stage_id: Optional[int] = None
    contact_id: Optional[int] = None
    company_id: Optional[int] = None


class DealCreate(DealBase):
    pass


class DealUpdate(BaseModel):
    title: Optional[str] = None
    value: Optional[float] = None
    currency: Optional[str] = None
    probability: Optional[int] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    expected_close_date: Optional[date] = None
    actual_close_date: Optional[date] = None
    description: Optional[str] = None
    lost_reason: Optional[str] = None
    tags: Optional[str] = None
    stage_id: Optional[int] = None
    contact_id: Optional[int] = None
    company_id: Optional[int] = None
    owner_id: Optional[int] = None
    is_active: Optional[bool] = None


class BasicRef(BaseModel):
    id: int
    model_config = {"from_attributes": True}


class ContactBasic(BasicRef):
    first_name: str
    last_name: str
    email: Optional[str] = None


class CompanyBasic(BasicRef):
    name: str


class OwnerBasic(BasicRef):
    full_name: str
    email: str


class DealResponse(DealBase):
    id: int
    is_active: bool
    owner_id: Optional[int] = None
    actual_close_date: Optional[date] = None
    lost_reason: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    stage: Optional[PipelineStageResponse] = None
    contact: Optional[ContactBasic] = None
    company: Optional[CompanyBasic] = None
    owner: Optional[OwnerBasic] = None

    model_config = {"from_attributes": True}


class DealList(BaseModel):
    id: int
    title: str
    value: float
    currency: str
    status: str
    priority: str
    probability: int
    expected_close_date: Optional[date] = None
    stage: Optional[PipelineStageResponse] = None
    contact: Optional[ContactBasic] = None
    company: Optional[CompanyBasic] = None
    owner: Optional[OwnerBasic] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class PaginatedDeals(BaseModel):
    items: List[DealList]
    total: int
    page: int
    size: int
    pages: int

from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    status: str = "pending"
    priority: str = "medium"
    type: str = "task"
    due_date: Optional[datetime] = None
    reminder_at: Optional[datetime] = None
    notes: Optional[str] = None
    assignee_id: Optional[int] = None
    contact_id: Optional[int] = None
    deal_id: Optional[int] = None
    company_id: Optional[int] = None


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    type: Optional[str] = None
    due_date: Optional[datetime] = None
    reminder_at: Optional[datetime] = None
    notes: Optional[str] = None
    assignee_id: Optional[int] = None
    contact_id: Optional[int] = None
    deal_id: Optional[int] = None
    company_id: Optional[int] = None
    completed_at: Optional[datetime] = None
    is_active: Optional[bool] = None


class AssigneeBasic(BaseModel):
    id: int
    full_name: str
    email: str
    model_config = {"from_attributes": True}


class ContactBasic(BaseModel):
    id: int
    first_name: str
    last_name: str
    model_config = {"from_attributes": True}


class DealBasic(BaseModel):
    id: int
    title: str
    model_config = {"from_attributes": True}


class TaskResponse(TaskBase):
    id: int
    is_active: bool
    completed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    assignee: Optional[AssigneeBasic] = None
    contact: Optional[ContactBasic] = None
    deal: Optional[DealBasic] = None

    model_config = {"from_attributes": True}


class TaskList(BaseModel):
    id: int
    title: str
    status: str
    priority: str
    type: str
    due_date: Optional[datetime] = None
    assignee: Optional[AssigneeBasic] = None
    contact: Optional[ContactBasic] = None
    deal: Optional[DealBasic] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class PaginatedTasks(BaseModel):
    items: List[TaskList]
    total: int
    page: int
    size: int
    pages: int

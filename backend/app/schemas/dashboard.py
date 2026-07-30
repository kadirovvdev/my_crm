from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class DashboardStats(BaseModel):
    total_contacts: int
    new_contacts_this_month: int
    total_companies: int
    total_deals: int
    open_deals: int
    won_deals: int
    lost_deals: int
    total_pipeline_value: float
    won_revenue_this_month: float
    tasks_pending: int
    tasks_due_today: int
    tasks_overdue: int


class DealByStage(BaseModel):
    stage_name: str
    stage_color: str
    deal_count: int
    total_value: float


class RevenueDataPoint(BaseModel):
    month: str
    revenue: float
    deals_won: int


class RecentActivity(BaseModel):
    id: int
    type: str
    title: str
    description: Optional[str] = None
    created_at: datetime
    user_name: Optional[str] = None


class TopDeal(BaseModel):
    id: int
    title: str
    value: float
    currency: str
    status: str
    stage_name: Optional[str] = None
    contact_name: Optional[str] = None


class DashboardResponse(BaseModel):
    stats: DashboardStats
    deals_by_stage: List[DealByStage]
    revenue_trend: List[RevenueDataPoint]
    recent_activities: List[RecentActivity]
    top_deals: List[TopDeal]

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, extract
from datetime import datetime, timezone, date
from typing import List

from app.db.session import get_db
from app.models.user import User
from app.models.contact import Contact
from app.models.company import Company
from app.models.deal import Deal, PipelineStage
from app.models.task import Task
from app.models.activity import Activity
from app.schemas.dashboard import (
    DashboardResponse, DashboardStats, DealByStage,
    RevenueDataPoint, RecentActivity, TopDeal
)
from app.api.deps import get_current_user

router = APIRouter()


@router.get("/", response_model=DashboardResponse)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    now = datetime.now(timezone.utc)
    current_month = now.month
    current_year = now.year
    today = now.date()

    # ── Stats ──────────────────────────────────────────────────────────────
    total_contacts = db.query(Contact).filter(Contact.is_active == True).count()

    new_contacts_month = db.query(Contact).filter(
        Contact.is_active == True,
        extract("month", Contact.created_at) == current_month,
        extract("year", Contact.created_at) == current_year,
    ).count()

    total_companies = db.query(Company).filter(Company.is_active == True).count()
    total_deals = db.query(Deal).filter(Deal.is_active == True).count()

    open_deals = db.query(Deal).filter(Deal.is_active == True, Deal.status == "open").count()
    won_deals = db.query(Deal).filter(Deal.is_active == True, Deal.status == "won").count()
    lost_deals = db.query(Deal).filter(Deal.is_active == True, Deal.status == "lost").count()

    total_pipeline = db.query(func.coalesce(func.sum(Deal.value), 0)).filter(
        Deal.is_active == True, Deal.status == "open"
    ).scalar()

    won_revenue_month = db.query(func.coalesce(func.sum(Deal.value), 0)).filter(
        Deal.is_active == True,
        Deal.status == "won",
        extract("month", Deal.updated_at) == current_month,
        extract("year", Deal.updated_at) == current_year,
    ).scalar()

    tasks_pending = db.query(Task).filter(Task.is_active == True, Task.status == "pending").count()
    tasks_due_today = db.query(Task).filter(
        Task.is_active == True,
        Task.status != "completed",
        func.date(Task.due_date) == today,
    ).count()
    tasks_overdue = db.query(Task).filter(
        Task.is_active == True,
        Task.status != "completed",
        Task.due_date < now,
    ).count()

    stats = DashboardStats(
        total_contacts=total_contacts,
        new_contacts_this_month=new_contacts_month,
        total_companies=total_companies,
        total_deals=total_deals,
        open_deals=open_deals,
        won_deals=won_deals,
        lost_deals=lost_deals,
        total_pipeline_value=float(total_pipeline or 0),
        won_revenue_this_month=float(won_revenue_month or 0),
        tasks_pending=tasks_pending,
        tasks_due_today=tasks_due_today,
        tasks_overdue=tasks_overdue,
    )

    # ── Deals by stage ─────────────────────────────────────────────────────
    stages = db.query(PipelineStage).filter(PipelineStage.is_active == True).order_by(PipelineStage.order).all()
    deals_by_stage = []
    for stage in stages:
        count = db.query(Deal).filter(Deal.stage_id == stage.id, Deal.is_active == True, Deal.status == "open").count()
        value = db.query(func.coalesce(func.sum(Deal.value), 0)).filter(
            Deal.stage_id == stage.id, Deal.is_active == True, Deal.status == "open"
        ).scalar()
        deals_by_stage.append(DealByStage(
            stage_name=stage.name,
            stage_color=stage.color,
            deal_count=count,
            total_value=float(value or 0),
        ))

    # ── Revenue trend (last 6 months) ──────────────────────────────────────
    revenue_trend = []
    month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    for i in range(5, -1, -1):
        m = (current_month - i - 1) % 12 + 1
        y = current_year if current_month - i > 0 else current_year - 1
        rev = db.query(func.coalesce(func.sum(Deal.value), 0)).filter(
            Deal.status == "won",
            extract("month", Deal.updated_at) == m,
            extract("year", Deal.updated_at) == y,
        ).scalar()
        count = db.query(Deal).filter(
            Deal.status == "won",
            extract("month", Deal.updated_at) == m,
            extract("year", Deal.updated_at) == y,
        ).count()
        revenue_trend.append(RevenueDataPoint(
            month=month_names[m - 1],
            revenue=float(rev or 0),
            deals_won=count,
        ))

    # ── Recent activities ──────────────────────────────────────────────────
    recent_acts_raw = (
        db.query(Activity, User)
        .outerjoin(User, Activity.user_id == User.id)
        .filter(Activity.is_active == True)
        .order_by(Activity.created_at.desc())
        .limit(10)
        .all()
    )
    recent_activities = [
        RecentActivity(
            id=act.id,
            type=act.type,
            title=act.title,
            description=act.description,
            created_at=act.created_at,
            user_name=user.full_name if user else None,
        )
        for act, user in recent_acts_raw
    ]

    # ── Top deals ──────────────────────────────────────────────────────────
    top_deals_raw = (
        db.query(Deal, PipelineStage, Contact)
        .outerjoin(PipelineStage, Deal.stage_id == PipelineStage.id)
        .outerjoin(Contact, Deal.contact_id == Contact.id)
        .filter(Deal.is_active == True, Deal.status == "open")
        .order_by(Deal.value.desc())
        .limit(5)
        .all()
    )
    top_deals = [
        TopDeal(
            id=deal.id,
            title=deal.title,
            value=deal.value,
            currency=deal.currency,
            status=deal.status,
            stage_name=stage.name if stage else None,
            contact_name=f"{contact.first_name} {contact.last_name}" if contact else None,
        )
        for deal, stage, contact in top_deals_raw
    ]

    return DashboardResponse(
        stats=stats,
        deals_by_stage=deals_by_stage,
        revenue_trend=revenue_trend,
        recent_activities=recent_activities,
        top_deals=top_deals,
    )

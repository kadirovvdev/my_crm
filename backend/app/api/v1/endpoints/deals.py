from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session, joinedload
from typing import Optional, List
import math

from app.db.session import get_db
from app.models.user import User
from app.models.deal import Deal, PipelineStage
from app.models.activity import Activity
from app.schemas.deal import (
    DealCreate, DealUpdate, DealResponse, DealList,
    PaginatedDeals, PipelineStageResponse
)
from app.api.deps import get_current_user, get_pagination

router = APIRouter()


@router.get("/stages", response_model=List[PipelineStageResponse])
def get_pipeline_stages(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(PipelineStage).filter(PipelineStage.is_active == True).order_by(PipelineStage.order).all()


@router.get("/", response_model=PaginatedDeals)
def list_deals(
    search: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    stage_id: Optional[int] = Query(None),
    priority: Optional[str] = Query(None),
    owner_id: Optional[int] = Query(None),
    min_value: Optional[float] = Query(None),
    max_value: Optional[float] = Query(None),
    pagination: dict = Depends(get_pagination),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Deal).options(
        joinedload(Deal.stage),
        joinedload(Deal.contact),
        joinedload(Deal.company),
        joinedload(Deal.owner),
    ).filter(Deal.is_active == True)

    if search:
        query = query.filter(Deal.title.ilike(f"%{search}%"))
    if status:
        query = query.filter(Deal.status == status)
    if stage_id:
        query = query.filter(Deal.stage_id == stage_id)
    if priority:
        query = query.filter(Deal.priority == priority)
    if owner_id:
        query = query.filter(Deal.owner_id == owner_id)
    if min_value is not None:
        query = query.filter(Deal.value >= min_value)
    if max_value is not None:
        query = query.filter(Deal.value <= max_value)

    total = query.count()
    items = query.order_by(Deal.created_at.desc()).offset(pagination["skip"]).limit(pagination["size"]).all()
    pages = math.ceil(total / pagination["size"]) if total > 0 else 1

    return PaginatedDeals(
        items=[DealList.model_validate(d) for d in items],
        total=total,
        page=pagination["page"],
        size=pagination["size"],
        pages=pages,
    )


@router.post("/", response_model=DealResponse, status_code=status.HTTP_201_CREATED)
def create_deal(
    payload: DealCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deal = Deal(**payload.model_dump(), owner_id=current_user.id)
    db.add(deal)
    db.flush()

    activity = Activity(
        type="deal_created",
        title=f"Deal created: {deal.title}",
        user_id=current_user.id,
        deal_id=deal.id,
    )
    db.add(activity)
    db.commit()
    db.refresh(deal)
    return deal


@router.get("/{deal_id}", response_model=DealResponse)
def get_deal(
    deal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deal = db.query(Deal).options(
        joinedload(Deal.stage),
        joinedload(Deal.contact),
        joinedload(Deal.company),
        joinedload(Deal.owner),
    ).filter(Deal.id == deal_id, Deal.is_active == True).first()
    if not deal:
        raise HTTPException(status_code=404, detail="Deal not found")
    return deal


@router.put("/{deal_id}", response_model=DealResponse)
def update_deal(
    deal_id: int,
    payload: DealUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deal = db.query(Deal).filter(Deal.id == deal_id, Deal.is_active == True).first()
    if not deal:
        raise HTTPException(status_code=404, detail="Deal not found")

    update_data = payload.model_dump(exclude_unset=True)
    old_status = deal.status

    for field, value in update_data.items():
        setattr(deal, field, value)

    if "status" in update_data and update_data["status"] != old_status:
        activity = Activity(
            type="deal_status_changed",
            title=f"Deal status changed to {deal.status}: {deal.title}",
            user_id=current_user.id,
            deal_id=deal.id,
        )
        db.add(activity)

    db.commit()
    db.refresh(deal)
    return deal


@router.delete("/{deal_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_deal(
    deal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deal = db.query(Deal).filter(Deal.id == deal_id).first()
    if not deal:
        raise HTTPException(status_code=404, detail="Deal not found")
    deal.is_active = False
    db.commit()

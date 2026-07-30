from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session, joinedload
from typing import Optional
import math

from app.db.session import get_db
from app.models.user import User
from app.models.company import Company
from app.models.contact import Contact
from app.models.deal import Deal
from app.models.activity import Activity
from app.schemas.company import (
    CompanyCreate, CompanyUpdate, CompanyResponse,
    CompanyList, PaginatedCompanies
)
from app.api.deps import get_current_user, get_pagination

router = APIRouter()


@router.get("/", response_model=PaginatedCompanies)
def list_companies(
    search: Optional[str] = Query(None),
    industry: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    pagination: dict = Depends(get_pagination),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Company).options(joinedload(Company.owner)).filter(Company.is_active == True)

    if search:
        query = query.filter(Company.name.ilike(f"%{search}%"))
    if industry:
        query = query.filter(Company.industry == industry)
    if status:
        query = query.filter(Company.status == status)

    total = query.count()
    items = query.order_by(Company.created_at.desc()).offset(pagination["skip"]).limit(pagination["size"]).all()
    pages = math.ceil(total / pagination["size"]) if total > 0 else 1

    return PaginatedCompanies(
        items=[CompanyList.model_validate(c) for c in items],
        total=total,
        page=pagination["page"],
        size=pagination["size"],
        pages=pages,
    )


@router.post("/", response_model=CompanyResponse, status_code=status.HTTP_201_CREATED)
def create_company(
    payload: CompanyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    company = Company(**payload.model_dump(), owner_id=current_user.id)
    db.add(company)
    db.flush()

    activity = Activity(
        type="company_created",
        title=f"Company created: {company.name}",
        user_id=current_user.id,
        company_id=company.id,
    )
    db.add(activity)
    db.commit()
    db.refresh(company)

    company_data = CompanyResponse.model_validate(company)
    company_data.contact_count = db.query(Contact).filter(Contact.company_id == company.id, Contact.is_active == True).count()
    company_data.deal_count = db.query(Deal).filter(Deal.company_id == company.id, Deal.is_active == True).count()
    return company_data


@router.get("/{company_id}", response_model=CompanyResponse)
def get_company(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    company = db.query(Company).options(joinedload(Company.owner)).filter(
        Company.id == company_id, Company.is_active == True
    ).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    company_data = CompanyResponse.model_validate(company)
    company_data.contact_count = db.query(Contact).filter(Contact.company_id == company.id, Contact.is_active == True).count()
    company_data.deal_count = db.query(Deal).filter(Deal.company_id == company.id, Deal.is_active == True).count()
    return company_data


@router.put("/{company_id}", response_model=CompanyResponse)
def update_company(
    company_id: int,
    payload: CompanyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    company = db.query(Company).filter(Company.id == company_id, Company.is_active == True).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(company, field, value)

    activity = Activity(
        type="company_updated",
        title=f"Company updated: {company.name}",
        user_id=current_user.id,
        company_id=company.id,
    )
    db.add(activity)
    db.commit()
    db.refresh(company)
    return company


@router.delete("/{company_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_company(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    company.is_active = False
    db.commit()

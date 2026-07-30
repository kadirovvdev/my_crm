from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session, joinedload
from typing import Optional
import math

from app.db.session import get_db
from app.models.user import User
from app.models.contact import Contact
from app.models.activity import Activity
from app.schemas.contact import (
    ContactCreate, ContactUpdate, ContactResponse,
    ContactList, PaginatedContacts
)
from app.api.deps import get_current_user, get_pagination

router = APIRouter()


@router.get("/", response_model=PaginatedContacts)
def list_contacts(
    search: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    company_id: Optional[int] = Query(None),
    source: Optional[str] = Query(None),
    pagination: dict = Depends(get_pagination),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Contact).options(
        joinedload(Contact.company),
        joinedload(Contact.owner),
    ).filter(Contact.is_active == True)

    if search:
        query = query.filter(
            Contact.first_name.ilike(f"%{search}%")
            | Contact.last_name.ilike(f"%{search}%")
            | Contact.email.ilike(f"%{search}%")
        )
    if status:
        query = query.filter(Contact.status == status)
    if company_id:
        query = query.filter(Contact.company_id == company_id)
    if source:
        query = query.filter(Contact.source == source)

    total = query.count()
    items = query.order_by(Contact.created_at.desc()).offset(pagination["skip"]).limit(pagination["size"]).all()
    pages = math.ceil(total / pagination["size"]) if total > 0 else 1

    return PaginatedContacts(
        items=[ContactList.model_validate(c) for c in items],
        total=total,
        page=pagination["page"],
        size=pagination["size"],
        pages=pages,
    )


@router.post("/", response_model=ContactResponse, status_code=status.HTTP_201_CREATED)
def create_contact(
    payload: ContactCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    contact = Contact(**payload.model_dump(), owner_id=current_user.id)
    db.add(contact)
    db.flush()

    activity = Activity(
        type="contact_created",
        title=f"Contact created: {contact.first_name} {contact.last_name}",
        user_id=current_user.id,
        contact_id=contact.id,
    )
    db.add(activity)
    db.commit()
    db.refresh(contact)
    return contact


@router.get("/{contact_id}", response_model=ContactResponse)
def get_contact(
    contact_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    contact = db.query(Contact).options(
        joinedload(Contact.company),
        joinedload(Contact.owner),
    ).filter(Contact.id == contact_id, Contact.is_active == True).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    return contact


@router.put("/{contact_id}", response_model=ContactResponse)
def update_contact(
    contact_id: int,
    payload: ContactUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    contact = db.query(Contact).filter(Contact.id == contact_id, Contact.is_active == True).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(contact, field, value)

    activity = Activity(
        type="contact_updated",
        title=f"Contact updated: {contact.first_name} {contact.last_name}",
        user_id=current_user.id,
        contact_id=contact.id,
    )
    db.add(activity)
    db.commit()
    db.refresh(contact)
    return contact


@router.delete("/{contact_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_contact(
    contact_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    contact = db.query(Contact).filter(Contact.id == contact_id).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    contact.is_active = False
    db.commit()

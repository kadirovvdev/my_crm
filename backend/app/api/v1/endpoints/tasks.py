from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session, joinedload
from typing import Optional
from datetime import datetime, timezone
import math

from app.db.session import get_db
from app.models.user import User
from app.models.task import Task
from app.schemas.task import (
    TaskCreate, TaskUpdate, TaskResponse, TaskList, PaginatedTasks
)
from app.api.deps import get_current_user, get_pagination

router = APIRouter()


@router.get("/", response_model=PaginatedTasks)
def list_tasks(
    search: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    type: Optional[str] = Query(None),
    assignee_id: Optional[int] = Query(None),
    contact_id: Optional[int] = Query(None),
    deal_id: Optional[int] = Query(None),
    overdue: Optional[bool] = Query(None),
    pagination: dict = Depends(get_pagination),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Task).options(
        joinedload(Task.assignee),
        joinedload(Task.contact),
        joinedload(Task.deal),
    ).filter(Task.is_active == True)

    if search:
        query = query.filter(Task.title.ilike(f"%{search}%"))
    if status:
        query = query.filter(Task.status == status)
    if priority:
        query = query.filter(Task.priority == priority)
    if type:
        query = query.filter(Task.type == type)
    if assignee_id:
        query = query.filter(Task.assignee_id == assignee_id)
    if contact_id:
        query = query.filter(Task.contact_id == contact_id)
    if deal_id:
        query = query.filter(Task.deal_id == deal_id)
    if overdue is True:
        now = datetime.now(timezone.utc)
        query = query.filter(Task.due_date < now, Task.status != "completed")

    total = query.count()
    items = query.order_by(Task.due_date.asc().nullslast(), Task.created_at.desc()).offset(pagination["skip"]).limit(pagination["size"]).all()
    pages = math.ceil(total / pagination["size"]) if total > 0 else 1

    return PaginatedTasks(
        items=[TaskList.model_validate(t) for t in items],
        total=total,
        page=pagination["page"],
        size=pagination["size"],
        pages=pages,
    )


@router.post("/", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(
    payload: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task_data = payload.model_dump()
    if not task_data.get("assignee_id"):
        task_data["assignee_id"] = current_user.id

    task = Task(**task_data)
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@router.get("/my-tasks", response_model=PaginatedTasks)
def get_my_tasks(
    status: Optional[str] = Query(None),
    pagination: dict = Depends(get_pagination),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Task).options(
        joinedload(Task.contact),
        joinedload(Task.deal),
    ).filter(Task.assignee_id == current_user.id, Task.is_active == True)

    if status:
        query = query.filter(Task.status == status)

    total = query.count()
    items = query.order_by(Task.due_date.asc().nullslast()).offset(pagination["skip"]).limit(pagination["size"]).all()
    pages = math.ceil(total / pagination["size"]) if total > 0 else 1

    return PaginatedTasks(
        items=[TaskList.model_validate(t) for t in items],
        total=total,
        page=pagination["page"],
        size=pagination["size"],
        pages=pages,
    )


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = db.query(Task).options(
        joinedload(Task.assignee),
        joinedload(Task.contact),
        joinedload(Task.deal),
    ).filter(Task.id == task_id, Task.is_active == True).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: int,
    payload: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = db.query(Task).filter(Task.id == task_id, Task.is_active == True).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    update_data = payload.model_dump(exclude_unset=True)

    if update_data.get("status") == "completed" and task.status != "completed":
        update_data["completed_at"] = datetime.now(timezone.utc)

    for field, value in update_data.items():
        setattr(task, field, value)

    db.commit()
    db.refresh(task)
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    task.is_active = False
    db.commit()

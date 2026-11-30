from datetime import date, datetime
from typing import Annotated, Optional

from fastapi_users_db_sqlalchemy import SQLAlchemyBaseUserTable
from sqlalchemy import Boolean, Date, ForeignKey, String, UniqueConstraint, text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlmodel import SQLModel

from app.core.db import Base

int_primary_key = Annotated[int, mapped_column(primary_key=True)]

created_at = Annotated[
    datetime, mapped_column(server_default=text("TIMEZONE('utc', now())"))
]

updated_at = Annotated[
    datetime,
    mapped_column(
        server_default=text("TIMEZONE('utc', now())"),
        onupdate=text("TIMEZONE('utc', now())"),
    ),
]


class User(SQLAlchemyBaseUserTable[int], Base):
    id: Mapped[int_primary_key]
    email: Mapped[str] = mapped_column(
        String(length=320), unique=True, index=True, nullable=False
    )
    hashed_password: Mapped[str] = mapped_column(String(length=1024), nullable=False)
    first_name: Mapped[str | None]
    second_name: Mapped[str | None]
    ext_number: Mapped[str | None]
    telegram: Mapped[str | None]
    telegram_chat_id: Mapped[int | None] = mapped_column(nullable=True)
    inside_id: Mapped[int | None] = mapped_column(unique=True, nullable=True)
    mango_user_id: Mapped[int | None] = mapped_column(unique=True, nullable=True)
    is_working_remotely: Mapped[bool] = mapped_column(default=False)
    is_coordinator: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False, server_default="false"
    )
    is_female: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False, server_default="false"
    )
    is_manager: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False, server_default="true"
    )
    is_account_manager: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False, server_default="false"
    )
    is_cc_manager: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False, server_default="false"
    )
    is_outbound_manager: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False, server_default="false"
    )
    status_id: Mapped[int | None] = mapped_column(
        ForeignKey("status.id", ondelete="SET NULL"), index=True
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_superuser: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[created_at]
    updated_at: Mapped[updated_at]

    status: Mapped[Optional["Status"]] = relationship("Status", back_populates="users")
    busy_time: Mapped[Optional["BusyTime"]] = relationship(
        "BusyTime", back_populates="user", uselist=False
    )
    workload_snapshots: Mapped[list["UserWorkloadDailySnapshot"]] = relationship(
        "UserWorkloadDailySnapshot", back_populates="user"
    )

    def __repr__(self) -> str:
        return f"id: {self.id}, email: {self.email} first_name: {self.first_name} second_name: {self.second_name}"


class Status(Base):
    __tablename__ = "status"

    id: Mapped[int_primary_key]
    title: Mapped[str]
    is_deadline_required: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False, server_default="true"
    )
    priority: Mapped[int] = mapped_column(default=0, nullable=False, server_default="0")
    created_at: Mapped[created_at]
    updated_at: Mapped[updated_at]

    busy_times: Mapped[list["BusyTime"]] = relationship(
        "BusyTime",
        back_populates="status",
        cascade="save-update, merge, delete",
        passive_deletes=True,
    )
    users: Mapped[list["User"]] = relationship("User", back_populates="status")

    def __repr__(self) -> str:
        return f"id: {self.id}, title: {self.title}, is_deadline_required: {self.is_deadline_required}"

    def to_dict(self) -> dict[str, int | str | bool]:
        return {
            "id": self.id,
            "title": self.title,
            "isDeadlineRequired": self.is_deadline_required,
            "priority": self.priority,
        }


class BusyTime(Base):
    __tablename__ = "busy_time"

    id: Mapped[int_primary_key]
    status_id: Mapped[int] = mapped_column(
        ForeignKey("status.id", ondelete="CASCADE"), index=True
    )
    user_id: Mapped[int] = mapped_column(
        ForeignKey("user.id", ondelete="CASCADE"), unique=True, index=True
    )
    end_time: Mapped[datetime]
    created_at: Mapped[created_at]
    updated_at: Mapped[updated_at]

    user: Mapped["User"] = relationship("User", back_populates="busy_time")
    status: Mapped["Status"] = relationship("Status", back_populates="busy_times")

    def __repr__(self) -> str:
        return f"id: {self.id}, status_id: {self.status_id}, user_id: {self.user_id}, end_time: {self.end_time}"

    def to_dict(self) -> dict[str, int | str | None]:
        return {
            "id": self.id,
            "statusId": self.status_id,
            "userId": self.user_id,
            "endTime": self.end_time.isoformat() if self.end_time else None,
        }


class StatusHistory(Base):
    __tablename__ = "status_history"

    id: Mapped[int_primary_key]
    user_id: Mapped[int] = mapped_column(
        ForeignKey("user.id", ondelete="CASCADE"), index=True
    )
    old_status_id: Mapped[int | None] = mapped_column(
        ForeignKey("status.id", ondelete="SET NULL"), nullable=True
    )
    new_status_id: Mapped[int] = mapped_column(
        ForeignKey("status.id", ondelete="CASCADE"), index=True
    )
    start_time: Mapped[datetime]
    end_time: Mapped[datetime | None] = mapped_column(nullable=True)
    duration_seconds: Mapped[int | None] = mapped_column(nullable=True)
    created_at: Mapped[created_at]

    user: Mapped["User"] = relationship("User", foreign_keys=[user_id])
    old_status: Mapped[Optional["Status"]] = relationship(
        "Status", foreign_keys=[old_status_id]
    )
    new_status: Mapped["Status"] = relationship("Status", foreign_keys=[new_status_id])

    def __repr__(self) -> str:
        return f"id: {self.id}, user_id: {self.user_id}, old_status: {self.old_status_id}, new_status: {self.new_status_id}, start: {self.start_time}, end: {self.end_time}"

    def to_dict(self) -> dict[str, int | str | None]:
        return {
            "id": self.id,
            "userId": self.user_id,
            "oldStatusId": self.old_status_id,
            "newStatusId": self.new_status_id,
            "startTime": self.start_time.isoformat() if self.start_time else None,
            "endTime": self.end_time.isoformat() if self.end_time else None,
            "durationSeconds": self.duration_seconds,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }


class Message(SQLModel):
    message: str


class UserWorkloadDailySnapshot(Base):
    """End-of-workday workload counters captured at 16:00 UTC."""

    __tablename__ = "user_workload_daily_snapshot"
    __table_args__ = (
        UniqueConstraint(
            "user_id", "snapshot_date", name="uq_user_workload_snapshot_day"
        ),
    )

    id: Mapped[int_primary_key]
    user_id: Mapped[int] = mapped_column(
        ForeignKey("user.id", ondelete="CASCADE"), index=True
    )
    snapshot_date: Mapped[date] = mapped_column(Date, index=True)
    snapshot_at: Mapped[datetime]
    leads: Mapped[int | None]
    overdue_tasks: Mapped[int | None]
    open_conversations: Mapped[int | None]
    assigned_tickets: Mapped[int | None]
    created_at: Mapped[created_at]

    user: Mapped["User"] = relationship("User", back_populates="workload_snapshots")

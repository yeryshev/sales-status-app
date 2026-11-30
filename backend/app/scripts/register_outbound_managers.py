"""
Idempotent registration of outbound sales managers.

Fetches the outbound managers list from OUTBOUND_DATA_URL (JWT HS256),
then creates missing users / updates existing ones in the local DB.

Usage (from backend container / app root)::

    python -m app.scripts.register_outbound_managers
    python -m app.scripts.register_outbound_managers --dry-run

Env required: OUTBOUND_DATA_URL, OUTBOUND_DATA_SECRET, Postgres settings.
Does not overwrite local user.id — only fills profile fields and role flags.
"""

from __future__ import annotations

import argparse
import asyncio
import logging
import secrets
import sys

from fastapi_users.password import PasswordHelper
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import settings
from app.models import User
from app.outbound_data_service import fetch_outbound_managers, map_outbound_user_fields

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s",
)
logger = logging.getLogger("register_outbound_managers")

password_helper = PasswordHelper()


async def upsert_outbound_user(
    session: AsyncSession,
    fields: dict,
    *,
    dry_run: bool,
) -> str:
    email = fields["email"]
    result = await session.execute(
        select(User).where(func.lower(User.email) == email.lower())
    )
    user = result.scalar_one_or_none()

    profile_keys = (
        "first_name",
        "second_name",
        "telegram",
        "inside_id",
        "status_id",
        "is_active",
        "is_manager",
        "is_account_manager",
        "is_cc_manager",
        "is_outbound_manager",
        "is_coordinator",
        "is_verified",
    )

    if user is None:
        if dry_run:
            logger.info(
                "[dry-run] CREATE %s (inside_id=%s, %s %s)",
                email,
                fields["inside_id"],
                fields.get("first_name"),
                fields.get("second_name"),
            )
            return "created"

        hashed_password = password_helper.hash(secrets.token_urlsafe(32))
        user = User(
            email=email,
            hashed_password=hashed_password,
            first_name=fields.get("first_name"),
            second_name=fields.get("second_name"),
            telegram=fields.get("telegram"),
            inside_id=fields["inside_id"],
            status_id=fields["status_id"],
            is_active=fields["is_active"],
            is_manager=False,
            is_account_manager=False,
            is_cc_manager=False,
            is_outbound_manager=True,
            is_coordinator=False,
            is_superuser=False,
            is_verified=True,
            is_working_remotely=False,
            is_female=False,
        )
        session.add(user)
        logger.info(
            "CREATE %s (inside_id=%s, %s %s)",
            email,
            fields["inside_id"],
            fields.get("first_name"),
            fields.get("second_name"),
        )
        return "created"

    # Do not convert inbound / account / CC / superusers into outbound
    if not user.is_outbound_manager and (
        user.is_manager
        or user.is_account_manager
        or user.is_cc_manager
        or user.is_superuser
    ):
        logger.warning(
            "SKIP %s (id=%s) — already registered as another role "
            "(manager=%s account=%s cc=%s superuser=%s)",
            email,
            user.id,
            user.is_manager,
            user.is_account_manager,
            user.is_cc_manager,
            user.is_superuser,
        )
        return "skipped"

    changed = False
    for key in profile_keys:
        new_value = fields[key]
        if getattr(user, key) != new_value:
            if not dry_run:
                setattr(user, key, new_value)
            changed = True

    if changed:
        action = "updated"
        logger.info(
            "%s %s (id=%s, inside_id=%s)",
            "[dry-run] UPDATE" if dry_run else "UPDATE",
            email,
            user.id,
            fields["inside_id"],
        )
    else:
        action = "skipped"
        logger.info("SKIP %s (id=%s, already up to date)", email, user.id)

    return action


async def run(*, dry_run: bool) -> int:
    managers = await fetch_outbound_managers()
    logger.info("Fetched %s outbound managers", len(managers))

    engine = create_async_engine(str(settings.SQLALCHEMY_DATABASE_URI_ASYNC))
    session_factory = async_sessionmaker(engine, expire_on_commit=False)

    counts = {"created": 0, "updated": 0, "skipped": 0, "errors": 0}

    async with session_factory() as session:
        for item in managers:
            try:
                fields = map_outbound_user_fields(item)
                action = await upsert_outbound_user(session, fields, dry_run=dry_run)
                counts[action] += 1
            except Exception:
                counts["errors"] += 1
                logger.exception(
                    "Failed to process outbound item id=%s email=%s",
                    item.get("id"),
                    item.get("email"),
                )

        if dry_run:
            await session.rollback()
        else:
            await session.commit()

    await engine.dispose()

    logger.info(
        "Done. created=%s updated=%s skipped=%s errors=%s dry_run=%s",
        counts["created"],
        counts["updated"],
        counts["skipped"],
        counts["errors"],
        dry_run,
    )
    return 1 if counts["errors"] else 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Register outbound sales managers into the local database"
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Fetch and map users without writing to the database",
    )
    args = parser.parse_args(argv)
    return asyncio.run(run(dry_run=args.dry_run))


if __name__ == "__main__":
    sys.exit(main())

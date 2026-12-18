"""Create enquiries and email_delivery_logs tables.

Revision ID: 0001_initial
Revises:
Create Date: 2026-12-17 17:20:00
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0001_initial"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "enquiries",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("source", sa.String(length=32), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=True),
        sa.Column("phone", sa.String(length=24), nullable=False),
        sa.Column("service", sa.String(length=80), nullable=False),
        sa.Column("property_type", sa.String(length=80), nullable=True),
        sa.Column("budget", sa.String(length=80), nullable=False),
        sa.Column("message", sa.Text(), nullable=True),
        sa.Column("whatsapp_summary", sa.Text(), nullable=True),
        sa.Column("email_status", sa.String(length=24), nullable=False),
        sa.Column("admin_email_sent", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column(
            "visitor_autoreply_sent",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("false"),
        ),
        sa.Column("email_attempts", sa.Integer(), nullable=False, server_default=sa.text("0")),
        sa.Column("email_error", sa.Text(), nullable=True),
        sa.Column("last_email_attempt_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("status", sa.String(length=24), nullable=False, server_default=sa.text("'new'")),
        sa.Column("ip_address", sa.String(length=64), nullable=True),
        sa.Column("user_agent", sa.String(length=255), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_enquiries_source", "enquiries", ["source"], unique=False)
    op.create_index("ix_enquiries_email", "enquiries", ["email"], unique=False)
    op.create_index("ix_enquiries_email_status", "enquiries", ["email_status"], unique=False)
    op.create_index("ix_enquiries_status", "enquiries", ["status"], unique=False)
    op.create_index("ix_enquiries_created_at_desc", "enquiries", ["created_at"], unique=False)
    op.create_index(
        "ix_enquiries_source_status",
        "enquiries",
        ["source", "status"],
        unique=False,
    )

    op.create_table(
        "email_delivery_logs",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("enquiry_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("recipient_role", sa.String(length=24), nullable=False),
        sa.Column("recipient_email", sa.String(length=255), nullable=False),
        sa.Column("status", sa.String(length=24), nullable=False),
        sa.Column("error_message", sa.Text(), nullable=True),
        sa.Column(
            "attempted_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(["enquiry_id"], ["enquiries.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_email_delivery_logs_enquiry_id",
        "email_delivery_logs",
        ["enquiry_id"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index("ix_email_delivery_logs_enquiry_id", table_name="email_delivery_logs")
    op.drop_table("email_delivery_logs")
    op.drop_index("ix_enquiries_source_status", table_name="enquiries")
    op.drop_index("ix_enquiries_created_at_desc", table_name="enquiries")
    op.drop_index("ix_enquiries_status", table_name="enquiries")
    op.drop_index("ix_enquiries_email_status", table_name="enquiries")
    op.drop_index("ix_enquiries_email", table_name="enquiries")
    op.drop_index("ix_enquiries_source", table_name="enquiries")
    op.drop_table("enquiries")

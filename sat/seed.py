from __future__ import annotations

from sqlalchemy import select

from .db import get_session
from .models import User, TrainingModule, Organization, Campaign
from .templates.email.basic import DEFAULT_TEMPLATE_HTML


def run():
    with get_session() as session:
        org = session.execute(select(Organization).where(Organization.name == "Acme Corp")).scalar_one_or_none()
        if not org:
            org = Organization(name="Acme Corp")
            session.add(org)
            session.commit()
            session.refresh(org)

        # Users
        for email, name in [
            ("alice@example.com", "Alice Security"),
            ("bob@example.com", "Bob Employee"),
            ("carol@example.com", "Carol Staff"),
        ]:
            if not session.execute(select(User).where(User.email == email)).scalar_one_or_none():
                session.add(User(email=email, full_name=name, organization_id=org.id))

        # Training module
        if not session.execute(select(TrainingModule).where(TrainingModule.title == "Phishing Basics")).scalar_one_or_none():
            session.add(
                TrainingModule(
                    title="Phishing Basics",
                    description="Learn to identify phishing attempts",
                    content_url="https://example.com/training/phishing-basics",
                )
            )

        # Default campaign
        if not session.execute(select(Campaign).where(Campaign.name == "Welcome Campaign")).scalar_one_or_none():
            session.add(
                Campaign(
                    name="Welcome Campaign",
                    subject="Action Required: Verify recent sign-in",
                    from_address="security@example.com",
                    template_html=DEFAULT_TEMPLATE_HTML,
                )
            )

        session.commit()


if __name__ == "__main__":
    run()

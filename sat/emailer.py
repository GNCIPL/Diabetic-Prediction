from __future__ import annotations

import smtplib
from email.message import EmailMessage
from typing import Mapping
from jinja2 import Environment, BaseLoader

from .config import settings


def render_template(template_html: str, context: Mapping[str, str]) -> str:
    env = Environment(loader=BaseLoader(), autoescape=True)
    template = env.from_string(template_html)
    return template.render(**context)


def send_email(subject: str, to_email: str, html_body: str, from_email: str | None = None) -> None:
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = from_email or settings.smtp_from
    msg["To"] = to_email
    msg.set_content("This email requires an HTML-capable client.")
    msg.add_alternative(html_body, subtype="html")

    with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
        if settings.smtp_user and settings.smtp_password:
            server.starttls()
            server.login(settings.smtp_user, settings.smtp_password)
        server.send_message(msg)

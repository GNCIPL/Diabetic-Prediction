from typing import Optional
import smtplib
from email.message import EmailMessage
from jinja2 import Template
from ..core.config import settings


def render_template(subject: str, html_body: str, context: dict) -> tuple[str, str]:
    subject_t = Template(subject).render(**context)
    body_t = Template(html_body).render(**context)
    return subject_t, body_t


def send_email(to_email: str, subject: str, html_body: str, text_body: Optional[str] = None) -> None:
    if settings.smtp_host and settings.smtp_user and settings.smtp_password:
        msg = EmailMessage()
        msg["From"] = str(settings.smtp_from)
        msg["To"] = to_email
        msg["Subject"] = subject
        msg.set_content(text_body or "This email requires an HTML-capable client.")
        msg.add_alternative(html_body, subtype="html")

        with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as smtp:
            smtp.starttls()
            smtp.login(settings.smtp_user, settings.smtp_password)
            smtp.send_message(msg)
    else:
        # Fallback: log to stdout for demo/testing
        print(f"[EMAIL] To: {to_email}\nSubject: {subject}\n\n{html_body}")

"""Thin email helper — uses stdlib smtplib, no extra dependencies.

Sends a plain-text + HTML contact notification to the portfolio owner.
Raises on any failure so the caller (contact.py) can return a proper
HTTP error to the user.
"""

from __future__ import annotations

import logging
import smtplib
import ssl
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from app.core.config import settings

logger = logging.getLogger(__name__)


def send_contact_email(*, name: str, email: str, subject: str, message: str) -> None:
    """Send a contact form notification email synchronously.

    Designed to be called inside asyncio.to_thread().
    Raises on any failure so the caller can surface the error to the user.
    """
    if not settings.smtp_user or not settings.smtp_password:
        raise RuntimeError(
            "SMTP credentials are not configured. "
            "Set SMTP_USER and SMTP_PASSWORD in backend/.env."
        )

    plain = (
        f"New contact message from your portfolio\n"
        f"{'─' * 40}\n"
        f"Name:    {name}\n"
        f"Email:   {email}\n"
        f"Subject: {subject}\n\n"
        f"{message}\n"
    )

    html = f"""\
<html>
<body style="font-family:sans-serif;color:#1f2328;max-width:600px;margin:0 auto;padding:24px">
  <h2 style="margin-top:0;color:#0ea45b">New Contact Message</h2>
  <table style="width:100%;border-collapse:collapse">
    <tr><td style="padding:6px 0;color:#57606a;font-size:13px;width:80px">Name</td>
        <td style="padding:6px 0;font-weight:600">{name}</td></tr>
    <tr><td style="padding:6px 0;color:#57606a;font-size:13px">From</td>
        <td style="padding:6px 0"><a href="mailto:{email}">{email}</a></td></tr>
    <tr><td style="padding:6px 0;color:#57606a;font-size:13px">Subject</td>
        <td style="padding:6px 0">{subject}</td></tr>
  </table>
  <hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0">
  <p style="white-space:pre-wrap;line-height:1.6">{message}</p>
</body>
</html>"""

    msg = MIMEMultipart("alternative")
    msg["Subject"] = f"[Portfolio Contact] {subject}"
    msg["From"] = settings.smtp_user
    msg["To"] = settings.contact_email_to
    msg["Reply-To"] = email

    msg.attach(MIMEText(plain, "plain"))
    msg.attach(MIMEText(html, "html"))

    context = ssl.create_default_context()
    with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as server:
        server.ehlo()
        server.starttls(context=context)
        server.login(settings.smtp_user, settings.smtp_password)
        server.sendmail(settings.smtp_user, settings.contact_email_to, msg.as_string())

    logger.info("Contact email sent to %s (from %s)", settings.contact_email_to, email)

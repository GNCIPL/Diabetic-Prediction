Security Awareness Training (MVP)

Quickstart

- Install deps: `python3 -m pip install -r requirements.txt`
- Seed data: `python3 -c "from sat.seed import run; run()"`
- Run API: `PUBLIC_BASE_URL=http://localhost:8000 uvicorn app:app --reload`

Key endpoints

- Health: GET /healthz
- Users: POST /users, GET /users
- Campaigns: POST /campaigns, POST /campaigns/{id}/dispatch, GET /campaigns/{id}
- Tracking: GET /t/o/{token}, GET /t/c/{token}
- Landing: GET /landing/{token}
- Training: POST /training/modules, GET /training/modules, POST /training/complete
- Reporting: GET /report/campaign/{id}, GET /report/training/completions

Notes

- Emails are sent via SMTP settings. For local dev use `docker run -p 1025:1025 -p 1080:1080 mailhog/mailhog` and set SMTP_HOST=localhost SMTP_PORT=1025.
- This is a simplified MVP and not production hardened.

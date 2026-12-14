# Garm Auto Sewa — Vehicle Rental & Booking Prototype

**Tagline:** *Your Journey, Our Vehicles.*

Garm Auto Sewa is a server-rendered Python/Flask prototype built for demonstration at a student STEM project exhibition. Customers can browse vehicles, estimate rental prices, submit booking requests, and track administrator confirmation in real time backed by SQLite.

## Technology Stack

- **Backend:** Python 3, Flask, Flask-SQLAlchemy, Flask-Login, Flask-WTF (CSRF), Werkzeug password hashing
- **Database:** SQLite (`instance/garm_auto_sewa.db`)
- **Templates & Styling:** Jinja2, HTML5, compiled Tailwind CSS (`static/css/styles.css`)

## Project Structure

```text
garm-auto-sewa/
├── app.py
├── config.py
├── models.py
├── seed.py
├── requirements.txt
├── README.md
├── instance/
│   └── garm_auto_sewa.db
├── static/
│   ├── css/
│   │   └── styles.css
│   └── images/
└── templates/
    ├── _macros.html
    ├── base.html
    ├── home.html
    ├── vehicles.html
    ├── vehicle_detail.html
    ├── about.html
    ├── contact.html
    ├── register.html
    ├── login.html
    ├── logout_confirm.html
    ├── dashboard.html
    ├── profile.html
    ├── my_bookings.html
    ├── booking_detail.html
    ├── error.html
    └── admin/
        ├── dashboard.html
        ├── vehicles.html
        ├── vehicle_form.html
        ├── bookings.html
        └── customers.html
```

## Running Locally

```bash
cd garm-auto-sewa
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python seed.py
python app.py
```

The server listens on `http://127.0.0.1:3000` (configurable via `PORT`).

## Demonstration Administrator Account

> **Important:** The credentials below are for **STEM exhibition demonstration only**. Before any public deployment, set `SECRET_KEY`, `ADMIN_EMAIL`, `ADMIN_MOBILE`, and `ADMIN_PASSWORD` environment variables with strong unique values.

- **Admin Login URL:** `/login`
- **Email / Mobile:** `admin@garmautosewa.demo` / `9800000001`
- **Demo Password:** `AdminDemo#2026`

Admin accounts cannot be created through `/register`.

## Exhibition Demonstration Flow

1. Visit `/` to inspect the homepage, search bar, vehicle categories, and featured fleet.
2. Open `/register` and register a new customer account (hashed password saved in SQLite).
3. Log in at `/login` with email or mobile number and password (redirects to `/dashboard`).
4. Browse `/vehicles` and open any vehicle (`/vehicles/<id>`).
5. Enter pickup location, destination, pickup date, and return date, calculate the estimate, and submit a booking request (`Pending`).
6. View the booking in `/my-bookings` and `/bookings/<id>`.
7. Log out and sign in as the demonstration administrator (`/login` -> redirects to `/admin`).
8. Open `/admin/bookings`, inspect the customer details, and click **Approve** (`Confirmed`) or **Reject** (`Rejected`).
9. Log back in as the customer and confirm `/my-bookings` shows the updated `Confirmed` status.
10. Optionally test customer cancellation, admin vehicle creation/editing (`/admin/vehicles`), and conflict prevention on overlapping dates.

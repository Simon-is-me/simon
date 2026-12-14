import os
import re
import secrets
from datetime import date, datetime
from functools import wraps
from urllib.parse import urljoin, urlparse

from flask import (
    Flask,
    abort,
    flash,
    redirect,
    render_template,
    request,
    url_for,
)
from flask.sessions import SecureCookieSessionInterface
from flask_login import (
    LoginManager,
    current_user,
    login_required,
    login_user,
    logout_user,
)
from flask_wtf.csrf import CSRFError, CSRFProtect
from sqlalchemy import func, or_
from werkzeug.middleware.proxy_fix import ProxyFix
from werkzeug.utils import secure_filename

from config import Config
from models import Booking, User, Vehicle, db
from seed import seed_database

VEHICLE_CATEGORIES = ["Cars", "SUVs", "Vans", "Jeeps", "Buses"]
FUEL_TYPES = ["Petrol", "Diesel", "Hybrid", "Electric"]
TRANSMISSIONS = ["Manual", "Automatic"]
BOOKING_STATUSES = ["Pending", "Confirmed", "Rejected", "Cancelled", "Completed"]

EMAIL_PATTERN = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$")
MOBILE_PATTERN = re.compile(r"^[0-9+\-\s]{7,20}$")


class IframeCompatibleSessionInterface(SecureCookieSessionInterface):
    """Adjust session cookie Secure/SameSite flags dynamically for HTTPS iframes and local HTTP."""

    def get_cookie_secure(self, app):
        return request.is_secure

    def get_cookie_samesite(self, app):
        return "None" if request.is_secure else "Lax"


def is_safe_redirect_url(target: str) -> bool:
    if not target:
        return False
    ref_url = urlparse(request.host_url)
    test_url = urlparse(urljoin(request.host_url, target))
    return (
        test_url.scheme in ("http", "https")
        and ref_url.netloc == test_url.netloc
    )


def normalize_mobile(raw_mobile: str) -> str:
    return re.sub(r"[\s\-]", "", (raw_mobile or "").strip())


def admin_required(view_func):
    @wraps(view_func)
    def wrapped(*args, **kwargs):
        if not current_user.is_authenticated:
            return redirect(url_for("login", next=request.path))
        if not current_user.is_admin:
            abort(403)
        return view_func(*args, **kwargs)

    return wrapped


def generate_booking_reference() -> str:
    today_part = date.today().strftime("%Y%m%d")
    for _ in range(10):
        suffix = secrets.token_hex(2).upper()
        ref = f"GAS-{today_part}-{suffix}"
        if not Booking.query.filter_by(booking_reference=ref).first():
            return ref
    return f"GAS-{today_part}-{secrets.token_hex(4).upper()}"


def has_confirmed_conflict(
    vehicle_id: int,
    pickup_date: date,
    return_date: date,
    exclude_booking_id: int | None = None,
) -> Booking | None:
    query = Booking.query.filter(
        Booking.vehicle_id == vehicle_id,
        Booking.status == "Confirmed",
        Booking.pickup_date <= return_date,
        Booking.return_date >= pickup_date,
    )
    if exclude_booking_id is not None:
        query = query.filter(Booking.id != exclude_booking_id)
    return query.first()


def list_static_images(upload_folder: str, allowed_exts: set[str]) -> list[str]:
    if not os.path.isdir(upload_folder):
        return []
    files = []
    for name in sorted(os.listdir(upload_folder)):
        ext = name.rsplit(".", 1)[-1].lower() if "." in name else ""
        if ext in allowed_exts:
            files.append(name)
    return files


def save_uploaded_vehicle_image(file_storage, upload_folder: str, allowed_exts: set[str]) -> str | None:
    if not file_storage or not file_storage.filename:
        return None
    cleaned = secure_filename(file_storage.filename)
    if "." not in cleaned:
        raise ValueError("Please upload an image file with a valid extension (.jpg, .png, .webp, .svg).")
    ext = cleaned.rsplit(".", 1)[-1].lower()
    if ext not in allowed_exts:
        raise ValueError("Unsupported image format. Allowed formats: JPG, JPEG, PNG, WEBP, SVG.")

    os.makedirs(upload_folder, exist_ok=True)
    stem = cleaned.rsplit(".", 1)[0][:40] or "vehicle"
    unique_name = f"{stem}_{secrets.token_hex(4)}.{ext}"
    dest_path = os.path.realpath(os.path.join(upload_folder, unique_name))
    base_real = os.path.realpath(upload_folder)
    if not dest_path.startswith(base_real + os.sep):
        raise ValueError("Invalid image destination path.")
    file_storage.save(dest_path)
    return unique_name


def parse_booking_dates(pickup_str: str, return_str: str) -> tuple[date | None, date | None, str | None]:
    if not pickup_str or not return_str:
        return None, None, "Please select both a pickup date and a return date."
    try:
        pickup_date = datetime.strptime(pickup_str.strip(), "%Y-%m-%d").date()
        return_date = datetime.strptime(return_str.strip(), "%Y-%m-%d").date()
    except ValueError:
        return None, None, "Please enter valid dates in YYYY-MM-DD format."

    if pickup_date < date.today():
        return None, None, "Pickup date cannot be in the past."
    if return_date < pickup_date:
        return None, None, "Return date must be on or after the pickup date."
    return pickup_date, return_date, None


def create_app(test_config: dict | None = None) -> Flask:
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_object(Config)
    if test_config:
        app.config.update(test_config)

    os.makedirs(app.instance_path, exist_ok=True)
    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    app.wsgi_app = ProxyFix(app.wsgi_app, x_proto=1, x_host=1)
    app.session_interface = IframeCompatibleSessionInterface()

    db.init_app(app)
    CSRFProtect(app)

    login_manager = LoginManager()
    login_manager.login_view = "login"
    login_manager.login_message = "Please log in to continue."
    login_manager.login_message_category = "warning"
    login_manager.init_app(app)

    @login_manager.user_loader
    def load_user(user_id: str):
        try:
            return db.session.get(User, int(user_id))
        except (TypeError, ValueError):
            return None

    with app.app_context():
        db.create_all()
        seed_database()

    @app.context_processor
    def inject_globals():
        return {
            "app_name": "Garm Auto Sewa",
            "app_tagline": "Your Journey, Our Vehicles.",
            "vehicle_categories": VEHICLE_CATEGORIES,
            "current_year": date.today().year,
            "today_iso": date.today().isoformat(),
        }

    # ------------------------------------------------------------------
    # Error handlers
    # ------------------------------------------------------------------
    @app.errorhandler(403)
    def forbidden_error(_error):
        return (
            render_template(
                "error.html",
                code=403,
                title="Access Restricted",
                message="You do not have permission to view this page.",
            ),
            403,
        )

    @app.errorhandler(404)
    def not_found_error(_error):
        return (
            render_template(
                "error.html",
                code=404,
                title="Page Not Found",
                message="The page or record you requested could not be found.",
            ),
            404,
        )

    @app.errorhandler(CSRFError)
    def csrf_error(error):
        flash("Your form session expired. Please submit the form again.", "error")
        referrer = request.referrer
        if referrer and is_safe_redirect_url(referrer):
            return redirect(referrer)
        return redirect(url_for("home"))

    # ------------------------------------------------------------------
    # Public pages
    # ------------------------------------------------------------------
    @app.route("/")
    def home():
        featured_vehicles = (
            Vehicle.query.filter_by(is_active=True)
            .order_by(Vehicle.id.asc())
            .limit(6)
            .all()
        )
        category_counts_raw = (
            db.session.query(Vehicle.category, func.count(Vehicle.id))
            .filter(Vehicle.is_active.is_(True))
            .group_by(Vehicle.category)
            .all()
        )
        category_counts = dict(category_counts_raw)
        total_active_vehicles = sum(category_counts.values())
        return render_template(
            "home.html",
            featured_vehicles=featured_vehicles,
            category_counts=category_counts,
            total_active_vehicles=total_active_vehicles,
        )

    @app.route("/vehicles")
    def vehicles():
        search_query = request.args.get("q", "").strip()
        selected_category = request.args.get("category", "").strip()
        min_capacity_raw = request.args.get("passengers", "").strip()
        max_price_raw = request.args.get("max_price", "").strip()

        query = Vehicle.query.filter_by(is_active=True)

        if selected_category and selected_category in VEHICLE_CATEGORIES:
            query = query.filter(Vehicle.category == selected_category)

        if search_query:
            like_pattern = f"%{search_query}%"
            query = query.filter(
                or_(
                    Vehicle.name.ilike(like_pattern),
                    Vehicle.category.ilike(like_pattern),
                    Vehicle.description.ilike(like_pattern),
                )
            )

        if min_capacity_raw.isdigit():
            query = query.filter(Vehicle.passenger_capacity >= int(min_capacity_raw))

        if max_price_raw.isdigit():
            query = query.filter(Vehicle.price_per_day <= int(max_price_raw))

        vehicle_list = query.order_by(Vehicle.price_per_day.asc(), Vehicle.id.asc()).all()
        return render_template(
            "vehicles.html",
            vehicles=vehicle_list,
            search_query=search_query,
            selected_category=selected_category,
            min_capacity=min_capacity_raw,
            max_price=max_price_raw,
        )

    @app.route("/vehicles/<int:vehicle_id>", methods=["GET", "POST"])
    def vehicle_detail(vehicle_id: int):
        vehicle = db.session.get(Vehicle, vehicle_id)
        if not vehicle:
            abort(404)

        form_data = {
            "pickup_location": "",
            "destination": "",
            "pickup_date": request.args.get("pickup_date", ""),
            "return_date": request.args.get("return_date", ""),
        }
        estimate = None

        if request.method == "POST":
            if not current_user.is_authenticated:
                flash("Please log in as a customer before submitting a booking request.", "warning")
                return redirect(url_for("login", next=url_for("vehicle_detail", vehicle_id=vehicle.id)))

            if current_user.is_admin:
                flash("Administrator accounts cannot submit customer rental bookings. Please use a customer account.", "warning")
                return redirect(url_for("vehicle_detail", vehicle_id=vehicle.id))

            if not vehicle.is_active:
                flash("This vehicle is currently unavailable for new bookings.", "error")
                return redirect(url_for("vehicle_detail", vehicle_id=vehicle.id))

            pickup_location = request.form.get("pickup_location", "").strip()
            destination = request.form.get("destination", "").strip()
            pickup_str = request.form.get("pickup_date", "").strip()
            return_str = request.form.get("return_date", "").strip()
            action = request.form.get("action", "submit")

            form_data = {
                "pickup_location": pickup_location,
                "destination": destination,
                "pickup_date": pickup_str,
                "return_date": return_str,
            }

            errors = []
            if len(pickup_location) < 2:
                errors.append("Please enter a valid pickup location.")
            if len(destination) < 2:
                errors.append("Please enter a valid destination.")

            pickup_date, return_date, date_err = parse_booking_dates(pickup_str, return_str)
            if date_err:
                errors.append(date_err)

            if not errors and pickup_date and return_date:
                rental_days = max(1, (return_date - pickup_date).days)
                total_price = rental_days * vehicle.price_per_day
                conflict = has_confirmed_conflict(vehicle.id, pickup_date, return_date)
                if conflict:
                    errors.append(
                        f"This vehicle already has a confirmed booking from {conflict.pickup_date.strftime('%Y-%m-%d')} "
                        f"to {conflict.return_date.strftime('%Y-%m-%d')}. Please choose different dates."
                    )
                else:
                    estimate = {
                        "rental_days": rental_days,
                        "daily_price": vehicle.price_per_day,
                        "total_price": total_price,
                    }

            if errors:
                for err in errors:
                    flash(err, "error")
            elif action == "estimate":
                flash(
                    f"Estimated rental price: NPR {estimate['total_price']:,} for {estimate['rental_days']} day(s). "
                    "Click Submit Booking Request to send it for admin approval.",
                    "info",
                )
            else:
                booking = Booking(
                    booking_reference=generate_booking_reference(),
                    user_id=current_user.id,
                    vehicle_id=vehicle.id,
                    pickup_location=pickup_location,
                    destination=destination,
                    pickup_date=pickup_date,
                    return_date=return_date,
                    rental_days=estimate["rental_days"],
                    daily_price=vehicle.price_per_day,
                    total_price=estimate["total_price"],
                    status="Pending",
                )
                db.session.add(booking)
                db.session.commit()
                flash(
                    f"Booking request {booking.booking_reference} submitted with Pending status. "
                    "No online payment is required; our administrator will review and confirm it.",
                    "success",
                )
                return redirect(url_for("booking_detail", booking_id=booking.id))

        upcoming_confirmed = (
            Booking.query.filter(
                Booking.vehicle_id == vehicle.id,
                Booking.status == "Confirmed",
                Booking.return_date >= date.today(),
            )
            .order_by(Booking.pickup_date.asc())
            .all()
        )
        return render_template(
            "vehicle_detail.html",
            vehicle=vehicle,
            form_data=form_data,
            estimate=estimate,
            upcoming_confirmed=upcoming_confirmed,
        )

    @app.route("/about")
    def about():
        total_vehicles = Vehicle.query.filter_by(is_active=True).count()
        return render_template("about.html", total_vehicles=total_vehicles)

    @app.route("/contact")
    def contact():
        return render_template("contact.html")

    # ------------------------------------------------------------------
    # Authentication pages
    # ------------------------------------------------------------------
    @app.route("/register", methods=["GET", "POST"])
    def register():
        if current_user.is_authenticated:
            return redirect(url_for("admin_dashboard" if current_user.is_admin else "dashboard"))

        form_data = {
            "full_name": "",
            "email": "",
            "mobile": "",
            "address": "",
        }

        if request.method == "POST":
            full_name = request.form.get("full_name", "").strip()
            email = request.form.get("email", "").strip().lower()
            mobile = normalize_mobile(request.form.get("mobile", ""))
            address = request.form.get("address", "").strip()
            password = request.form.get("password", "")
            confirm_password = request.form.get("confirm_password", "")

            form_data = {
                "full_name": full_name,
                "email": email,
                "mobile": mobile,
                "address": address,
            }

            errors = []
            if len(full_name) < 2:
                errors.append("Full name must be at least 2 characters.")
            if not EMAIL_PATTERN.match(email):
                errors.append("Please enter a valid email address.")
            if not MOBILE_PATTERN.match(mobile) or len(re.sub(r"\D", "", mobile)) < 7:
                errors.append("Please enter a valid mobile number (at least 7 digits).")
            if len(address) < 3:
                errors.append("Please enter your address.")
            if len(password) < 6:
                errors.append("Password must be at least 6 characters long.")
            if password != confirm_password:
                errors.append("Password and confirm password do not match.")

            if not errors:
                if User.query.filter(func.lower(User.email) == email).first():
                    errors.append("An account with this email address is already registered.")
                if User.query.filter_by(mobile=mobile).first():
                    errors.append("An account with this mobile number is already registered.")

            if errors:
                for err in errors:
                    flash(err, "error")
            else:
                new_customer = User(
                    full_name=full_name,
                    email=email,
                    mobile=mobile,
                    address=address,
                    role="customer",  # Always assign customer role on public registration
                )
                new_customer.set_password(password)
                db.session.add(new_customer)
                db.session.commit()
                flash("Registration successful! Please log in with your email or mobile number.", "success")
                return redirect(url_for("login"))

        return render_template("register.html", form_data=form_data)

    @app.route("/login", methods=["GET", "POST"])
    def login():
        if current_user.is_authenticated:
            return redirect(url_for("admin_dashboard" if current_user.is_admin else "dashboard"))

        identifier = ""
        next_url = request.args.get("next", "")

        if request.method == "POST":
            identifier = request.form.get("identifier", "").strip()
            password = request.form.get("password", "")
            next_url = request.form.get("next", "").strip()

            if not identifier or not password:
                flash("Please enter your email or mobile number and password.", "error")
            else:
                normalized_email = identifier.lower()
                normalized_mob = normalize_mobile(identifier)
                user = User.query.filter(
                    or_(
                        func.lower(User.email) == normalized_email,
                        User.mobile == normalized_mob,
                    )
                ).first()

                if not user or not user.check_password(password):
                    flash("Invalid email/mobile number or password. Please try again.", "error")
                else:
                    login_user(user)
                    flash(f"Welcome back, {user.full_name}!", "success")
                    if next_url and is_safe_redirect_url(next_url):
                        if user.is_admin or not urlparse(next_url).path.startswith("/admin"):
                            return redirect(next_url)
                    if user.is_admin:
                        return redirect(url_for("admin_dashboard"))
                    return redirect(url_for("dashboard"))

        return render_template("login.html", identifier=identifier, next_url=next_url)

    @app.route("/logout", methods=["GET", "POST"])
    def logout():
        if request.method == "GET":
            if current_user.is_authenticated:
                return render_template("logout_confirm.html")
            return redirect(url_for("home"))

        if current_user.is_authenticated:
            logout_user()
            flash("You have been logged out safely.", "success")
        return redirect(url_for("home"))

    # ------------------------------------------------------------------
    # Customer pages
    # ------------------------------------------------------------------
    @app.route("/dashboard")
    @login_required
    def dashboard():
        if current_user.is_admin:
            return redirect(url_for("admin_dashboard"))

        total_bookings = Booking.query.filter_by(user_id=current_user.id).count()
        pending_bookings = Booking.query.filter_by(user_id=current_user.id, status="Pending").count()
        confirmed_bookings = Booking.query.filter_by(user_id=current_user.id, status="Confirmed").count()
        recent_bookings = (
            Booking.query.filter_by(user_id=current_user.id)
            .order_by(Booking.created_at.desc(), Booking.id.desc())
            .limit(5)
            .all()
        )
        return render_template(
            "dashboard.html",
            total_bookings=total_bookings,
            pending_bookings=pending_bookings,
            confirmed_bookings=confirmed_bookings,
            recent_bookings=recent_bookings,
        )

    @app.route("/profile")
    @login_required
    def profile():
        total_bookings = Booking.query.filter_by(user_id=current_user.id).count()
        return render_template("profile.html", total_bookings=total_bookings)

    @app.route("/my-bookings")
    @login_required
    def my_bookings():
        if current_user.is_admin:
            return redirect(url_for("admin_bookings"))

        status_filter = request.args.get("status", "").strip()
        query = Booking.query.filter_by(user_id=current_user.id)
        if status_filter in BOOKING_STATUSES:
            query = query.filter_by(status=status_filter)

        bookings = query.order_by(Booking.created_at.desc(), Booking.id.desc()).all()
        return render_template(
            "my_bookings.html",
            bookings=bookings,
            status_filter=status_filter,
            booking_statuses=BOOKING_STATUSES,
        )

    @app.route("/bookings/<int:booking_id>")
    @login_required
    def booking_detail(booking_id: int):
        booking = db.session.get(Booking, booking_id)
        if not booking:
            abort(404)
        if booking.user_id != current_user.id and not current_user.is_admin:
            abort(403)

        can_cancel = (
            booking.user_id == current_user.id
            and booking.status in ("Pending", "Confirmed")
            and booking.return_date >= date.today()
        )
        return render_template(
            "booking_detail.html",
            booking=booking,
            can_cancel=can_cancel,
        )

    @app.route("/bookings/<int:booking_id>/cancel", methods=["POST"])
    @login_required
    def cancel_booking(booking_id: int):
        booking = db.session.get(Booking, booking_id)
        if not booking:
            abort(404)
        if booking.user_id != current_user.id:
            abort(403)

        if booking.status not in ("Pending", "Confirmed"):
            flash(f"Bookings with status '{booking.status}' cannot be cancelled.", "warning")
        elif booking.return_date < date.today():
            flash("Past bookings cannot be cancelled.", "warning")
        else:
            booking.status = "Cancelled"
            db.session.commit()
            flash(f"Booking {booking.booking_reference} has been cancelled.", "success")

        return redirect(url_for("my_bookings"))

    # ------------------------------------------------------------------
    # Administrator pages
    # ------------------------------------------------------------------
    @app.route("/admin")
    @admin_required
    def admin_dashboard():
        total_customers = User.query.filter_by(role="customer").count()
        total_vehicles = Vehicle.query.count()
        total_bookings = Booking.query.count()
        pending_requests = Booking.query.filter_by(status="Pending").count()
        confirmed_bookings = Booking.query.filter_by(status="Confirmed").count()
        recent_bookings = (
            Booking.query.order_by(Booking.created_at.desc(), Booking.id.desc())
            .limit(8)
            .all()
        )
        return render_template(
            "admin/dashboard.html",
            total_customers=total_customers,
            total_vehicles=total_vehicles,
            total_bookings=total_bookings,
            pending_requests=pending_requests,
            confirmed_bookings=confirmed_bookings,
            recent_bookings=recent_bookings,
        )

    @app.route("/admin/customers")
    @admin_required
    def admin_customers():
        customers = (
            User.query.filter_by(role="customer")
            .order_by(User.created_at.desc(), User.id.desc())
            .all()
        )
        booking_counts = dict(
            db.session.query(Booking.user_id, func.count(Booking.id))
            .group_by(Booking.user_id)
            .all()
        )
        return render_template(
            "admin/customers.html",
            customers=customers,
            booking_counts=booking_counts,
        )

    @app.route("/admin/vehicles")
    @admin_required
    def admin_vehicles():
        vehicles_list = Vehicle.query.order_by(Vehicle.id.desc()).all()
        booking_counts = dict(
            db.session.query(Booking.vehicle_id, func.count(Booking.id))
            .group_by(Booking.vehicle_id)
            .all()
        )
        return render_template(
            "admin/vehicles.html",
            vehicles=vehicles_list,
            booking_counts=booking_counts,
        )

    @app.route("/admin/vehicles/new", methods=["GET", "POST"])
    @admin_required
    def admin_vehicle_new():
        available_images = list_static_images(
            app.config["UPLOAD_FOLDER"],
            app.config["ALLOWED_IMAGE_EXTENSIONS"],
        )
        form_data = {
            "name": "",
            "category": "Cars",
            "description": "",
            "passenger_capacity": "4",
            "fuel_type": "Petrol",
            "transmission": "Manual",
            "price_per_day": "",
            "image_filename": available_images[0] if available_images else "sedan_car.jpg",
            "is_active": True,
        }

        if request.method == "POST":
            name = request.form.get("name", "").strip()
            category = request.form.get("category", "").strip()
            description = request.form.get("description", "").strip()
            capacity_raw = request.form.get("passenger_capacity", "").strip()
            fuel_type = request.form.get("fuel_type", "").strip()
            transmission = request.form.get("transmission", "").strip()
            price_raw = request.form.get("price_per_day", "").strip()
            selected_image = request.form.get("image_filename", "").strip()
            is_active = request.form.get("is_active") == "on"
            uploaded_file = request.files.get("image_upload")

            form_data = {
                "name": name,
                "category": category,
                "description": description,
                "passenger_capacity": capacity_raw,
                "fuel_type": fuel_type,
                "transmission": transmission,
                "price_per_day": price_raw,
                "image_filename": selected_image,
                "is_active": is_active,
            }

            errors = []
            if len(name) < 2:
                errors.append("Vehicle name must be at least 2 characters.")
            if category not in VEHICLE_CATEGORIES:
                errors.append("Please choose a valid vehicle category.")
            if len(description) < 10:
                errors.append("Please enter a vehicle description (at least 10 characters).")
            if fuel_type not in FUEL_TYPES:
                errors.append("Please select a valid fuel type.")
            if transmission not in TRANSMISSIONS:
                errors.append("Please select a valid transmission.")

            try:
                capacity = int(capacity_raw)
                if capacity < 1 or capacity > 80:
                    errors.append("Passenger capacity must be between 1 and 80.")
            except ValueError:
                errors.append("Passenger capacity must be a whole number.")
                capacity = 0

            try:
                price_per_day = int(price_raw)
                if price_per_day <= 0:
                    errors.append("Daily rental price must be greater than zero.")
            except ValueError:
                errors.append("Daily rental price must be a whole number.")
                price_per_day = 0

            final_image = selected_image if selected_image in available_images else "sedan_car.jpg"
            if uploaded_file and uploaded_file.filename:
                try:
                    uploaded_name = save_uploaded_vehicle_image(
                        uploaded_file,
                        app.config["UPLOAD_FOLDER"],
                        app.config["ALLOWED_IMAGE_EXTENSIONS"],
                    )
                    if uploaded_name:
                        final_image = uploaded_name
                except ValueError as exc:
                    errors.append(str(exc))

            if errors:
                for err in errors:
                    flash(err, "error")
            else:
                vehicle = Vehicle(
                    name=name,
                    category=category,
                    description=description,
                    passenger_capacity=capacity,
                    fuel_type=fuel_type,
                    transmission=transmission,
                    price_per_day=price_per_day,
                    image_filename=final_image,
                    is_active=is_active,
                )
                db.session.add(vehicle)
                db.session.commit()
                flash(f"Vehicle '{vehicle.name}' added to fleet.", "success")
                return redirect(url_for("admin_vehicles"))

        return render_template(
            "admin/vehicle_form.html",
            mode="create",
            vehicle=None,
            form_data=form_data,
            available_images=available_images,
            fuel_types=FUEL_TYPES,
            transmissions=TRANSMISSIONS,
        )

    @app.route("/admin/vehicles/<int:vehicle_id>/edit", methods=["GET", "POST"])
    @admin_required
    def admin_vehicle_edit(vehicle_id: int):
        vehicle = db.session.get(Vehicle, vehicle_id)
        if not vehicle:
            abort(404)

        available_images = list_static_images(
            app.config["UPLOAD_FOLDER"],
            app.config["ALLOWED_IMAGE_EXTENSIONS"],
        )
        form_data = {
            "name": vehicle.name,
            "category": vehicle.category,
            "description": vehicle.description,
            "passenger_capacity": str(vehicle.passenger_capacity),
            "fuel_type": vehicle.fuel_type,
            "transmission": vehicle.transmission,
            "price_per_day": str(vehicle.price_per_day),
            "image_filename": vehicle.image_filename,
            "is_active": vehicle.is_active,
        }

        if request.method == "POST":
            name = request.form.get("name", "").strip()
            category = request.form.get("category", "").strip()
            description = request.form.get("description", "").strip()
            capacity_raw = request.form.get("passenger_capacity", "").strip()
            fuel_type = request.form.get("fuel_type", "").strip()
            transmission = request.form.get("transmission", "").strip()
            price_raw = request.form.get("price_per_day", "").strip()
            selected_image = request.form.get("image_filename", "").strip()
            is_active = request.form.get("is_active") == "on"
            uploaded_file = request.files.get("image_upload")

            form_data = {
                "name": name,
                "category": category,
                "description": description,
                "passenger_capacity": capacity_raw,
                "fuel_type": fuel_type,
                "transmission": transmission,
                "price_per_day": price_raw,
                "image_filename": selected_image,
                "is_active": is_active,
            }

            errors = []
            if len(name) < 2:
                errors.append("Vehicle name must be at least 2 characters.")
            if category not in VEHICLE_CATEGORIES:
                errors.append("Please choose a valid vehicle category.")
            if len(description) < 10:
                errors.append("Please enter a vehicle description (at least 10 characters).")
            if fuel_type not in FUEL_TYPES:
                errors.append("Please select a valid fuel type.")
            if transmission not in TRANSMISSIONS:
                errors.append("Please select a valid transmission.")

            try:
                capacity = int(capacity_raw)
                if capacity < 1 or capacity > 80:
                    errors.append("Passenger capacity must be between 1 and 80.")
            except ValueError:
                errors.append("Passenger capacity must be a whole number.")
                capacity = vehicle.passenger_capacity

            try:
                price_per_day = int(price_raw)
                if price_per_day <= 0:
                    errors.append("Daily rental price must be greater than zero.")
            except ValueError:
                errors.append("Daily rental price must be a whole number.")
                price_per_day = vehicle.price_per_day

            final_image = selected_image if selected_image in available_images else vehicle.image_filename
            if uploaded_file and uploaded_file.filename:
                try:
                    uploaded_name = save_uploaded_vehicle_image(
                        uploaded_file,
                        app.config["UPLOAD_FOLDER"],
                        app.config["ALLOWED_IMAGE_EXTENSIONS"],
                    )
                    if uploaded_name:
                        final_image = uploaded_name
                except ValueError as exc:
                    errors.append(str(exc))

            if errors:
                for err in errors:
                    flash(err, "error")
            else:
                vehicle.name = name
                vehicle.category = category
                vehicle.description = description
                vehicle.passenger_capacity = capacity
                vehicle.fuel_type = fuel_type
                vehicle.transmission = transmission
                vehicle.price_per_day = price_per_day
                vehicle.image_filename = final_image
                vehicle.is_active = is_active
                db.session.commit()
                flash(f"Vehicle '{vehicle.name}' updated.", "success")
                return redirect(url_for("admin_vehicles"))

        return render_template(
            "admin/vehicle_form.html",
            mode="edit",
            vehicle=vehicle,
            form_data=form_data,
            available_images=available_images,
            fuel_types=FUEL_TYPES,
            transmissions=TRANSMISSIONS,
        )

    @app.route("/admin/vehicles/<int:vehicle_id>/toggle", methods=["POST"])
    @admin_required
    def admin_vehicle_toggle(vehicle_id: int):
        vehicle = db.session.get(Vehicle, vehicle_id)
        if not vehicle:
            abort(404)
        vehicle.is_active = not vehicle.is_active
        db.session.commit()
        state_label = "available" if vehicle.is_active else "unavailable (deactivated)"
        flash(f"'{vehicle.name}' is now marked as {state_label}.", "success")
        return redirect(url_for("admin_vehicles"))

    @app.route("/admin/vehicles/<int:vehicle_id>/delete", methods=["POST"])
    @admin_required
    def admin_vehicle_delete(vehicle_id: int):
        vehicle = db.session.get(Vehicle, vehicle_id)
        if not vehicle:
            abort(404)

        linked_bookings = Booking.query.filter_by(vehicle_id=vehicle.id).count()
        if linked_bookings > 0:
            vehicle.is_active = False
            db.session.commit()
            flash(
                f"'{vehicle.name}' has {linked_bookings} existing booking(s), so it was deactivated "
                "to preserve booking records instead of deleting.",
                "warning",
            )
        else:
            name = vehicle.name
            db.session.delete(vehicle)
            db.session.commit()
            flash(f"Vehicle '{name}' has been permanently deleted.", "success")
        return redirect(url_for("admin_vehicles"))

    @app.route("/admin/bookings")
    @admin_required
    def admin_bookings():
        status_filter = request.args.get("status", "").strip()
        query = Booking.query
        if status_filter in BOOKING_STATUSES:
            query = query.filter_by(status=status_filter)

        bookings = query.order_by(Booking.created_at.desc(), Booking.id.desc()).all()
        return render_template(
            "admin/bookings.html",
            bookings=bookings,
            status_filter=status_filter,
            booking_statuses=BOOKING_STATUSES,
        )

    @app.route("/admin/bookings/<int:booking_id>/approve", methods=["POST"])
    @admin_required
    def admin_booking_approve(booking_id: int):
        booking = db.session.get(Booking, booking_id)
        if not booking:
            abort(404)

        if booking.status != "Pending":
            flash(f"Only Pending bookings can be approved (current status: {booking.status}).", "warning")
            return redirect(url_for("admin_bookings"))

        if not booking.vehicle.is_active:
            flash("Cannot approve booking because this vehicle is currently deactivated.", "error")
            return redirect(url_for("admin_bookings"))

        conflict = has_confirmed_conflict(
            booking.vehicle_id,
            booking.pickup_date,
            booking.return_date,
            exclude_booking_id=booking.id,
        )
        if conflict:
            flash(
                f"Cannot approve {booking.booking_reference}: it overlaps with confirmed booking "
                f"{conflict.booking_reference} ({conflict.pickup_date} to {conflict.return_date}).",
                "error",
            )
            return redirect(url_for("admin_bookings"))

        booking.status = "Confirmed"
        db.session.commit()
        flash(f"Booking {booking.booking_reference} has been approved and confirmed.", "success")
        return redirect(url_for("admin_bookings"))

    @app.route("/admin/bookings/<int:booking_id>/reject", methods=["POST"])
    @admin_required
    def admin_booking_reject(booking_id: int):
        booking = db.session.get(Booking, booking_id)
        if not booking:
            abort(404)

        if booking.status not in ("Pending", "Confirmed"):
            flash(f"Bookings with status '{booking.status}' cannot be rejected.", "warning")
        else:
            booking.status = "Rejected"
            db.session.commit()
            flash(f"Booking {booking.booking_reference} has been rejected.", "success")

        return redirect(url_for("admin_bookings"))

    @app.route("/admin/bookings/<int:booking_id>/complete", methods=["POST"])
    @admin_required
    def admin_booking_complete(booking_id: int):
        booking = db.session.get(Booking, booking_id)
        if not booking:
            abort(404)

        if booking.status != "Confirmed":
            flash("Only Confirmed bookings can be marked as Completed.", "warning")
        else:
            booking.status = "Completed"
            db.session.commit()
            flash(f"Booking {booking.booking_reference} marked as Completed.", "success")

        return redirect(url_for("admin_bookings"))

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 3000))
    debug_enabled = os.environ.get("FLASK_DEBUG", "").lower() in ("1", "true", "yes")
    app.run(host="0.0.0.0", port=port, debug=debug_enabled, use_reloader=False)

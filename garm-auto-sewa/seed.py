import os
from models import User, Vehicle, db

DEMO_VEHICLES = [
    {
        "name": "Suzuki Dzire Executive",
        "category": "Cars",
        "description": "Fuel-efficient compact sedan ideal for family city trips, airport pickups, and smooth highway travel across Nepal.",
        "passenger_capacity": 4,
        "fuel_type": "Petrol",
        "transmission": "Manual",
        "price_per_day": 3500,
        "image_filename": "sedan_car.jpg",
        "is_active": True,
    },
    {
        "name": "Hyundai Grand i10 Nios",
        "category": "Cars",
        "description": "Nimble and comfortable hatchback designed for daily town commutes, errands, and short inter-city journeys.",
        "passenger_capacity": 4,
        "fuel_type": "Petrol",
        "transmission": "Automatic",
        "price_per_day": 3200,
        "image_filename": "hatchback_car.jpg",
        "is_active": True,
    },
    {
        "name": "Mahindra Scorpio S11",
        "category": "SUVs",
        "description": "High-clearance 7-seater SUV built for hill highways, family outings, and reliable comfort on steep gradients.",
        "passenger_capacity": 7,
        "fuel_type": "Diesel",
        "transmission": "Manual",
        "price_per_day": 6500,
        "image_filename": "scorpio_suv.jpg",
        "is_active": True,
    },
    {
        "name": "Toyota Land Cruiser Prado",
        "category": "SUVs",
        "description": "Spacious full-size 4x4 SUV offering premium suspension, dual-zone AC, and dependable long-distance touring.",
        "passenger_capacity": 7,
        "fuel_type": "Diesel",
        "transmission": "Automatic",
        "price_per_day": 11500,
        "image_filename": "prado_suv.svg",
        "is_active": True,
    },
    {
        "name": "Toyota HiAce Commuter",
        "category": "Vans",
        "description": "Clean 14-seat passenger van suited for school excursions, group tours, corporate shuttles, and family weddings.",
        "passenger_capacity": 14,
        "fuel_type": "Diesel",
        "transmission": "Manual",
        "price_per_day": 8500,
        "image_filename": "hiace_van.jpg",
        "is_active": True,
    },
    {
        "name": "Toyota Land Cruiser 4WD Jeep",
        "category": "Jeeps",
        "description": "Rugged 4WD expedition jeep equipped with roof carrier and high ground clearance for remote mountain roads.",
        "passenger_capacity": 7,
        "fuel_type": "Diesel",
        "transmission": "Manual",
        "price_per_day": 9500,
        "image_filename": "landcruiser_jeep.jpg",
        "is_active": True,
    },
    {
        "name": "Mahindra Bolero 4x4 Pickup Jeep",
        "category": "Jeeps",
        "description": "Dependable utility jeep crafted for village roads, field visits, and hilly rural terrain in all weather.",
        "passenger_capacity": 5,
        "fuel_type": "Diesel",
        "transmission": "Manual",
        "price_per_day": 5800,
        "image_filename": "landcruiser_jeep.jpg",
        "is_active": True,
    },
    {
        "name": "Himalayan Deluxe Tourist Bus",
        "category": "Buses",
        "description": "35-seater reclining coach bus with panoramic windows and luggage bays for educational tours and large group travel.",
        "passenger_capacity": 35,
        "fuel_type": "Diesel",
        "transmission": "Manual",
        "price_per_day": 18000,
        "image_filename": "tourist_bus.jpg",
        "is_active": True,
    },
    {
        "name": "Toyota Coaster Executive Minibus",
        "category": "Buses",
        "description": "24-seat mid-size bus combining coach comfort with easy maneuverability on winding hill highways.",
        "passenger_capacity": 24,
        "fuel_type": "Diesel",
        "transmission": "Manual",
        "price_per_day": 13500,
        "image_filename": "coaster_bus.svg",
        "is_active": True,
    },
]


def seed_database():
    """Populate initial sample vehicles and the demonstration administrator account."""
    # 1. Seed demonstration administrator account if not present
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@garmautosewa.demo").strip().lower()
    admin_mobile = os.environ.get("ADMIN_MOBILE", "9800000001").strip()
    admin_password = os.environ.get("ADMIN_PASSWORD", "AdminDemo#2026")

    existing_admin = User.query.filter_by(email=admin_email).first()
    if not existing_admin:
        admin_user = User(
            full_name="Garm Auto Administrator",
            email=admin_email,
            mobile=admin_mobile,
            address="Chautara Dispatch Office, Nepal",
            role="admin",
        )
        admin_user.set_password(admin_password)
        db.session.add(admin_user)

    # 2. Seed sample vehicles only when vehicles table is empty
    if Vehicle.query.count() == 0:
        for item in DEMO_VEHICLES:
            db.session.add(Vehicle(**item))

    db.session.commit()


if __name__ == "__main__":
    from app import create_app

    app = create_app()
    with app.app_context():
        db.create_all()
        seed_database()
        print(f"Database seeded successfully with {Vehicle.query.count()} vehicles.")

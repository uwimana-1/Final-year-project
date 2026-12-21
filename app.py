"""AGRISEASON RWANDA - Flask application factory and routes."""
import json
import os
from datetime import datetime

from flask import (Flask, jsonify, render_template, request, redirect,
                   url_for, session, flash, abort, send_file)
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

from models import db, User, Announcement

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")


def load_json(name):
    with open(os.path.join(DATA_DIR, name), encoding="utf-8") as f:
        return json.load(f)


def create_app(test_config=None):
    app = Flask(__name__,
                template_folder=os.path.join(BASE_DIR, "templates"),
                static_folder=os.path.join(BASE_DIR, "static"))
    app.config.from_mapping(
        SECRET_KEY=os.environ.get("SECRET_KEY", "dev-only-change-me"),
        SQLALCHEMY_DATABASE_URI=os.environ.get(
            "DATABASE_URL", "sqlite:///" + os.path.join(BASE_DIR, "instance", "agriseason.db")),
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
    )
    if test_config:
        app.config.update(test_config)

    os.makedirs(os.path.join(BASE_DIR, "instance"), exist_ok=True)
    db.init_app(app)

    with app.app_context():
        db.create_all()
        seed_admin(app)

    register_routes(app)
    return app


def seed_admin(app):
    if User.query.filter_by(role="admin").first() is None:
        admin = User(
            name="System Administrator",
            phone="admin",
            district="",
            role="admin",
            password_hash=generate_password_hash(
                os.environ.get("ADMIN_PASSWORD", "admin123")),
        )
        db.session.add(admin)
        db.session.commit()
        app.logger.info("Seeded admin account (default password: admin123, "
                        "override with ADMIN_PASSWORD env var).")


# ---------------------------------------------------------------- helpers

def current_user():
    uid = session.get("user_id")
    return User.query.get(uid) if uid else None


def login_required(view):
    from functools import wraps

    @wraps(view)
    def wrapped(*a, **kw):
        if current_user() is None:
            flash("Please sign in to continue.", "info")
            return redirect(url_for("login"))
        return view(*a, **kw)
    return wrapped


def admin_required(view):
    from functools import wraps

    @wraps(view)
    def wrapped(*a, **kw):
        u = current_user()
        if u is None:
            flash("Please sign in to continue.", "info")
            return redirect(url_for("login"))
        if u.role != "admin":
            abort(403)
        return view(*a, **kw)
    return wrapped


def valid_coords(lat, lon):
    return (lat is not None and lon is not None
            and -90 <= lat <= 90 and -180 <= lon <= 180)


def serialize_user(u):
    return {
        "id": u.id, "name": u.name, "phone": u.phone,
        "province": u.province, "district": u.district,
        "sector": u.sector, "village": u.village,
        "latitude": u.latitude, "longitude": u.longitude,
        "role": u.role,
        "created_at": u.created_at.isoformat() if u.created_at else None,
    }


# ---------------------------------------------------------------- routes

def register_routes(app):

    # ---------------- auth ----------------
    @app.route("/")
    def index():
        if current_user():
            return redirect(url_for("dashboard"))
        return render_template("landing.html")

    @app.route("/login", methods=["GET", "POST"])
    def login():
        if request.method == "POST":
            phone = (request.form.get("phone") or "").strip()
            password = request.form.get("password") or ""
            u = User.query.filter_by(phone=phone).first()
            if u and check_password_hash(u.password_hash, password):
                session["user_id"] = u.id
                session.permanent = True
                return redirect(url_for("dashboard"))
            flash("Invalid phone number or password.", "danger")
        return render_template("auth.html", mode="login")

    @app.route("/register", methods=["GET", "POST"])
    def register():
        provinces = load_json("provinces_districts.json")
        if request.method == "POST":
            f = request.form
            errors = validate_registration(f)
            if errors:
                for e in errors:
                    flash(e, "danger")
            else:
                district = f.get("district", "")
                prov = district_province(district)
                lat, lon = district_coords(district)
                if f.get("latitude") and f.get("longitude"):
                    try:
                        lat, lon = float(f["latitude"]), float(f["longitude"])
                        if not (-90 <= lat <= 90 and -180 <= lon <= 180):
                            lat, lon = district_coords(district)
                    except ValueError:
                        lat, lon = district_coords(district)
                u = User(
                    name=f["name"].strip(), phone=f["phone"].strip(),
                    district=district, province=prov,
                    sector=f.get("sector", "").strip(),
                    village=f.get("village", "").strip(),
                    latitude=lat, longitude=lon,
                    password_hash=generate_password_hash(f["password"]),
                )
                db.session.add(u)
                db.session.commit()
                session["user_id"] = u.id
                return redirect(url_for("dashboard"))
        return render_template("auth.html", mode="register", provinces=provinces)

    @app.route("/logout")
    def logout():
        session.clear()
        return redirect(url_for("login"))

    @app.route("/api/me")
    @login_required
    def api_me():
        return jsonify(serialize_user(current_user()))

    # ---------------- pages ----------------
    @app.route("/dashboard")
    @login_required
    def dashboard():
        return render_template("dashboard.html", user=serialize_user(current_user()))

    @app.route("/advisor")
    @login_required
    def advisor():
        return render_template("advisor.html", user=current_user())

    @app.route("/crops")
    @login_required
    def crops():
        return render_template("crops.html", user=current_user())

    @app.route("/calendar")
    @login_required
    def calendar_page():
        return render_template("calendar.html", user=current_user())

    @app.route("/knowledge")
    @login_required
    def knowledge():
        return render_template("knowledge.html", user=current_user())

    @app.route("/admin")
    @admin_required
    def admin():
        return render_template("admin.html", user=current_user())

    # ---------------- PWA ----------------
    @app.route("/manifest.json")
    def manifest():
        return send_file(os.path.join(app.static_folder, "manifest.json"),
                         mimetype="application/manifest+json")

    # ---------------- data APIs ----------------
    @app.route("/api/locations")
    def api_locations():
        return jsonify(load_json("provinces_districts.json"))

    @app.route("/api/district-coords")
    def api_district_coords():
        return jsonify(load_json("district_coords.json"))

    @app.route("/api/rwanda-map")
    def api_rwanda_map():
        path = os.path.join(DATA_DIR, "rwanda_districts.geojson")
        with open(path, encoding="utf-8") as f:
            return jsonify(json.load(f))

    @app.route("/api/crops")
    def api_crops():
        return jsonify(load_json("crops.json"))

    @app.route("/api/knowledge")
    def api_knowledge():
        return jsonify(load_json("knowledge.json"))

    @app.route("/api/profile", methods=["POST"])
    @login_required
    def api_profile():
        u = current_user()
        data = request.get_json(force=True)
        lat, lon = data.get("latitude"), data.get("longitude")
        try:
            lat, lon = float(lat), float(lon)
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid coordinates."}), 400
        if not (-90 <= lat <= 90 and -180 <= lon <= 180):
            return jsonify({"error": "Coordinates out of range."}), 400
        u.latitude, u.longitude = lat, lon
        db.session.commit()
        return jsonify({"ok": True, "latitude": lat, "longitude": lon})

    @app.route("/api/public-weather")
    def api_public_weather():
        """Weather for guests on the landing page (district or lat/lon)."""
        from weather import get_weather, WeatherUnavailable
        lat = request.args.get("lat", type=float)
        lon = request.args.get("lon", type=float)
        district = (request.args.get("district") or "").strip()
        if (lat is None or lon is None) and district:
            lat, lon = district_coords(district)
        if not valid_coords(lat, lon):
            return jsonify({"error": "Please choose a district."}), 400
        try:
            return jsonify(get_weather(lat, lon))
        except WeatherUnavailable as e:
            return jsonify({"error": str(e)}), 503

    @app.route("/api/geocode")
    def api_geocode():
        from geocode import geocode
        q = (request.args.get("q") or "").strip()
        if len(q) < 3:
            return jsonify({"error": "Query too short."}), 400
        result = geocode(q)
        if not result:
            return jsonify({"error": "Location not found."}), 404
        return jsonify(result)

    @app.route("/api/announcements")
    def api_announcements():
        items = Announcement.query.order_by(Announcement.created_at.desc()).all()
        return jsonify([{"id": a.id, "title": a.title, "body": a.body,
                         "created_at": a.created_at.isoformat()[:10]}
                        for a in items])

    # ---------------- weather + advisor APIs ----------------
    @app.route("/api/weather")
    @login_required
    def api_weather():
        from weather import get_weather, WeatherUnavailable
        lat = request.args.get("lat", type=float)
        lon = request.args.get("lon", type=float)
        u = current_user()
        if lat is None or lon is None:
            lat, lon = u.latitude, u.longitude
        if not valid_coords(lat, lon):
            return jsonify({"error": "No valid farm location set. Please "
                                     "update your profile or register with "
                                     "a district/GPS location."}), 400
        try:
            return jsonify(get_weather(lat, lon))
        except WeatherUnavailable as e:
            return jsonify({"error": str(e)}), 503

    @app.route("/api/season-advice")
    @login_required
    def api_season_advice():
        from advisor import season_advice
        u = current_user()
        lat = request.args.get("lat", type=float) or u.latitude
        lon = request.args.get("lon", type=float) or u.longitude
        if not valid_coords(lat, lon):
            return jsonify({"error": "No valid farm location set. Please "
                                     "update your profile or register with "
                                     "a district/GPS location."}), 400
        return jsonify(season_advice(lat, lon))

    @app.route("/api/crop-advice")
    @login_required
    def api_crop_advice():
        from advisor import crop_advice
        u = current_user()
        crop = request.args.get("crop", "")
        lat = request.args.get("lat", type=float) or u.latitude
        lon = request.args.get("lon", type=float) or u.longitude
        if not valid_coords(lat, lon):
            return jsonify({"error": "No valid farm location set. Please "
                                     "update your profile or register with "
                                     "a district/GPS location."}), 400
        soil = request.args.get("soil", "")
        result = crop_advice(crop, lat, lon, soil=soil)
        return jsonify(result)

    # ---------------- admin APIs ----------------
    @app.route("/api/admin/users")
    @admin_required
    def api_admin_users():
        users = User.query.order_by(User.id.desc()).all()
        return jsonify([serialize_user(u) for u in users])

    @app.route("/api/admin/users/<int:uid>", methods=["DELETE"])
    @admin_required
    def api_admin_delete_user(uid):
        u = User.query.get_or_404(uid)
        if u.role == "admin" and User.query.filter_by(role="admin").count() <= 1:
            return jsonify({"error": "Cannot delete the last admin."}), 400
        db.session.delete(u)
        db.session.commit()
        return jsonify({"ok": True})

    @app.route("/api/admin/announcements", methods=["POST"])
    @admin_required
    def api_admin_announce():
        data = request.get_json(force=True)
        title = (data.get("title") or "").strip()
        body = (data.get("body") or "").strip()
        if not title or not body:
            return jsonify({"error": "Title and body are required."}), 400
        a = Announcement(title=title, body=body)
        db.session.add(a)
        db.session.commit()
        return jsonify({"ok": True, "id": a.id})

    @app.route("/api/admin/stats")
    @admin_required
    def api_admin_stats():
        total = User.query.count()
        farmers = User.query.filter_by(role="farmer").count()
        districts = db.session.query(User.district).distinct().count()
        return jsonify({"total_users": total, "farmers": farmers,
                        "districts": districts,
                        "announcements": Announcement.query.count()})

    @app.route("/api/admin/profile", methods=["POST"])
    @admin_required
    def api_admin_profile():
        u = current_user()
        data = request.get_json(force=True)
        if data.get("password"):
            u.password_hash = generate_password_hash(data["password"])
        db.session.commit()
        return jsonify({"ok": True})


def validate_registration(f):
    errors = []
    if len(f.get("name", "").strip()) < 2:
        errors.append("Full name is required.")
    phone = f.get("phone", "").strip()
    if not phone or len(phone) < 9:
        errors.append("A valid phone number is required.")
    elif User.query.filter_by(phone=phone).first():
        errors.append("This phone number is already registered.")
    if not f.get("district"):
        errors.append("Please select your district.")
    pw = f.get("password", "")
    if len(pw) < 6:
        errors.append("Password must be at least 6 characters.")
    if pw != f.get("confirm_password", ""):
        errors.append("Passwords do not match.")
    return errors


def district_province(district):
    data = load_json("provinces_districts.json")
    for prov, districts in data.items():
        if district in districts:
            return prov
    return ""


def district_coords(district):
    index = load_json("district_coords.json")
    entry = index.get(district)
    if entry:
        return entry["lat"], entry["lon"]
    return None, None


app = create_app()

if __name__ == "__main__":
    app.run(debug=True,
            host=os.environ.get("HOST", "127.0.0.1"),
            port=int(os.environ.get("PORT", "5000")))

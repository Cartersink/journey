from flask import Flask, jsonify, redirect, request, session
import requests
from flask_cors import CORS
import os
from datetime import datetime
import platform
import json

app = Flask(__name__)
CORS(app)
app.secret_key = os.urandom(24)

# --- CONFIGURATION ---
CLIENT_ID = "182558"
CLIENT_SECRET = "75729520655b35845375de0bcf1097db2280b958"
REACT_APP_URL = "http://localhost:5173" 
REDIRECT_URI = "http://localhost:5000/exchange_token"

# --- BLOCKER LOGIC ---
def get_hosts_path():
    """Gets the hosts file path for the current operating system."""
    if platform.system() == "Windows":
        return r"C:\Windows\System32\drivers\etc\hosts"
    else:
        return "/etc/hosts"

redirect_ip = "127.0.0.1"
websites_to_block = [
    "www.youtube.com", "youtube.com",
    "www.facebook.com", "facebook.com",
    "www.instagram.com", "instagram.com",
    "www.netflix.com", "netflix.com",
    "www.twitter.com", "twitter.com"
]

def block_websites():
    """Adds the websites to the hosts file to block them."""
    print("Attempting to BLOCK websites...")
    try:
        with open(get_hosts_path(), 'r+') as file:
            content = file.read()
            for website in websites_to_block:
                if website not in content:
                    file.write(f"{redirect_ip} {website}\n")
        print("Websites successfully BLOCKED.")
        return True
    except PermissionError:
        print("PERMISSION ERROR: Could not write to hosts file. Run as administrator.")
        return False
    except Exception as e:
        print(f"An error occurred while blocking: {e}")
        return False

def unblock_websites():
    """Removes the websites from the hosts file to unblock them."""
    print("Attempting to UNBLOCK websites...")
    try:
        with open(get_hosts_path(), 'r+') as file:
            lines = file.readlines()
            file.seek(0)
            for line in lines:
                if not any(website in line for website in websites_to_block):
                    file.write(line)
            file.truncate()
        print("Websites successfully UNBLOCKED.")
        return True
    except PermissionError:
        print("PERMISSION ERROR: Could not write to hosts file. Run as administrator.")
        return False
    except Exception as e:
        print(f"An error occurred while unblocking: {e}")
        return False


# --- DATABASE AND STATE CONTROLLER ---
DB_FILE = 'db.json'

def load_db():
    """Reads the current state from our db.json file."""
    # If the file doesn't exist, create it with default values.
    if not os.path.exists(DB_FILE):
        print(f"'{DB_FILE}' not found. Creating a new one with default values.")
        # Start with 0 time so the user has to purchase more for the demo.
        save_db({"screentime_remaining": 0, "legacy_currency": 500})
    
    # Now, open the file with the correct encoding.
    try:
        with open(DB_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except json.JSONDecodeError:
        print(f"!!! ERROR: '{DB_FILE}' is corrupted. Creating a new one. !!!")
        save_db({"screentime_remaining": 0, "legacy_currency": 500})
        with open(DB_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)

def save_db(data):
    """Saves the updated state to our db.json file."""
    with open(DB_FILE, 'w') as f:
        json.dump(data, f, indent=2)

def update_blocker_status():
    """The 'brain'. Checks the time and blocks/unblocks accordingly."""
    print("Updating blocker status based on remaining time...")
    db_data = load_db()
    if db_data.get('screentime_remaining', 0) <= 0:
        block_websites()
    else:
        unblock_websites()

# --- MOCK DATA CATALOGS ---
ALL_BADGES_CATALOG = [
    {"id": "b1", "name": "5K Finisher", "description": "Complete your first 5K run.", "icon": "🏃", "legacy_cost": 100, "rarity": "common"},
    {"id": "b2", "name": "Mountain Goat", "description": "Climb 1000 feet.", "icon": "🐐", "legacy_cost": 250, "rarity": "rare"},
    {"id": "b3", "name": "Century Ride", "description": "Complete a 100-mile ride.", "icon": "🚴", "legacy_cost": 500, "rarity": "epic"},
    {"id": "b4", "name": "Marathoner", "description": "Finish a full marathon.", "icon": "🏅", "legacy_cost": 1000, "rarity": "legendary"},
]

# --- AUTH ROUTES ---
@app.route('/login')
def login():
    auth_url = (
        f"https://www.strava.com/oauth/authorize?client_id={CLIENT_ID}"
        f"&response_type=code&redirect_uri={REDIRECT_URI}"
        f"&scope=activity:read"
    )
    return redirect(auth_url)

@app.route('/exchange_token')
def exchange_token():
    code = request.args.get('code')
    if not code:
        return jsonify({"error": "No code provided"}), 400

    token_response = requests.post(
        "https://www.strava.com/oauth/token",
        data={
            "client_id": CLIENT_ID, "client_secret": CLIENT_SECRET,
            "code": code, "grant_type": "authorization_code"
        }
    )
    token_data = token_response.json()
    access_token = token_data.get('access_token')

    return redirect(f"{REACT_APP_URL}/auth-success?token={access_token}")


# --- API ENDPOINTS ---

@app.route('/api/dashboard')
def get_dashboard_data():
    print("\n--- /api/dashboard endpoint hit ---")
    print("Request Headers Received:")
    for header, value in request.headers.items():
        print(f"  {header}: {value}")
    
    auth_header = request.headers.get('Authorization')
    if not auth_header:
        print("!!! AUTHORIZATION HEADER IS MISSING OR EMPTY !!!")
        return jsonify({"error": "No token provided"}), 401
    
    print(f"Authorization header found: {auth_header}")
    access_token = auth_header.split(" ")[1]

    try:
        activities = requests.get(
            "https://www.strava.com/api/v3/athlete/activities",
            headers={"Authorization": f"Bearer {access_token}"},
            params={'per_page': 30}
        ).json()
        athlete = requests.get(
             "https://www.strava.com/api/v3/athlete",
             headers={"Authorization": f"Bearer {access_token}"}
        ).json()
    except Exception as e:
        print(f"Strava API Error: {e}")
        return jsonify({"error": "Failed to fetch Strava data"}), 500

    today_str = datetime.now().strftime('%Y-%m-%d')
    today_activities = [a for a in activities if a['start_date_local'].startswith(today_str)]
    
    miles_today = sum(a['distance'] for a in today_activities) / 1609.34
    total_miles_all_time = sum(a['distance'] for a in activities) / 1609.34
    daily_currency = int(miles_today * 1000)
    session['daily_currency'] = daily_currency
    #daily_currency = 100 # HACK: Give ourselves 100 coins for the demo!
    
    user_db_data = load_db()
    
    response_data = {
        "user": {
            "full_name": f"{athlete.get('firstname')} {athlete.get('lastname')}",
            "email": "user@example.com",
            "daily_currency": daily_currency,
            "legacy_currency": user_db_data.get('legacy_currency', 0),
            "screentime_remaining": user_db_data.get('screentime_remaining', 0),
            "total_distance": round(total_miles_all_time, 1)
        },
        "todayActivity": {
            "date": today_str,
            "distance_traveled": round(miles_today, 2),
            "daily_currency_earned": daily_currency
        },
        "goals": [{"id": 1, "title": "Walk 10 Miles This Week", "target_distance": 10, "current_progress": min(10, round(total_miles_all_time, 1)), "deadline": "2025-10-31", "completed": total_miles_all_time >= 10}],
        "user_badges": [{"id": "ub1", "badge_id": "b1", "badge_name": "5K Finisher", "badge_icon": "🏃", "earned_date": "2025-10-24"}],
        "all_badges": ALL_BADGES_CATALOG
    }
    

    

    return jsonify(response_data)

# NEW: The "backdoor" to fix a stuck demo
@app.route('/api/force-unblock', methods=['POST'])
def force_unblock():
    print("BACKDOOR: Forcing unblock.")
    unblock_websites()
    return jsonify({"status": "success", "action": "force unblocked"})

# NEW: Endpoint to simulate using up screentime
@app.route('/api/use-time', methods=['POST'])
def use_time():
    minutes_to_use = request.json.get('minutes', 0)
    db_data = load_db()
    
    current_time = db_data.get('screentime_remaining', 0)
    new_time = max(0, current_time - minutes_to_use)
    db_data['screentime_remaining'] = new_time
    
    save_db(db_data)
    
    print(f"Used {minutes_to_use} minutes. New time: {new_time} minutes.")
    
    # CRITICAL: After changing the state, update the blocker.
    update_blocker_status() 
    
    return jsonify({"status": "success", "screentime_remaining": new_time})


@app.route('/api/purchase-time', methods=['POST'])
def purchase_time():
    """API endpoint for buying more screentime."""
    # In a real app, you would verify the user has enough currency.
    # For the demo, we'll just accept the purchase.
    
    purchase_info = request.json
    minutes_to_add = purchase_info.get('minutes', 0)
    cost = purchase_info.get('cost', 0)
    
    db_data = load_db()
    
    current_daily_currency = session.get('daily_currency', 0) # Let's assume they have 100 for the demo.
    
    if current_daily_currency < cost:
        print(f"Purchase failed: Not enough currency. Has {current_daily_currency}, needs {cost}.")
        return jsonify({
            "status": "error", 
            "message": f"Purchase failed. You need {cost} coins but only have {current_daily_currency}."
        }), 400
        
    new_daily_currency = current_daily_currency - cost
    session['daily_currency'] = new_daily_currency
    print(f"Purchase successful. Cost: {cost} coins. Remaining daily currency: {new_daily_currency}")
    
    # 2. Check if they can afford it
    if current_daily_currency < cost:
        print("Purchase failed: Not enough currency.")
        return jsonify({
            "status": "error", 
            "message": f"Purchase failed. You need {cost} coins but only have {current_daily_currency}."
        }), 400 # 400 means "Bad Request"

    # 3. If they can, subtract the cost (we aren't saving this yet, just simulating)
    # new_daily_currency = current_daily_currency - cost
    print(f"Purchase successful. Cost: {cost} coins.")
    
    current_time = db_data.get('screentime_remaining', 0)
    new_time = current_time + minutes_to_add
    db_data['screentime_remaining'] = new_time
    save_db(db_data)
    
    print(f"Purchased {minutes_to_add} minutes. New time: {new_time} minutes.")
    
    # CRITICAL: After adding time, update the blocker status.
    # This will automatically unblock the websites.
    update_blocker_status()
    
    # We need to tell the React app to refresh its data
    return jsonify({
        "status": "success", 
        "message": f"Successfully purchased {minutes_to_add} minutes.",
        "screentime_remaining": new_time
    })

@app.route('/api/start-timer', methods=['POST'])
def start_timer():
    """Unblocks websites when the user starts their session."""
    print("TIMER STARTED: Unblocking websites.")
    unblock_websites()
    return jsonify({"status": "success", "timer_state": "running"})

@app.route('/api/pause-timer', methods=['POST'])
def pause_timer():
    """API endpoint to block websites when the user pauses."""
    
    print("--- PAUSE-TIMER API CALLED ---")
    
    # We will try to block the websites and check if it succeeded.
    success = block_websites()
    
    # We also need to save the remaining time from the React app.
    try:
        minutes_remaining = request.json.get('minutes', 0)
        db_data = load_db()
        db_data['screentime_remaining'] = minutes_remaining
        save_db(db_data)
        print(f"Saved remaining time: {minutes_remaining} minutes.")
    except Exception as e:
        print(f"Error saving time during pause: {e}")
        # Even if saving fails, we should still report the block status.

    if success:
        print("--- PAUSE-TIMER SUCCEEDED: Websites should be blocked. ---")
        return jsonify({"status": "success", "action": "blocked"})
    else:
        print("--- PAUSE-TIMER FAILED: Websites were NOT blocked. Check permissions. ---")
        return jsonify({"status": "error", "message": "Failed to modify hosts file."}), 500


if __name__ == "__main__":
    # On startup, make sure the blocker is in the correct state
    app.run(debug=True, port=5000)

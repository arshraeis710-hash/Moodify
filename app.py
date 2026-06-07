from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
import os
import requests
import base64
import logging
from mood_model import detect_mood

load_dotenv()

logging.basicConfig(level=logging.INFO)

app = Flask(__name__)

CLIENT_ID = os.getenv("CLIENT_ID")
CLIENT_SECRET = os.getenv("CLIENT_SECRET")

if not CLIENT_ID or not CLIENT_SECRET:
    raise ValueError(
        "CLIENT_ID and CLIENT_SECRET must be set in the .env file."
    )


def get_token():
    auth_str = CLIENT_ID + ":" + CLIENT_SECRET
    auth_bytes = auth_str.encode("utf-8")
    auth_base64 = base64.b64encode(auth_bytes).decode("utf-8")

    url = "https://accounts.spotify.com/api/token"

    headers = {
        "Authorization": "Basic " + auth_base64
    }

    data = {
        "grant_type": "client_credentials"
    }

    try:
        result = requests.post(
            url,
            headers=headers,
            data=data,
            timeout=10
        )

        result.raise_for_status()

        token_data = result.json()

        return token_data.get("access_token")

    except requests.exceptions.RequestException as e:
        logging.error(f"Spotify token error: {e}")
        return None


def get_songs(mood):
    token = get_token()

    if not token:
        return []

    query_map = {
        "happy": "happy upbeat",
        "sad": "sad emotional",
        "angry": "rock intense",
        "relaxed": "chill calm",
        "energetic": "workout energy edm",
        "funky": "funk groove dance",
        "romantic": "romantic love songs",
        "focus": "lofi study focus",
        "sleepy": "sleep calm ambient"
    }

    query = query_map.get(mood, "chill music")

    url = (
        f"https://api.spotify.com/v1/search?"
        f"q={query}&type=track&limit=6"
    )

    headers = {
        "Authorization": "Bearer " + token
    }

    try:
        result = requests.get(
            url,
            headers=headers,
            timeout=10
        )

        result.raise_for_status()

        data = result.json()

        songs = []

        for item in data.get("tracks", {}).get("items", []):
            songs.append({
                "title": item["name"],
                "artist": item["artists"][0]["name"],
                "image": item["album"]["images"][0]["url"],
                "url": item["external_urls"]["spotify"]
            })

        return songs

    except requests.exceptions.RequestException as e:
        logging.error(f"Spotify search error: {e}")
        return []


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/recommend", methods=["POST"])
def recommend():
    data = request.get_json()

    if not data:
        return jsonify({
            "error": "No data received."
        }), 400

    text = data.get("text", "").strip()

    if not text:
        return jsonify({
            "error": "Please enter some text."
        }), 400

    mood = detect_mood(text)

    logging.info(f"Detected mood: {mood}")

    songs = get_songs(mood)

    return jsonify({
        "mood": mood,
        "songs": songs
    })


if __name__ == "__main__":
    app.run()
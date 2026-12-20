import json
import os
import urllib.error
import urllib.request

from flask import Flask, jsonify, redirect, render_template, request, url_for

app = Flask(__name__)
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:8000").rstrip("/")


def call_backend(method: str, path: str, payload: dict | None = None):
    data = json.dumps(payload).encode() if payload is not None else None
    headers = {"Content-Type": "application/json"} if data else {}
    req = urllib.request.Request(
        f"{BACKEND_URL}{path}", data=data, headers=headers, method=method
    )

    try:
        with urllib.request.urlopen(req, timeout=5) as response:
            return json.loads(response.read().decode()), response.status
    except urllib.error.HTTPError as error:
        try:
            return json.loads(error.read().decode()), error.code
        except (ValueError, UnicodeDecodeError):
            return {"error": "Respuesta inválida del backend"}, error.code
    except (urllib.error.URLError, TimeoutError, ValueError):
        return {"error": "No se pudo conectar con el backend"}, 502


@app.get("/")
def index():
    return render_template("index.html")


@app.post("/games")
def create_game():
    data, status = call_backend("POST", "/games")
    if status >= 400:
        return jsonify(data), status
    return redirect(url_for("game", game_id=data["game_id"]))


@app.get("/games/<game_id>")
def game(game_id: str):
    return render_template("game.html", game_id=game_id)


@app.get("/api/games/<game_id>")
def get_game(game_id: str):
    data, status = call_backend("GET", f"/games/{game_id}")
    return jsonify(data), status


@app.post("/api/games/<game_id>/moves")
def make_move(game_id: str):
    data, status = call_backend(
        "POST", f"/games/{game_id}/moves", request.get_json(silent=True) or {}
    )
    return jsonify(data), status


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)

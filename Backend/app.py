from flask import Flask, jsonify, request
import chess

app = Flask(__name__)
GAMES = {}  # En memoria para arrancar; luego pasarlo a MySQL


def serialize_board(board: chess.Board) -> dict:
    return {
        "fen": board.fen(),
        "turn": "white" if board.turn == chess.WHITE else "black",
        "is_check": board.is_check(),
        "is_checkmate": board.is_checkmate(),
        "is_game_over": board.is_game_over(),
        "legal_moves": [m.uci() for m in board.legal_moves],
    }

@app.post("/games")
def create_game():
    game_id = str(len(GAMES) + 1)
    board = chess.Board()
    GAMES[game_id] = board
    return jsonify({"game_id": game_id, **serialize_board(board)}), 201


@app.get("/games/<game_id>")
def get_game(game_id: str):
    board = GAMES.get(game_id)
    if not board:
        return jsonify({"error": "Partida no encontrada"}), 404
    return jsonify({"game_id": game_id, **serialize_board(board)})


@app.post("/games/<game_id>/moves")
def make_move(game_id: str):
    board = GAMES.get(game_id)
    if not board:
        return jsonify({"error": "Partida no encontrada"}), 404

    data = request.get_json(silent=True) or {}
    move_str = (data.get("move") or "").strip()

    try:
        move = chess.Move.from_uci(move_str)
        if move not in board.legal_moves:
            move = board.parse_san(move_str)
    except ValueError:
        return jsonify({"error": "Movimiento inválido o ilegal"}), 400

    board.push(move)
    return jsonify({"game_id": game_id, "last_move": move.uci(), **serialize_board(board)})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)

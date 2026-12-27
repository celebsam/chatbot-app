from flask import Flask, jsonify, request

try:
    from api.chat_bot import ChatBot, SYSTEM_PROMPT
except ModuleNotFoundError:
    from chat_bot import ChatBot, SYSTEM_PROMPT


app = Flask(__name__)

MAX_MESSAGE_LENGTH = 1_000
MAX_HISTORY_LENGTH = 100


def valid_history(value):
    if not isinstance(value, list) or len(value) > MAX_HISTORY_LENGTH:
        return None

    history = []
    for item in value:
        if (
            not isinstance(item, dict)
            or item.get("role") not in {"user", "assistant"}
            or not isinstance(item.get("content"), str)
        ):
            return None
        history.append(
            {"role": item["role"], "content": item["content"].strip()}
        )

    return history


def get_summary(messages):
    for message in reversed(messages):
        if message["role"] == "system" and message["content"].startswith(
            "Conversation summary:"
        ):
            return message["content"].removeprefix("Conversation summary:\n")
    return ""


@app.post("/api/chat")
def chat():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify(error="A JSON request is required."), 400

    message = payload.get("message")
    history = valid_history(payload.get("history", []))
    summary = payload.get("summary", "")

    if not isinstance(message, str) or not message.strip():
        return jsonify(error="Enter a message."), 400
    if len(message) > MAX_MESSAGE_LENGTH:
        return jsonify(error="Message is too long."), 400
    if history is None:
        return jsonify(error="Conversation history is invalid."), 400
    if not isinstance(summary, str) or len(summary) > 5_000:
        return jsonify(error="Conversation summary is invalid."), 400

    try:
        bot = ChatBot()
        bot.messages = [{"role": "system", "content": SYSTEM_PROMPT}]
        if summary:
            bot.messages.append(
                {
                    "role": "system",
                    "content": f"Conversation summary:\n{summary}",
                }
            )
        bot.messages.extend(history)

        response = bot.bot(message.strip())
        public_history = [
            item
            for item in bot.messages
            if item["role"] in {"user", "assistant"}
        ]

        return jsonify(
            response=response,
            history=public_history,
            summary=get_summary(bot.messages),
        )
    except Exception:
        app.logger.exception("Chat request failed")
        return jsonify(error="Celebsam could not answer right now."), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)

"""
Simple WebSocket server for the Vaelix Companion PC side.

This script listens for WebSocket connections from the Android
companion. When a JSON payload with a "command" field is received,
the server logs the command to a local file and formulates a
response. In a full implementation, you could plug an LLM or other
agent into the `process_command` function to generate intelligent
replies or trigger workflows. For now, it simply echoes the command
back with a prefix.

To run this server on your PC:

  1. Ensure Python 3.8+ is installed.
  2. Install the required dependencies:

         pip install websockets==11.0.3

  3. Run the server:

         python vaelix_companion_server.py

  4. Update the WebSocket URL in your Android app to
     point to the IP address and port where this server is running.

This script is self‑contained and does not make external network
requests. It persists chat history to a JSON file named
`chat_history.json` in the same directory.
"""

import asyncio
import json
import datetime
from pathlib import Path

import websockets

HISTORY_FILE = Path("chat_history.json")


async def process_command(command: str) -> str:
    """Process an incoming command and generate a response.

    In a production environment, this function could interface with an
    AI model, run system commands, or coordinate tasks between
    multiple agents. Here, we return a simple acknowledgement.

    Args:
        command: The command string sent from the client.

    Returns:
        A reply string to be sent back to the client.
    """
    # Example stub logic. Replace or extend as needed.
    return f"Command received: {command}. I'm thinking…"


async def save_history(entry: dict) -> None:
    """Append a chat entry to the history file."""
    history = []
    if HISTORY_FILE.exists():
        try:
            history = json.loads(HISTORY_FILE.read_text())
        except json.JSONDecodeError:
            history = []
    history.append(entry)
    HISTORY_FILE.write_text(json.dumps(history, indent=2))


async def handler(websocket: websockets.WebSocketServerProtocol) -> None:
    """Handle incoming WebSocket connections."""
    async for message in websocket:
        try:
            data = json.loads(message)
        except json.JSONDecodeError:
            await websocket.send(
                json.dumps({
                    "error": "Invalid JSON payload",
                    "raw": message,
                })
            )
            continue

        command = data.get("command")
        if not command:
            await websocket.send(
                json.dumps({
                    "error": "Missing 'command' field in payload",
                    "raw": data,
                })
            )
            continue

        timestamp = datetime.datetime.utcnow().isoformat() + "Z"
        # Save incoming message
        await save_history({"timestamp": timestamp, "source": "android", "message": command})

        # Generate a response
        reply = await process_command(command)
        # Save outgoing reply
        await save_history({"timestamp": timestamp, "source": "pc", "message": reply})

        await websocket.send(json.dumps({"message": reply}))


async def main() -> None:
    async with websockets.serve(handler, "0.0.0.0", 8765):
        print("Vaelix Companion Server listening on port 8765…")
        await asyncio.Future()  # run forever


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("Server stopped by user")
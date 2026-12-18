"""Read the public MCP server card (no sign-in) and print the server address and protocol versions.
The tools themselves need an OAuth sign-in; their list is in ../../mcp/tools.json.

    pip install requests
    python mcp-tools-list.py
"""
import requests

card = requests.get("https://streamlivepro.io/mcp/server-card", timeout=30).json()
print(card["title"], "-", card["description"])
for remote in card["remotes"]:
    print(remote["type"], remote["url"], ", ".join(remote.get("supportedProtocolVersions", [])))

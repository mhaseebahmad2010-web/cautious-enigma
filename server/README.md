# Your own free game and multiplayer server

Costs nothing: no account, no subscription, no extra packages. It needs Node.js 18 or newer (free, https://nodejs.org).

## Start it

1. Download this repository as a ZIP (green **Code** button, **Download ZIP**) and unpack it.
2. Open the folder `server`.
3. Windows: double-click `START-Windows.bat`. Linux or Mac: run `./start.sh`.
4. The window shows two addresses. Open the first one on this computer. Give the second one (`http://192.168...`) to friends on the same Wi-Fi.
5. In the game choose **Friends**, **New room**, and tell your friends the code.

If Windows asks about the firewall, allow access on private networks, otherwise friends cannot connect.

## Friends in another house

They need a way to reach your computer. Two free ways:

- Port forwarding in your router: port 8080 to this computer. Some internet providers do not allow this.
- A free quick tunnel with Cloudflare's `cloudflared` program: `cloudflared tunnel --url http://localhost:8080`. It prints a web address for your friends. It is meant for testing and the address changes every time.

## What it does

`server.mjs` sends the game files (folder `sitehd`) and passes player positions between people in the same room. It stores nothing. Limits: 200 connections, 8 players in a room.

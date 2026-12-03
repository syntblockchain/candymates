# Game9KCandyMates

Game9KCandyMates is an online multiplayer match-3 game for up to 4 mates, all on one shared candy board. Play it at **https://syntblockchain.github.io/candymates/** or jump straight into the shared room at **https://syntblockchain.github.io/candymates/mate**.

- **One shared board**: everyone swaps on the same 16×10 board (as wide as the Pacmates maze) at the same time. Glossy boiled-sweet candies: strawberry hearts, peach drops, lemon stars, mint chews, blueberry gumdrops and lavender gems. Buttons, scores and the clock are little wrapped sweets. Line up 3 or more matching candies to clear them; the points go to whoever made the swap, including every cascade it sets off. Grab the good moves before your mates do, or ruin their set-ups.
- **Two ways to play** (picked in the lobby before starting, once 2 or more players have joined; a solo game is free for all):
  - **Free for all**: everyone swaps at once on the shared board.
  - **Take turns**: players swap one at a time in player order, 10 turns each. Each turn has a 10-second clock (shown in place of the game clock); if you don't swap in time your turn is skipped. A banner shows whose turn it is, and you get a chime when it's yours.
- **Head to head**: in free for all, highest score after 3 minutes wins; in take turns, highest score after everyone's 10 turns. A short "Ready?" countdown starts each game, the clock turns red for the last 10 seconds with a tick every second, and a tied top score is a draw.
- **Special candies**:
  - Match **4 in a row**: striped candy. When it's cleared it wipes out its whole row or column.
  - Match an **L or T** shape: wrapped candy. Blasts the 3×3 around it.
  - Match **5 in a row**: colour bomb (a chocolate ball with sprinkles). Swap it with any candy to clear every candy of that colour.
  - **Combos**: swap two specials together. Two striped: a row and a column. Striped + wrapped: three rows and three columns. Two wrapped: a 5×5 blast. Colour bomb + striped/wrapped: every candy of that colour becomes that special and goes off. Two colour bombs: the whole board.
- **Cascades**: candies fall into the gaps and new ones drop in from the top. Each cascade level multiplies the points (×2, ×3…). If the board runs out of moves it's reshuffled.
- **See your mates**: everyone's mouse pointer glides live across the board as a little arrow in their colour with their name, the sweet they're over glows in their colour (and fills when they've picked it), and points pop up in the colour of the player who scored them.
- **Controls**: drag a candy onto a neighbour, or click one candy then a neighbour. Works with touch too. Keyboard: arrows to move, Space or Enter to pick a candy, then an arrow to swap it that way.
- **Room codes**: create a room and share the 4-letter code (e.g. `WFTF`) or the invite link. Friends can join a game that's already running.
- **Link rooms**: share a link like https://syntblockchain.github.io/candymates/mate and nobody needs a code. The first person to open it hosts and everyone else joins. If the host leaves, remaining players reconnect under a new host using their latest game checkpoint when available. If whoever holds the room can't be reached (a frozen tab still holding it, or a host on a network others can't connect to), players don't get stuck: everyone moves on to the same backup room automatically and still sees the room by its usual name. Any 2–16 letters, numbers or dashes work as a room name.
- **Embedding for many groups**: an app that embeds the game can give each group its own private room by passing its own session id: `https://syntblockchain.github.io/candymates/?group=<session id>`. Everyone with the same id lands in the same room, different ids never meet, and ids can be any length or characters (they're hashed into a 4-letter room code). Plain `/mate` stays one shared room.
- **Sound**: a different background track each round, quietly during play: Sugar Rush, then Cotton Confetti, then Playful Pastries, then back to the start ([`public/assets/audio/`](public/assets/audio/)). Every player hears the same track for that round. It follows the shared game clock so every player hears the same part, fades in and out, and crossfades into itself at the end so the loop feels continuous. Music and sound-effect buttons either side of the clock turn each on or off; your choice is remembered on your device and only affects you. Effects are synthesized with Web Audio and kept kawaii: "pi-pu!" chirps and little bells that climb a scale with each cascade, a twinkle when you make a special, a sparkly swish for striped candies, a springy boing for wrapped ones, a rainbow glissando for colour bombs, and countdown ticks.

## Sharing and camera

Use the language selector for Vietnamese or English. The share panel remains available in the lobby and during/after a game; scan its QR code on a phone to open the current room. Before joining a room the QR opens the home page. Up to four people can play, and a player can join an active round if a slot is free.

Camera and microphone are optional: join a room, open **Room controls → Camera and microphone**, and explicitly enable them. The four numbered camera tiles appear below the game by default; use **Open camera popup** to float the same tiles over the page while continuing to play, and **Return below game** (or Escape) to move them back. The tiles follow player slots and show a placeholder when a camera is off. Tap a video if the browser blocks audio playback. Permissions and HTTPS (or localhost) are required; use Turn off to stop capture. Audio/video is sent directly to other room members via PeerJS, with the same configured STUN/TURN servers as game connections. Some browsers require tapping a video to enable audio playback. Optionally select background replacement before enabling the camera: MediaPipe Selfie Segmentation is loaded from unpkg and replaces the background with a solid colour. If loading or processing fails, capture stops rather than sending the unprocessed camera unexpectedly. TURN configuration may be necessary for restrictive networks.

The host can independently enable or disable camera, voice, chat and candy highlighting in **Host: room options**, including during a game. Media capture is opt-in for each player; when the host changes camera or voice permissions, existing captures stop and players must opt in again. To highlight, select **Highlight a candy** and tap a board cell; the mark is visible briefly. Chat is ephemeral and is not replayed to late joiners. These are room controls enforced by the host for chat and highlights and by participating clients for media; they are not a security boundary against modified clients making direct peer-to-peer calls.

When a host leaves, remaining players reconnect to a new host using staggered retries and backup room slots. During a game, players receive checkpoints after swaps and roughly once per second. A new host restores the latest checkpoint it received, including the board, clock, scores and options. Players reconnect with their previous names and scores; slots are reserved for 30 seconds, and the game pauses for up to 8 seconds for them. The most recent updates may be lost if the host disconnects before a checkpoint arrives; if no checkpoint was received, the room returns to a fresh lobby. In turn mode an absent player’s turn is skipped after the pause. Backup slots can also split players temporarily when the original host is unreachable rather than actually gone.

## How it works

There is no game server. Candymates is peer-to-peer, so it runs on any static host, including GitHub Pages.

- The **host's browser** runs the game engine ([`public/engine.js`](public/engine.js)) and the board rules ([`public/board.js`](public/board.js)): matches, specials, cascades, scores and the clock. Players send game inputs to the host, which validates moves and scores. During recovery, a new host restores a checkpoint received from the previous host.
- Each swap is checked against the candies actually on the board (by id), so a swap made on a board that has just changed is refused rather than swapping the wrong candies. When you pick or swap a candy, your screen first skips to the latest board (finishing other players' animations instantly), so a busy 4-player board doesn't leave you swapping on an out-of-date view.
- The host sends each swap as a list of steps (what was cleared, then the board after candies fall). Every player's browser animates those steps in order, so everyone sees the same thing even when several people swap at once.
- Players connect to the host over WebRTC using [PeerJS](https://peerjs.com/) ([`public/net.js`](public/net.js)). PeerJS's free cloud server only introduces players to each other; game traffic goes directly between browsers.
- Some browser pairs and networks can't connect directly (e.g. Firefox ↔ Chrome, phones on mobile data, strict work networks). For those, add a free relay (TURN) server: sign up at [Metered Open Relay](https://www.metered.ca/tools/openrelay/) and paste your credentials URL into `turnCredentialsUrl` in [`public/config.js`](public/config.js).

## Run locally

```bash
npm install
npm start
```

Open http://localhost:3000 (or http://localhost:3000/mate for the link room). To play locally, create a room in one browser window and join with the code from another window or device. An internet connection is still needed to reach the PeerJS service.

## Test

```bash
npm test
```

## Deploy

Every push to `main` runs the tests and publishes the `public/` folder to GitHub Pages ([`.github/workflows/pages.yml`](.github/workflows/pages.yml)).

1. In the repository's **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**.
2. Merge the workflow changes into `main`. The push will trigger the deployment, or run **Deploy to GitHub Pages** manually from the **Actions** tab on `main`.
3. When the workflow succeeds, open https://syntblockchain.github.io/candymates/. For a fork, the URL is normally `https://<owner>.github.io/<repository>/`.

If deployment is blocked, check the workflow logs and ensure the `github-pages` environment permits deployments from `main`. The site is static; multiplayer still requires access to PeerJS and may require a TURN relay as described above.

## Assets

Everything is drawn in code, and sound effects are synthesized; the background music is in `public/assets/audio/`. The lobby logo is `public/assets/image/candymates-logo.png`; see [`public/assets/README.md`](public/assets/README.md).

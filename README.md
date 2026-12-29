# F1 Telemetry Lab

An iPad-first F1 25 telemetry analysis project. The first milestone is proving that real UDP telemetry from a PS5 can be received and decoded on an iPad. The analysis dashboard comes after the data path is proven.

## Current status

- [x] Public GitHub repository created
- [x] Initial project scaffold
- [ ] Confirm an iPad-native UDP receiver can bind to port 20777
- [ ] Receive a real F1 25 packet from the PS5
- [ ] Decode the F1 25 packet header and Car Telemetry packet
- [ ] Forward verified values to the dashboard
- [ ] Add lap, sector and corner analysis

**No simulated telemetry is presented as real data.** Until the receiver is connected, the dashboard displays empty values.

## Hardware

- PlayStation 5 running F1 25
- iPad on the same local Wi-Fi network
- No desktop computer assumed

## Important architecture note

A normal Safari webpage cannot open a raw UDP socket. GitHub Pages can host static website files, but it cannot act as a UDP listener or run a persistent server process.

The live setup therefore needs an iPad-side helper that:
1. Receives UDP datagrams from F1 25 on port `20777`.
2. Decodes the F1 25 packet format (little-endian, 29-byte packet header).
3. Exposes verified readings to a local dashboard interface.

We will test the receiver independently before investing in advanced dashboard features. The helper must remain in the foreground during a session unless iPadOS supports the required background execution mode.

## F1 25 configuration to test

In F1 25: Game Options → Settings → Telemetry Settings.

- UDP Telemetry: On
- UDP Format: 2025
- UDP Port: 20777
- UDP Send Rate: start with 10 Hz
- UDP IP address: the iPad's local network IP
- UDP Broadcast Mode: Off initially (unicast to the iPad)

The PS5 and iPad must be on the same local network. The exact iPad receiver app and local-network permissions are still to be validated.

## Official packet documentation

- [EA F1 25 UDP specification (official forum attachment)](https://forums.ea.com/t5/s/tghpe58374/attachments/tghpe58374/f1-games-game-info-hub-en/61/4/Data%20Output%20from%20F1%2025%20v3.pdf)
- [EA F1 25 UDP specification discussion](https://forums.ea.com/discussions/f1-25-general-discussion-en/discussion-f1%C2%AE25-udp-specification/12187351)

## Repository layout

- `index.html` — initial dashboard shell; intentionally shows no data until a real receiver is connected.
- `README.md` — project scope, architecture and test checklist.

## Principle

**Real packets first. Analysis second.** A beautiful dashboard without a verified data source is not a successful telemetry tool.

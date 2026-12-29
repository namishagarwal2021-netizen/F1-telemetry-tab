/**
 * F1 25 UDP packet decoder (2025 format).
 *
 * Input is one complete UDP datagram as an ArrayBuffer or Uint8Array.
 * This module deliberately rejects unknown formats and malformed packets.
 * Packet layout references: EA's F1 25 UDP specification.
 */

export const F1_25_FORMAT = 2025;
export const HEADER_SIZE = 29;
export const CAR_TELEMETRY_PACKET_ID = 6;
export const CAR_TELEMETRY_ENTRY_SIZE = 60;
export const MAX_CARS = 22;

export function parseHeader(input) {
  const bytes = toBytes(input);
  if (bytes.byteLength < HEADER_SIZE) {
    throw new Error(`Packet too short for F1 header: ${bytes.byteLength} bytes`);
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    packetFormat: view.getUint16(0, true),
    gameYear: view.getUint8(2),
    gameMajorVersion: view.getUint8(3),
    gameMinorVersion: view.getUint8(4),
    packetVersion: view.getUint8(5),
    packetId: view.getUint8(6),
    sessionUid: view.getBigUint64(7, true).toString(),
    sessionTime: view.getFloat32(15, true),
    frameIdentifier: view.getUint32(19, true),
    overallFrameIdentifier: view.getUint32(23, true),
    playerCarIndex: view.getUint8(27),
    secondaryPlayerCarIndex: view.getUint8(28)
  };
}

export function parseCarTelemetry(input) {
  const bytes = toBytes(input);
  const header = parseHeader(bytes);

  if (header.packetFormat !== F1_25_FORMAT) {
    throw new Error(`Unsupported F1 UDP format: ${header.packetFormat}`);
  }
  if (header.packetId !== CAR_TELEMETRY_PACKET_ID) {
    throw new Error(`Expected Car Telemetry packet (6), received packet ${header.packetId}`);
  }
  if (header.playerCarIndex >= MAX_CARS) {
    throw new Error(`Invalid player car index: ${header.playerCarIndex}`);
  }

  const carOffset = HEADER_SIZE + header.playerCarIndex * CAR_TELEMETRY_ENTRY_SIZE;
  const requiredLength = carOffset + CAR_TELEMETRY_ENTRY_SIZE;
  if (bytes.byteLength < requiredLength) {
    throw new Error(`Car telemetry payload incomplete: expected at least ${requiredLength} bytes, received ${bytes.byteLength}`);
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    header,
    car: {
      speedKph: view.getUint16(carOffset, true),
      throttle: view.getFloat32(carOffset + 2, true),
      steer: view.getFloat32(carOffset + 6, true),
      brake: view.getFloat32(carOffset + 10, true),
      clutch: view.getUint8(carOffset + 14),
      gear: view.getInt8(carOffset + 15),
      engineRpm: view.getUint16(carOffset + 16, true)
    }
  };
}

function toBytes(input) {
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  throw new TypeError("Expected an ArrayBuffer or Uint8Array");
}

import { crc32, inflateRawSync } from "node:zlib";

function directoryEnd(buffer) {
  // The final record is 22 bytes, followed by up to 65535 bytes of comment.
  const earliest = Math.max(0, buffer.length - 22 - 65535);
  for (let end = buffer.length - 22; end >= earliest; end--) {
    if (
      buffer.readUInt32LE(end) === 0x06054b50 &&
      end + 22 + buffer.readUInt16LE(end + 20) === buffer.length
    )
      return end;
  }
  throw Error();
}

function extract(buffer, entry, directory) {
  const flags = buffer.readUInt16LE(entry + 8);
  const method = buffer.readUInt16LE(entry + 10);
  const crc = buffer.readUInt32LE(entry + 16);
  const compressed = buffer.readUInt32LE(entry + 20);
  const size = buffer.readUInt32LE(entry + 24);
  const local = buffer.readUInt32LE(entry + 42);
  if (
    flags & 1 ||
    ![0, 8].includes(method) ||
    size === 0xffffffff ||
    local + 30 > directory ||
    buffer.readUInt32LE(local) !== 0x04034b50 ||
    buffer.readUInt16LE(local + 6) !== flags ||
    buffer.readUInt16LE(local + 8) !== method
  )
    throw Error();

  // With a data descriptor (bit 3), sizes and CRC only appear after the data.
  if (
    !(flags & 8) &&
    (buffer.readUInt32LE(local + 14) !== crc ||
      buffer.readUInt32LE(local + 18) !== compressed ||
      buffer.readUInt32LE(local + 22) !== size)
  )
    throw Error();
  const length = buffer.readUInt16LE(local + 26);
  const start = local + 30 + length + buffer.readUInt16LE(local + 28);
  if (
    start + compressed > directory ||
    length !== buffer.readUInt16LE(entry + 28) ||
    !buffer
      .subarray(local + 30, local + 30 + length)
      .equals(buffer.subarray(entry + 46, entry + 46 + length))
  )
    throw Error();
  const data = buffer.subarray(start, start + compressed);
  const result =
    method === 0 ? data : inflateRawSync(data, { maxOutputLength: size || 1 });
  if (result.length !== size || crc32(result) !== crc) throw Error();
  return result;
}

export function zipEntry(buffer, name) {
  const end = directoryEnd(buffer);
  const count = buffer.readUInt16LE(end + 10);
  const directory = buffer.readUInt32LE(end + 16);
  if (
    buffer.readUInt32LE(end + 4) !== 0 ||
    count === 0xffff ||
    buffer.readUInt16LE(end + 8) !== count ||
    directory + buffer.readUInt32LE(end + 12) !== end
  )
    throw Error();

  let entry = directory;
  for (let i = 0; i < count; i++) {
    if (entry + 46 > end || buffer.readUInt32LE(entry) !== 0x02014b50)
      throw Error();
    const nameEnd = entry + 46 + buffer.readUInt16LE(entry + 28);
    const next =
      nameEnd +
      buffer.readUInt16LE(entry + 30) +
      buffer.readUInt16LE(entry + 32);
    if (next > end) throw Error();
    if (buffer.toString("utf8", entry + 46, nameEnd) === name)
      return extract(buffer, entry, directory);
    entry = next;
  }
  throw Error();
}

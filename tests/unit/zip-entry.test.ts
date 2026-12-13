import { crc32, deflateRawSync } from "node:zlib";
import { expect, it } from "vitest";
// @ts-expect-error The ZIP reader is a JavaScript tool.
import { zipEntry } from "../../scripts/zip-entry.mjs";

function zip(wrongCrc = false) {
  const files: Buffer[] = [];
  const entries: Buffer[] = [];
  let offset = 0;
  for (const [name, method] of [
    ["plain.txt", 0],
    ["stripe.exe", 8],
  ] as const) {
    const file = Buffer.from(name);
    const contents = Buffer.from("Contents of " + name);
    const data = method === 8 ? deflateRawSync(contents) : contents;
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(method, 8);
    local.writeUInt32LE(wrongCrc ? 0 : crc32(contents), 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(contents.length, 22);
    local.writeUInt16LE(file.length, 26);
    files.push(local, file, data);

    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50);
    entry.writeUInt16LE(20, 4);
    local.copy(entry, 6, 4);
    entry.writeUInt32LE(offset, 42);
    entries.push(entry, file);
    offset += local.length + file.length + data.length;
  }
  const directory = Buffer.concat(entries);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(2, 8);
  end.writeUInt16LE(2, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...files, directory, end]);
}

it("reads stored and deflated ZIP entries by name", () => {
  const archive = zip();
  for (const name of ["plain.txt", "stripe.exe"])
    expect(zipEntry(archive, name)).toEqual(Buffer.from("Contents of " + name));
});

it("rejects a ZIP entry with a wrong CRC", () => {
  expect(() => zipEntry(zip(true), "stripe.exe")).toThrow();
});

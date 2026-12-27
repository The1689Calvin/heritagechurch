import test from "node:test";
import assert from "node:assert/strict";
import { centralClock, nextService, calendarFile } from "../schedule.js";

test("clock always uses Tulsa time", () => {
  assert.equal(centralClock(new Date("2026-12-27T20:14Z")), "2:14 PM CT");
  assert.equal(centralClock(new Date("2026-07-12T05:00Z")), "12:00 AM CT");
});

for (const [period, at, expected] of [
  ["morning", "2026-12-27T16:29:59.999Z", "2026-12-27T16:30Z"],
  ["morning", "2026-12-27T16:30Z", "2027-01-03T16:30Z"],
  ["evening", "2026-12-27T16:30Z", "2026-12-27T23:30Z"],
  ["evening", "2026-12-27T23:30Z", "2027-01-03T23:30Z"],
  ["evening", "2026-12-28T00:15Z", "2027-01-03T23:30Z"],
  ["morning", "2026-03-01T17:00Z", "2026-03-08T15:30Z"],
  ["evening", "2026-03-08T07:30Z", "2026-03-08T22:30Z"],
  ["morning", "2026-10-25T16:00Z", "2026-11-01T16:30Z"],
  ["evening", "2026-11-01T06:30Z", "2026-11-01T23:30Z"]
]) {
  test(`next Sunday ${period} from ${at}`, () => {
    const now = new Date(at);
    assert.deepEqual(nextService(period, now), new Date(expected));
    assert.deepEqual(now, new Date(at));
  });
}

test("calendar export is a single UTC event with a stable ID and no fixed duration", () => {
  const now = new Date("2026-12-27T19:14:20.543Z");
  const start = nextService("evening", now);
  const data = calendarFile("evening", start, now);
  const lines = data.split("\r\n");
  assert.equal(lines[0], "BEGIN:VCALENDAR");
  assert.ok(lines.includes("DTSTAMP:20261227T191420Z"));
  assert.ok(lines.includes("DTSTART:20261227T233000Z"));
  assert.ok(lines.includes("SUMMARY:Sunday Evening Worship at Heritage Church Tulsa"));
  assert.ok(lines.includes("URL:https://www.heritagechurchtulsa.com/media/live"));
  assert.ok(lines.every(line => Buffer.byteLength(line) <= 75));
  assert.equal(lines.filter(line => line === "BEGIN:VEVENT").length, 1);
  assert.ok(data.endsWith("END:VEVENT\r\nEND:VCALENDAR\r\n"));
  assert.doesNotMatch(data, /DTEND|DURATION|RRULE/);
  const id = lines.find(line => line.startsWith("UID:"));
  assert.ok(id && calendarFile("evening", start, start).includes(id));
});

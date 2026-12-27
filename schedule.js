const timeZone = "America/Chicago";
const clock = new Intl.DateTimeFormat("en-US", {
  timeZone, hour: "numeric", minute: "2-digit", hour12: true
});
const hour = new Intl.DateTimeFormat("en-US", {
  timeZone, hour: "2-digit", hourCycle: "h23"
});

export function centralClock(now = new Date()) {
  return clock.format(now) + " CT";
}

export function nextService(period, now = new Date()) {
  const targetHour = period === "morning" ? 10 : 17;
  const sunday = new Date(now);
  sunday.setUTCDate(now.getUTCDate() + (7 - now.getUTCDay()) % 7);
  // Both services fall on Sunday UTC. At 18:30 UTC the local clock has
  // already changed on DST Sundays. Recheck it for each candidate week.
  sunday.setUTCHours(18, 30, 0, 0);
  function start() {
    const difference = targetHour - Number(hour.format(sunday));
    return new Date(sunday.getTime() + difference * 3600000);
  }
  const candidate = start();
  if (candidate > now) return candidate;
  sunday.setUTCDate(sunday.getUTCDate() + 7);
  return start();
}

function timestamp(date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function calendarFile(period, start, now = new Date()) {
  const worship = period === "morning" ? "Morning" : "Evening";
  const live = "https://www.heritagechurchtulsa.com/media/live";
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Heritage Live//Sunday Worship//EN",
    "BEGIN:VEVENT",
    `UID:heritage-live-${timestamp(start)}@the1689calvin.github.io`,
    "DTSTAMP:" + timestamp(now),
    "DTSTART:" + timestamp(start),
    `SUMMARY:Sunday ${worship} Worship at Heritage Church Tulsa`,
    "DESCRIPTION:Watch online at " + live,
    "URL:" + live,
    "END:VEVENT",
    "END:VCALENDAR",
    ""
  ].join("\r\n");
}

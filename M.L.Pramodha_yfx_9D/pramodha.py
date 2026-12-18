import json
import os
import re
import threading
import urllib.error
import urllib.request
import webbrowser
from http.server import BaseHTTPRequestHandler, HTTPServer


def parse_time_to_minutes(text: str) -> int | None:
    """Convert time strings like '9am', '09:30', '2:15 pm', or '14:00' to minutes."""
    match = re.match(r"^\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*$", text.strip(), re.I)
    if not match:
        return None
    hour = int(match.group(1))
    minute = int(match.group(2) or 0)
    meridiem = (match.group(3) or "").lower()

    if meridiem == "pm" and hour < 12:
        hour += 12
    elif meridiem == "am" and hour == 12:
        hour = 0

    if not (0 <= hour <= 23 and 0 <= minute <= 59):
        return None
    return hour * 60 + minute


def format_minutes(minutes: int) -> str:
    """Format minutes from midnight into 12-hour readable time."""
    minutes = max(0, min(23 * 60 + 59, minutes))
    hour, minute = divmod(minutes, 60)
    suffix = "AM" if hour < 12 else "PM"
    display_hour = hour % 12 or 12
    return f"{display_hour:02d}:{minute:02d} {suffix}"


def parse_fixed_schedule(schedule_text: str) -> list[dict]:
    """Parse lines like '09:00-10:30 Math Class' or '1:00 PM to 2:00 PM Lunch'."""
    pattern = re.compile(
        r"^\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\s*(?:-|–|to)\s*"
        r"(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\s*[:\-–]?\s*(.+?)\s*$",
        re.I,
    )
    blocks = []
    for raw_line in schedule_text.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        m = pattern.match(line)
        if not m:
            continue
        start = parse_time_to_minutes(m.group(1))
        end = parse_time_to_minutes(m.group(2))
        title = m.group(3).strip()
        if start is not None and end is not None and end > start and title:
            blocks.append({
                "start": start,
                "end": end,
                "title": title,
                "kind": "fixed",
            })
    blocks.sort(key=lambda b: (b["start"], b["end"]))
    return blocks


def extract_duration_minutes(clause: str) -> tuple[int, str]:
    """Extract duration (e.g. '2 hours', '45m', '1.5h') and return (minutes, cleaned_clause)."""
    dur_pattern = re.compile(
        r"(?:\bfor\s+)?(\d+(?:\.\d+)?)\s*(hours?|hrs?|h|minutes?|mins?|m)\b",
        re.I,
    )
    total_minutes = 0
    for match in dur_pattern.finditer(clause):
        value = float(match.group(1))
        unit = match.group(2).lower()
        if unit.startswith("h"):
            total_minutes += int(round(value * 60))
        else:
            total_minutes += int(round(value))

    cleaned = dur_pattern.sub("", clause).strip()
    return (total_minutes if total_minutes > 0 else 45), cleaned


def parse_prompt(prompt_text: str) -> dict:
    """Extract day bounds, break preference, and task list from a natural prompt."""
    day_start = 8 * 60
    day_end = 21 * 60

    start_match = re.search(
        r"\b(?:start|begin|wake(?:\s+up)?|from)\s+(?:at\s+)?(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\b",
        prompt_text,
        re.I,
    )
    if start_match:
        parsed = parse_time_to_minutes(start_match.group(1))
        if parsed is not None:
            day_start = parsed

    end_match = re.search(
        r"\b(?:end|finish|stop|sleep|until|to|by)\s+(?:at\s+|by\s+)?(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\b",
        prompt_text,
        re.I,
    )
    if end_match:
        parsed = parse_time_to_minutes(end_match.group(1))
        if parsed is not None and parsed > day_start:
            day_end = parsed

    wants_breaks = bool(re.search(r"\bbreaks?\b", prompt_text, re.I))
    break_mins = 10
    break_match = re.search(
        r"\b(\d+)\s*(?:m|min|mins|minutes?)\s+breaks?\b|\bbreaks?\s*(?:of\s*)?(\d+)\s*(?:m|min|mins|minutes?)\b",
        prompt_text,
        re.I,
    )
    if break_match:
        break_mins = int(break_match.group(1) or break_match.group(2))

    # Split prompt into candidate task clauses
    raw_clauses = re.split(r"[\n,;]+|\b(?:and\s+then|then|and)\b", prompt_text, flags=re.I)
    filler_prefix = re.compile(
        r"^(?:i\s+(?:need|want|have)\s+to|please\s+(?:plan|schedule)|"
        r"schedule|plan|add|include|do|work\s+on|make\s+time\s+for)\s+",
        re.I,
    )
    time_bound_only = re.compile(
        r"^(?:start|begin|wake|end|finish|stop|sleep|from|until|by|take\s+(?:short\s+)?breaks?|include\s+breaks?|with\s+breaks?).*$",
        re.I,
    )

    tasks = []
    for clause in raw_clauses:
        c = clause.strip(" .:-()")
        if not c or time_bound_only.match(c):
            continue
        duration, cleaned = extract_duration_minutes(c)
        cleaned = re.sub(
            r"\b(?:start|end|finish)\s+(?:at|by)\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?\b",
            "",
            cleaned,
            flags=re.I,
        ).strip(" .:-()")
        while True:
            updated = filler_prefix.sub("", cleaned).strip(" .:-()")
            if updated == cleaned:
                break
            cleaned = updated
        if not cleaned or len(cleaned) < 2:
            continue
        priority = 1 if re.search(r"\b(urgent|priority|important|first|asap)\b", c, re.I) else 2
        tasks.append({
            "title": cleaned[:1].upper() + cleaned[1:],
            "duration": duration,
            "priority": priority,
        })

    tasks.sort(key=lambda t: t["priority"])
    return {
        "day_start": day_start,
        "day_end": day_end,
        "wants_breaks": wants_breaks,
        "break_mins": break_mins,
        "tasks": tasks,
    }


def compute_free_slots(day_start: int, day_end: int, fixed_blocks: list[dict]) -> list[tuple[int, int]]:
    """Return available [start, end] intervals within the day."""
    slots = []
    cursor = day_start
    for block in fixed_blocks:
        if block["end"] <= cursor:
            continue
        if block["start"] >= day_end:
            break
        if block["start"] > cursor:
            slots.append((cursor, min(block["start"], day_end)))
        cursor = max(cursor, block["end"])
    if cursor < day_end:
        slots.append((cursor, day_end))
    return slots


def build_offline_plan(schedule_text: str, prompt_text: str) -> dict:
    """Schedule tasks into open gaps around fixed commitments."""
    fixed_blocks = parse_fixed_schedule(schedule_text)
    parsed = parse_prompt(prompt_text)

    day_start = parsed["day_start"]
    day_end = parsed["day_end"]
    if fixed_blocks:
        day_start = min(day_start, fixed_blocks[0]["start"])
        day_end = max(day_end, fixed_blocks[-1]["end"])

    free_slots = compute_free_slots(day_start, day_end, fixed_blocks)
    planned_blocks = [
        {
            "start": format_minutes(b["start"]),
            "end": format_minutes(b["end"]),
            "start_min": b["start"],
            "title": b["title"],
            "type": "Fixed Schedule",
        }
        for b in fixed_blocks
    ]

    unscheduled = []
    slot_idx = 0
    for task in parsed["tasks"]:
        remaining = task["duration"]
        placed_any = False

        while remaining > 0 and slot_idx < len(free_slots):
            s_start, s_end = free_slots[slot_idx]
            available = s_end - s_start
            if available < 15:
                slot_idx += 1
                continue

            chunk = min(remaining, available)
            planned_blocks.append({
                "start": format_minutes(s_start),
                "end": format_minutes(s_start + chunk),
                "start_min": s_start,
                "title": task["title"] if chunk == task["duration"] else f"{task['title']} (part)",
                "type": "Planned Task",
            })
            placed_any = True
            new_start = s_start + chunk
            remaining -= chunk

            if parsed["wants_breaks"] and chunk >= 30 and (s_end - new_start) >= parsed["break_mins"]:
                planned_blocks.append({
                    "start": format_minutes(new_start),
                    "end": format_minutes(new_start + parsed["break_mins"]),
                    "start_min": new_start,
                    "title": "Short Break",
                    "type": "Break",
                })
                new_start += parsed["break_mins"]

            if new_start >= s_end:
                slot_idx += 1
            else:
                free_slots[slot_idx] = (new_start, s_end)

        if remaining > 0:
            label = f"{task['title']} ({remaining}m left)" if placed_any else f"{task['title']} ({remaining}m)"
            unscheduled.append(label)

    planned_blocks.sort(key=lambda b: b["start_min"])
    for b in planned_blocks:
        b.pop("start_min", None)

    summary = (
        f"Scheduled {len(planned_blocks)} blocks between "
        f"{format_minutes(day_start)} and {format_minutes(day_end)} (Offline Smart Planner)."
    )
    if unscheduled:
        summary += f" Could not fit: {', '.join(unscheduled)}."

    return {"summary": summary, "items": planned_blocks}


def build_ai_plan(schedule_text: str, prompt_text: str, api_key: str) -> dict:
    """Use Gemini REST API to generate a JSON planner, with no extra packages needed."""
    system_instruction = (
        "You are an expert daily planner assistant. Given the user's fixed schedule and "
        "prompt, create an optimal, realistic time-blocked daily planner.\n"
        "Respond ONLY with valid JSON matching this schema:\n"
        '{"summary": "short summary string", '
        '"items": [{"start": "08:00 AM", "end": "09:00 AM", "title": "Task", '
        '"type": "Fixed Schedule | Planned Task | Break"}]}'
    )
    user_content = (
        f"Fixed Schedule:\n{schedule_text or '(None)'}\n\n"
        f"User Prompt:\n{prompt_text}"
    )
    payload = {
        "contents": [{"parts": [{"text": f"{system_instruction}\n\n{user_content}"}]}],
        "generationConfig": {"responseMimeType": "application/json"},
    }
    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"gemini-2.5-flash:generateContent?key={api_key.strip()}"
    )
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    raw_text = data["candidates"][0]["content"]["parts"][0]["text"]
    result = json.loads(raw_text)
    if "items" not in result:
        raise ValueError("Missing 'items' in AI response")
    result.setdefault("summary", "Generated with Gemini AI.")
    return result


HTML_PAGE = r"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Smart Schedule &amp; Prompt Planner</title>
  <style>
    :root {
      --bg: #0f172a;
      --card: #1e293b;
      --border: #334155;
      --text: #f8fafc;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --fixed: #f59e0b;
      --task: #22c55e;
      --break: #a855f7;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      padding: 24px;
    }
    .container { max-width: 1050px; margin: 0 auto; }
    h1 { margin: 0 0 6px; font-size: 1.8rem; }
    .subtitle { color: var(--muted); margin: 0 0 24px; }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1.15fr;
      gap: 20px;
    }
    @media (max-width: 820px) { .grid { grid-template-columns: 1fr; } }
    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 18px;
    }
    label { display: block; font-weight: 600; margin: 12px 0 6px; font-size: 0.92rem; }
    label:first-child { margin-top: 0; }
    textarea, input {
      width: 100%;
      background: #0f172a;
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 10px 12px;
      font: inherit;
      font-size: 0.92rem;
    }
    textarea { resize: vertical; min-height: 110px; }
    .btn-row { display: flex; gap: 10px; margin-top: 16px; }
    button {
      border: none;
      border-radius: 10px;
      padding: 10px 16px;
      font-weight: 600;
      cursor: pointer;
      font-size: 0.95rem;
    }
    .primary { background: var(--accent); color: #0f172a; flex: 1; }
    .secondary { background: #334155; color: var(--text); }
    .summary {
      background: #0f172a;
      border-left: 4px solid var(--accent);
      padding: 10px 12px;
      border-radius: 8px;
      margin-bottom: 14px;
      font-size: 0.92rem;
      color: #cbd5e1;
    }
    .timeline { display: flex; flex-direction: column; gap: 10px; }
    .slot {
      display: grid;
      grid-template-columns: 165px 1fr auto;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      background: #0f172a;
      border: 1px solid var(--border);
      border-radius: 10px;
    }
    .time { font-family: ui-monospace, monospace; font-size: 0.86rem; color: var(--accent); }
    .title { font-weight: 600; }
    .badge {
      font-size: 0.75rem;
      padding: 3px 9px;
      border-radius: 999px;
      font-weight: 600;
    }
    .badge.fixed { background: rgba(245, 158, 11, 0.18); color: var(--fixed); }
    .badge.task { background: rgba(34, 197, 94, 0.18); color: var(--task); }
    .badge.break { background: rgba(168, 85, 247, 0.18); color: var(--break); }
    .empty { color: var(--muted); text-align: center; padding: 40px 10px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>Daily Schedule &amp; Prompt Planner</h1>
    <p class="subtitle">Enter your fixed commitments, describe what you need to do, and generate a structured day plan.</p>

    <div class="grid">
      <div class="card">
        <label for="schedule">1. Your Fixed Schedule (one per line)</label>
        <textarea id="schedule" placeholder="09:00-10:30 Math Class&#10;12:30-13:15 Lunch&#10;16:00-17:00 Soccer Practice">09:00-10:30 Math Class
12:30-13:15 Lunch
16:00-17:00 Soccer Practice</textarea>

        <label for="prompt">2. Your Prompt (tasks, durations, start/end times, breaks)</label>
        <textarea id="prompt" placeholder="Start at 8:00 AM and end by 9:00 PM. I need to study science for 2 hours, finish English homework for 45 mins, practice coding 1 hour, and take short breaks.">Start at 8:00 AM and end by 9:00 PM. I need to study science for 2 hours, finish English homework for 45 mins, practice coding 1 hour, and take short breaks.</textarea>

        <label for="apikey">3. Gemini API Key (optional — leave blank for offline planner)</label>
        <input id="apikey" type="password" placeholder="AIza... (optional)" />

        <div class="btn-row">
          <button class="primary" onclick="generatePlan()">Generate Planner</button>
          <button class="secondary" onclick="exportMarkdown()">Copy Markdown</button>
        </div>
      </div>

      <div class="card">
        <div id="summary" class="summary">Click "Generate Planner" to build your schedule.</div>
        <div id="timeline" class="timeline">
          <div class="empty">Your time-blocked planner will appear here.</div>
        </div>
      </div>
    </div>
  </div>

  <script>
    let latestPlan = null;

    async function generatePlan() {
      const summaryEl = document.getElementById("summary");
      const timelineEl = document.getElementById("timeline");
      summaryEl.textContent = "Building your planner...";

      const res = await fetch("/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schedule: document.getElementById("schedule").value,
          prompt: document.getElementById("prompt").value,
          apiKey: document.getElementById("apikey").value
        })
      });

      const data = await res.json();
      latestPlan = data;
      summaryEl.textContent = data.summary || "Planner ready.";

      if (!data.items || data.items.length === 0) {
        timelineEl.innerHTML = '<div class="empty">No items could be scheduled. Try adding tasks or durations in your prompt.</div>';
        return;
      }

      timelineEl.innerHTML = data.items.map(item => {
        const typeLower = (item.type || "").toLowerCase();
        const cls = typeLower.includes("fixed") ? "fixed" : typeLower.includes("break") ? "break" : "task";
        return `
          <div class="slot">
            <div class="time">${item.start} - ${item.end}</div>
            <div class="title">${item.title}</div>
            <span class="badge ${cls}">${item.type}</span>
          </div>
        `;
      }).join("");
    }

    function exportMarkdown() {
      if (!latestPlan || !latestPlan.items) return;
      const lines = [
        "# Daily Planner",
        "",
        latestPlan.summary,
        "",
        "| Time | Activity | Type |",
        "| --- | --- | --- |",
        ...latestPlan.items.map(i => `| ${i.start} - ${i.end} | ${i.title} | ${i.type} |`)
      ];
      navigator.clipboard.writeText(lines.join("\n"));
      alert("Planner copied to clipboard as Markdown!");
    }
  </script>
</body>
</html>
"""


class PlannerHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.end_headers()
        self.wfile.write(HTML_PAGE.encode("utf-8"))

    def do_POST(self):
        if self.path != "/plan":
            self.send_error(404)
            return

        length = int(self.headers.get("Content-Length", 0))
        body = json.loads(self.rfile.read(length).decode("utf-8"))
        schedule_text = body.get("schedule", "")
        prompt_text = body.get("prompt", "")
        api_key = body.get("apiKey", "").strip() or os.environ.get("GEMINI_API_KEY", "")

        if api_key:
            try:
                plan = build_ai_plan(schedule_text, prompt_text, api_key)
            except (urllib.error.URLError, ValueError, KeyError, json.JSONDecodeError) as exc:
                plan = build_offline_plan(schedule_text, prompt_text)
                plan["summary"] = f"AI fallback ({exc}). " + plan["summary"]
        else:
            plan = build_offline_plan(schedule_text, prompt_text)

        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.end_headers()
        self.wfile.write(json.dumps(plan).encode("utf-8"))

    def log_message(self, format, *args):
        return  # Keep terminal output clean


def main():
    port = 8000
    server = HTTPServer(("127.0.0.1", port), PlannerHandler)
    url = f"http://127.0.0.1:{port}"
    print(f"Planner app running at {url} (Press Ctrl+C to stop)")
    threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down planner.")
        server.server_close()


if __name__ == "__main__":
    main()
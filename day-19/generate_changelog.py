import subprocess
from collections import defaultdict

SECTIONS = [
    ("feat", "Features"),
    ("fix", "Fixes"),
    ("refactor", "Refactor"),
    ("test", "Tests"),
    ("docs", "Docs"),
    ("chore", "Chore"),
]

RELEASES = [
    ("0.3.0", "2026-12-19", "v0.2.0..HEAD"),
    ("0.2.0", "2026-12-19", "v0.1.0..v0.2.0"),
    ("0.1.0", "2026-12-10", "v0.1.0"),
]

def get_commits(rev_range):
    out = subprocess.check_output(
        ["git", "log", "--reverse", "--name-only", "--pretty=format:COMMIT|%h|%s", rev_range],
        text=True
    )
    commits = []
    current = None
    for line in out.splitlines():
        line = line.strip()
        if not line:
            continue
        if line.startswith("COMMIT|"):
            _, sha, msg = line.split("|", 2)
            current = {"sha": sha, "msg": msg, "files": []}
            commits.append(current)
        elif current is not None:
            current["files"].append(line)
    return commits

def format_scope(files):
    if not files:
        return ""
    f = files[0]
    if f.startswith("src/") and f.endswith(".ts"):
        return f[4:-3]  # ex: src/factory.ts -> factory
    return f.replace(".txt", "")

lines = ["# Systèmes de Noël", ""]

for version, date, rev_range in RELEASES:
    grouped = defaultdict(list)
    for c in get_commits(rev_range):
        msg = c["msg"]
        if ":" in msg:
            ctype, desc = msg.split(":", 1)
            ctype, desc = ctype.strip(), desc.strip()
        else:
            ctype, desc = "chore", msg
        scope = format_scope(c["files"])
        entry = f"{ctype}({scope}): {desc} ({c['sha']})" if scope else f"{ctype}: {desc} ({c['sha']})"
        grouped[ctype].append(entry)

    lines.append(f"## [{version}] - {date}")
    lines.append("")
    for key, title in SECTIONS:
        if grouped[key]:
            lines.append(f"### {title}")
            for entry in grouped[key]:
                lines.append(f"- {entry}")
            lines.append("")

with open("CHANGELOG.md", "w", encoding="utf-8") as f:
    f.write("\n".join(lines).rstrip() + "\n")

print("CHANGELOG.md généré avec succès !")
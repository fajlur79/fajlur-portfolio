"""Read-only public profile adapters; no account credentials are needed."""
import json
import logging
import os
import re
import threading
import time
from collections import OrderedDict
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from html import unescape
from pathlib import Path
from urllib.request import Request, urlopen

USERNAME = "fajlur79"
TTL = 600
FEED_TTLS = {"GitHub": 60, "Credly": TTL}

if os.environ.get("VERCEL"):
    CACHE_DIR = Path("/tmp/feeds-cache")
else:
    CACHE_DIR = Path(__file__).resolve().parent.parent / ".cache" / "feeds"
METADATA_CACHE_LIMIT = 16
_metadata_cache = OrderedDict()
_metadata_lock = threading.Lock()
_locks = {name: threading.Lock() for name in ("GitHub", "Credly")}
_cache = {}
log = logging.getLogger("portfolio.feeds")


def fetch(url, as_json=True):
    request = Request(url, headers={
        "User-Agent": "Fajlur-Portfolio/1.0 (public portfolio feed)",
        "Accept": "application/json" if as_json else "text/html",
        "Cache-Control": "no-cache",
    })
    with urlopen(request, timeout=12) as response:
        body = response.read(5_000_000).decode("utf-8")
    return json.loads(body) if as_json else body


def github_metadata(url):
    """Keep a bounded metadata cache; no work happens until a visitor requests data."""
    with _metadata_lock:
        now = time.time()
        for key in list(_metadata_cache):
            if now - _metadata_cache[key]["at"] >= TTL:
                del _metadata_cache[key]
        entry = _metadata_cache.get(url)
        if entry:
            _metadata_cache.move_to_end(url)
            return entry["data"]
    data = fetch(url)
    with _metadata_lock:
        _metadata_cache[url] = {"at": time.time(), "data": data}
        _metadata_cache.move_to_end(url)
        while len(_metadata_cache) > METADATA_CACHE_LIMIT:
            _metadata_cache.popitem(last=False)
    return data


def github():
    """Pinned selection is discovered from the public profile, not hardcoded."""
    with ThreadPoolExecutor(max_workers=3) as pool:
        profile_job = pool.submit(github_metadata, f"https://api.github.com/users/{USERNAME}")
        repos_job = pool.submit(github_metadata, f"https://api.github.com/users/{USERNAME}/repos?per_page=100&sort=updated")
        page_job = pool.submit(fetch, f"https://github.com/{USERNAME}", False)
        profile, repos, page = profile_job.result(), repos_job.result(), page_job.result()
    pins = []
    for block in re.findall(r"<li\b[^>]*pinned-item-list-item\b.*?</li>", page, re.S):
        match = re.search(r'href="/' + USERNAME + r'/([^"/?#]+)"', block)
        if match:
            name = unescape(match.group(1))
            if name not in pins:
                pins.append(name)
    if not pins:
        # Never present popular/recent repositories as if they were pinned.
        if "pinned-item-list" not in page and "Popular repositories" not in page:
            raise ValueError("GitHub profile markup was not recognized")
    by_name = {repo["name"]: repo for repo in repos}
    # An older pinned repository may not be in the first page of repository results.
    for name in pins:
        if name not in by_name:
            by_name[name] = github_metadata(f"https://api.github.com/repos/{USERNAME}/{name}")
    projects = []
    for name in pins:
        repo = by_name[name]
        projects.append({
            "name": name, "description": repo.get("description") or "",
            "url": repo["html_url"], "language": repo.get("language") or "Other",
            "stars": repo["stargazers_count"], "forks": repo["forks_count"],
            "topics": repo.get("topics") or [], "pinned": True,
            "homepage": repo.get("homepage") or "",
        })
    return {
        "profile": {
            "name": profile.get("name") or USERNAME,
            "avatarUrl": profile["avatar_url"], "publicRepos": profile["public_repos"],
            "followers": profile["followers"], "url": profile["html_url"],
        },
        "projects": projects,
    }


def credly():
    badges = []
    page_number = 1
    while True:
        page = fetch(f"https://www.credly.com/users/{USERNAME}/badges.json?page={page_number}&page_size=48")
        if not isinstance(page.get("data"), list):
            raise ValueError("Credly returned an unrecognized response")
        for badge in page["data"]:
            if not badge.get("public") or badge.get("state") != "accepted":
                continue
            template = badge["badge_template"]
            entities = badge.get("issuer", {}).get("entities", [])
            issuer = next((e["entity"]["name"] for e in entities if e.get("primary")), "Credly")
            category = "Google Cloud" if "google" in issuer.lower() else (
                "AWS" if "amazon" in issuer.lower() or "aws" in issuer.lower() else "Other")
            badges.append({
                "id": badge["id"], "name": template["name"], "issuer": issuer,
                "imageUrl": template["image_url"],
                "url": f'https://www.credly.com/badges/{badge["id"]}/public_url',
                "issuedAt": badge.get("issued_at_date") or "", "category": category,
            })
        metadata = page.get("metadata", {})
        if page_number >= metadata.get("total_pages", 1):
            break
        page_number += 1
        if page_number > 50:
            raise ValueError("Credly pagination exceeded the safety limit")
    return {"badges": badges}


def cached_feed(name, loader):
    with _locks[name]:
        now = time.time()
        ttl = FEED_TTLS[name]
        cache_file = CACHE_DIR / f"{name.lower()}.json"
        if name not in _cache:
            try:
                _cache[name] = json.loads(cache_file.read_text())
            except (OSError, ValueError):
                _cache[name] = {}
        entry = _cache[name]
        if now >= entry.get("retryAt", 0) and now - entry.get("fetchedAt", 0) >= ttl:
            try:
                data = loader()
                entry = {
                    "data": data, "fetchedAt": now,
                    "updatedAt": datetime.now(timezone.utc).isoformat(),
                }
                _cache[name] = entry
                try:
                    CACHE_DIR.mkdir(parents=True, exist_ok=True)
                    temporary = cache_file.with_suffix(".tmp")
                    temporary.write_text(json.dumps(entry))
                    temporary.replace(cache_file)
                except OSError:
                    log.warning("Could not persist %s feed cache", name)
            except Exception:
                log.exception("%s public feed refresh failed", name)
                entry["retryAt"] = now + 60
        available = "data" in entry
        stale = now - entry.get("fetchedAt", 0) >= ttl
        status = "cached" if available and stale else ("live" if available else "unavailable")
        message = {
            "live": (
                "Loaded on visit or refresh. Pins are cached for up to 1 minute; repository details for up to 10 minutes."
                if name == "GitHub" else "Loaded on visit or refresh. Badges are cached for up to 10 minutes."
            ),
            "cached": "Source temporarily unavailable. Showing the last successful sync.",
            "unavailable": "Source temporarily unavailable. Visit the public profile or try again shortly.",
        }[status]
        source = {"name": name, "status": status, "message": message}
        if entry.get("updatedAt"):
            source["updatedAt"] = entry["updatedAt"]
        return entry.get("data", {}), source


def portfolio():
    with ThreadPoolExecutor(max_workers=2) as pool:
        jobs = [pool.submit(cached_feed, "GitHub", github),
                pool.submit(cached_feed, "Credly", credly)]
        output = {"projects": [], "badges": [], "sources": []}
        for job in jobs:
            data, source = job.result()
            output.update(data)
            output["sources"].append(source)
        return output

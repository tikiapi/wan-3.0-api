"""A tiny TikiAPI client: price an order, place it, wait for the result, save the file.

Everything the examples need, in one file you can copy into your project. The only dependency is `requests`.
"""

import os
import sys
import time
import uuid
from pathlib import Path

import requests

API = os.environ.get("TIKIAPI_BASE", "https://api.tikiapi.com/v1")


class TikiError(RuntimeError):
    """An error answer of the API: `code` is the one to act on, `retryable` says whether trying again can help."""

    def __init__(self, error):
        super().__init__(f"{error['code']}: {error['message']}")
        self.code = error["code"]
        self.retryable = error.get("retryable", False)


def call(method, path, **kwargs):
    key = os.environ.get("TIKIAPI_KEY")
    if not key:
        sys.exit("Set TIKIAPI_KEY first. Create one at https://tikiapi.com/dashboard/keys (a tk_test_ key is free).")
    headers = {"Authorization": f"Bearer {key}", **kwargs.pop("headers", {})}
    response = requests.request(method, f"{API}{path}", headers=headers, timeout=90, **kwargs)
    if not response.ok:
        try:
            error = response.json()["error"]
        except (ValueError, KeyError):
            response.raise_for_status()
        raise TikiError(error)
    # Subtitles and plain transcripts come as text, everything else as JSON.
    return response.json() if "json" in response.headers.get("Content-Type", "") else response.text


def estimate(**order):
    """What the order would cost, in US dollars. Nothing is made and nothing is charged."""
    return call("POST", "/generations/estimate", json=order)["price"]


def _place(path, body):
    # The same Idempotency-Key never makes, or charges for, a second order: safe to repeat after a lost connection.
    headers = {"Idempotency-Key": str(uuid.uuid4())}
    for attempt in range(3):
        try:
            return call("POST", path, json=body, headers=headers)
        except requests.ConnectionError:
            if attempt == 2:
                raise
            time.sleep(2)


def wait(generation):
    """Ask every few seconds until the order is finished. With webhooks you don't need this: see webhook.py."""
    while generation["status"] in ("queued", "running"):
        time.sleep(3)
        generation = call("GET", f"/generations/{generation['id']}")
    if generation["status"] != "succeeded":
        raise TikiError(generation["error"] or {"code": generation["status"], "message": "The order was not finished."})
    return generation


def generate(**order):
    """Place the order and wait until it is ready. Returns the finished generation."""
    return wait(_place("/generations", order))


def batch(orders):
    """Place up to 100 orders in one call. Returns one item per order, in the order sent: a generation or an error."""
    return _place("/generations/batch", {"orders": orders})["data"]


def download(url, path):
    """Save a result next to where you run the script. Links are temporary: keep the file, not the link."""
    with requests.get(url, stream=True, timeout=300) as response:
        response.raise_for_status()
        with Path(path).open("wb") as file:
            for chunk in response.iter_content(1 << 16):
                file.write(chunk)
    return path


def save(generation, name):
    """Download everything the order made (a music order gives two songs). Returns the files' names."""
    kinds = {"jpeg": "jpg", "mpeg": "mp3"}
    names = []
    for number, output in enumerate(generation["outputs"], 1):
        kind = output["content_type"].split("/")[-1]
        names.append(download(output["url"], f"{name}{f'-{number}' if number > 1 else ''}.{kinds.get(kind, kind)}"))
    return ", ".join(names)


def make(name, **order):
    """What every example does: show the price, place the order, save the result."""
    try:
        print(f"{order['model']}: this order costs ${estimate(**order)}", flush=True)
        generation = generate(**order)
        print(f"Saved {save(generation, name)} (charged ${generation['charged']})")
    except TikiError as error:
        sys.exit(f"Not made. {error}")

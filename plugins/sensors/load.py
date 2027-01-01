# Temperature, humidity, CO2 and fine dust from devices at home. It is Python because the devices
# want the password as a hash, which JavaScript does not have here.
import base64
import hashlib
import re
from urllib.parse import quote, urlsplit

# The numbers that BTHome gives to what a small Bluetooth sensor measures.
BLUETOOTH = {2: "temperature", 69: "temperature", 87: "temperature", 88: "temperature",
             3: "humidity", 46: "humidity", 18: "co2", 13: "pm25"}
# By the unit that ESPHome writes behind a value.
UNITS = {"°C": "temperature", "°F": "temperature", "%": "humidity", "ppm": "co2", "µg/m³": "pm25", "μg/m³": "pm25"}
TASMOTA = {"Temperature": "temperature", "Humidity": "humidity", "CarbonDioxide": "co2", "PM2.5": "pm25"}


def load(ctx):
    settings = ctx["settings"]
    read = {"shelly": shelly, "esphome": esphome, "tasmota": tasmota}[settings["kind"]]
    rooms = []
    problem = None
    for number in ["1", "2", "3"]:
        address = settings["address-" + number].strip()
        if not address:
            continue
        name = settings["name-" + number].strip()
        parts = urlsplit(address)
        # Without any other name, the page calls the device by its address.
        host = parts.netloc.split(":")[0].replace(".local", "")
        device = {"base": parts.scheme + "://" + parts.netloc, "user": settings["user"].strip(),
                  "password": settings["password"], "asks": None, "count": 0}
        try:
            found = read(device, settings)
            if not found:
                raise ValueError("The device at address " + number + " measures nothing that is shown here")
            for room in found:
                called = name if len(found) == 1 else room.get("name")
                rooms.append({"name": called or name or room.get("name") or host, "temperature": room.get("temperature"),
                              "humidity": room.get("humidity"), "co2": room.get("co2"), "pm25": room.get("pm25")})
        except (OSError, ValueError) as error:
            problem = problem or str(error)
            rooms.append({"name": name or host, "silent": True})
    heard = [room for room in rooms if not room.get("silent")]
    if not heard:
        raise ValueError(problem)
    return {"rooms": rooms[:8]}


def shelly(device, settings):
    answer = ask(device, "/rpc/Shelly.GetStatus")
    if answer.status == 404:
        return first_shelly(json_of(ask(device, "/status")))
    state = json_of(answer)
    room = {}
    for key, part in state.items():
        kind = key.split(":")[0]
        if kind == "temperature" and part.get("tC") is not None:
            room.setdefault("temperature", part["tC"])
        if kind == "humidity" and part.get("rh") is not None:
            room.setdefault("humidity", part["rh"])
    rooms = [room] if room else []
    if any([key.startswith("bthomesensor:") for key in state]):
        rooms = rooms + bluetooth(device)
    return rooms


def first_shelly(state):
    room = {}
    # In a switch or a plug, `tmp` is how warm the device itself is.
    if "relays" not in state and "meters" not in state:
        put(room, "temperature", state.get("tmp", {}).get("tC"))
        put(room, "humidity", state.get("hum", {}).get("value"))
    for part in state.get("ext_temperature", {}).values():
        put(room, "temperature", part.get("tC"))
    for part in state.get("ext_humidity", {}).values():
        put(room, "humidity", part.get("hum"))
    return [room] if room else []


# Sensors that a Shelly hears by Bluetooth, such as the BLU H&T: each is a room of its own.
def bluetooth(device):
    parts = []
    for _ in range(3):
        path = "/rpc/Shelly.GetComponents?dynamic_only=true&include=" + quote('["status","config"]', safe="") + "&offset=" + str(len(parts))
        page = json_of(ask(device, path))
        parts = parts + page["components"]
        if not page["components"] or len(parts) >= page["total"]:
            break
    names = {}
    rooms = {}
    for part in parts:
        config = part.get("config") or {}
        if part["key"].startswith("bthomedevice:"):
            names[config["addr"]] = config.get("name")
    for part in parts:
        config = part.get("config") or {}
        kind = BLUETOOTH.get(config.get("obj_id"))
        value = (part.get("status") or {}).get("value")
        if part["key"].startswith("bthomesensor:") and kind and value is not None:
            name = names.get(config["addr"]) or "Bluetooth " + config["addr"][-5:].upper()
            put(rooms.setdefault(config["addr"], {"name": name}), kind, value)
    return list(rooms.values())


def esphome(device, settings):
    room = {}
    missing = 0
    names = [name.strip() for name in settings["sensors"].split(",") if name.strip()][:4]
    for name in names:
        answer = ask(device, "/sensor/" + quote(name))
        if answer.status == 404:
            missing += 1
            continue
        sensor = json_of(answer)
        unit = str(sensor.get("state", "")).split(" ")[-1]
        value = sensor.get("value")
        if unit in UNITS and isinstance(value, (int, float)):
            put(room, UNITS[unit], (value - 32) / 1.8 if unit == "°F" else value)
    if not names:
        raise ValueError("Enter the names of the sensors of ESPHome")
    if missing == len(names):
        raise ValueError("ESPHome knows no sensor of these names: " + ", ".join(names))
    return [room] if room else []


def tasmota(device, settings):
    path = "/cm?"
    if device["password"]:
        path += "user=" + quote(device["user"], safe="") + "&password=" + quote(device["password"], safe="") + "&"
    answer = json_of(ask(device, path + "cmnd=Status%2010"))
    if "StatusSNS" not in answer:
        raise ValueError("Tasmota refused the password" if "WARNING" in answer else "Tasmota has no sensors")
    state = answer["StatusSNS"]
    # `ESP32` is how warm the chip is.
    parts = [part for key, part in state.items() if isinstance(part, dict) and key != "ESP32"]
    # A sensor for CO2 often gives a rough temperature too: one with humidity knows it better.
    parts = [part for part in parts if "Humidity" in part] + [part for part in parts if "Humidity" not in part]
    room = {}
    for part in parts:
        for key, kind in TASMOTA.items():
            value = part.get(key)
            if value is not None and key == "Temperature" and state.get("TempUnit") == "F":
                value = (value - 32) / 1.8
            put(room, kind, value)
    return [room] if room else []


def put(room, kind, value):
    if value is not None and kind not in room:
        room[kind] = round(value, 1)


def json_of(answer):
    if answer.status == 401:
        raise ValueError("The device refused the name or the password")
    if not answer.ok:
        raise ValueError("The device answered " + str(answer.status))
    try:
        return answer.json()
    except ValueError:
        raise ValueError("This is another kind of device than the chosen one")


def ask(device, path):
    answer = fetch(device["base"] + path, headers=signed(device, path))
    if answer.status == 401 and device["password"] and not device["asks"]:
        device["asks"] = answer.headers.get("www-authenticate") or "Basic"
        answer = fetch(device["base"] + path, headers=signed(device, path))
    return answer


# What proves that we know the password, in the way that the device has asked for: RFC 7617 or 7616.
def signed(device, path):
    asks = device["asks"]
    if not asks:
        return {}
    user = device["user"]
    password = device["password"]
    if not asks.lower().startswith("digest"):
        return {"authorization": "Basic " + base64.b64encode((user + ":" + password).encode()).decode()}
    parts = {}
    for key, value in re.findall(r'(\w+)="?([^",]+)"?', asks):
        parts.setdefault(key.lower(), value)
    way = hashlib.sha256 if parts.get("algorithm", "").upper() == "SHA-256" else hashlib.md5

    def mix(*texts):
        return way(":".join(texts).encode()).hexdigest()

    device["count"] += 1
    count = ("0000000" + str(device["count"]))[-8:]
    mine = mix(parts["nonce"], count)[:16]
    proof = mix(mix(user, parts["realm"], password), parts["nonce"], count, mine, "auth", mix("GET", path))
    header = (f'Digest username="{user}", realm="{parts["realm"]}", nonce="{parts["nonce"]}", uri="{path}", '
              f'algorithm={parts.get("algorithm", "MD5")}, qop=auth, nc={count}, cnonce="{mine}", response="{proof}"')
    if "opaque" in parts:
        header += f', opaque="{parts["opaque"]}"'
    return {"authorization": header}

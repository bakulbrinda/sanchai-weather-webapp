import requests
from app.config import WEATHER_API_KEY


def fetch_weather_details(city: str) -> str:
    weather_url = (
        "https://api.openweathermap.org/data/2.5/weather"
        f"?q={city}&appid={WEATHER_API_KEY}&units=metric"
    )

    resp = requests.get(weather_url)
    if resp.status_code != 200:
        return "Weather data could not be retrieved."

    data = resp.json()
    lat = data.get("coord", {}).get("lat")
    lon = data.get("coord", {}).get("lon")

    details = {
        "City": city,
        "Temperature": f"{data['main']['temp']} °C",
        "Feels Like": f"{data['main']['feels_like']} °C",
        "Humidity": f"{data['main']['humidity']}%",
        "Condition": data["weather"][0]["description"],
        "Wind Speed": f"{data['wind']['speed']} m/s",
    }

    if lat is not None and lon is not None:
        onecall_url = (
            "https://api.openweathermap.org/data/2.5/onecall"
            f"?lat={lat}&lon={lon}&exclude=minutely,hourly,daily,alerts"
            f"&appid={WEATHER_API_KEY}&units=metric"
        )
        oc_resp = requests.get(onecall_url)
        if oc_resp.status_code == 200:
            details["UV Index"] = oc_resp.json().get("current", {}).get("uvi")

        air_url = (
            "http://api.openweathermap.org/data/2.5/air_pollution"
            f"?lat={lat}&lon={lon}&appid={WEATHER_API_KEY}"
        )
        air_resp = requests.get(air_url)
        if air_resp.status_code == 200:
            air = air_resp.json()
            if air.get("list"):
                details["Air Quality Index"] = air["list"][0]["main"]["aqi"]

    return "\n".join(f"{k}: {v}" for k, v in details.items())

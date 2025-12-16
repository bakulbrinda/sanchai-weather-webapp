from pydantic import BaseModel

class WeatherQuery(BaseModel):
    message: str

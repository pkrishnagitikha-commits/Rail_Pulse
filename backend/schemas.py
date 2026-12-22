from typing import List, Literal, Optional
from pydantic import BaseModel, Field

StationCode = Literal["NDLS", "AGC", "BPL", "NGP", "MMCT"]
TrainType = Literal["High-Speed", "Superfast", "Express", "Intercity", "Sleeper"]
WeatherType = Literal["Clear", "Rain", "Fog", "Storm"]
TrackCondition = Literal["Good", "Maintenance", "Restricted"]


class StationInfo(BaseModel):
    code: StationCode
    name: str
    city: str
    zone: str
    platforms: int


class TrainRecord(BaseModel):
    train_number: str
    train_name: str
    train_type: str
    origin: str
    destination: str
    scheduled_departure: str
    scheduled_arrival: str
    departure_hour: int
    halt_minutes: int
    distance_km: int
    day_of_week: int
    weather: str
    congestion_level: int
    track_condition: str
    passenger_load_pct: int
    delay_minutes: int


class PredictDelayRequest(BaseModel):
    train_number: Optional[str] = Field(
        default=None,
        description="Optional train number from trains.csv to auto-fill baseline values.",
    )
    train_type: Optional[TrainType] = None
    origin: Optional[StationCode] = None
    destination: Optional[StationCode] = None
    departure_hour: Optional[int] = Field(default=None, ge=0, le=23)
    halt_minutes: Optional[int] = Field(default=None, ge=0, le=120)
    distance_km: Optional[int] = Field(default=None, ge=10, le=4000)
    day_of_week: Optional[int] = Field(default=None, ge=0, le=6, description="0=Mon ... 6=Sun")
    weather: Optional[WeatherType] = None
    congestion_level: Optional[int] = Field(default=None, ge=1, le=5)
    track_condition: Optional[TrackCondition] = None
    passenger_load_pct: Optional[int] = Field(default=None, ge=0, le=100)


class PredictDelayResponse(BaseModel):
    train_number: Optional[str]
    train_name: Optional[str]
    predicted_delay_minutes: float
    status: Literal["On Time", "Slight Delay", "Delayed"]
    risk_level: Literal["Low", "Medium", "High"]
    contributing_factors: List[str]
    features_used: dict


class ScheduleOption(BaseModel):
    departure_hour: int
    suggested_departure: str
    suggested_arrival: str
    shift_hours: int
    adjusted_halt_minutes: int
    assumed_congestion_level: int
    predicted_delay_minutes: float
    estimated_delay_saved_minutes: float


class SuggestScheduleRequest(PredictDelayRequest):
    max_shift_hours: int = Field(
        default=3,
        ge=1,
        le=6,
        description="Search window (± hours) around current departure hour.",
    )


class SuggestScheduleResponse(BaseModel):
    train_number: Optional[str]
    train_name: Optional[str]
    current_departure: str
    current_arrival: str
    current_predicted_delay_minutes: float
    current_status: Literal["On Time", "Slight Delay", "Delayed"]
    recommended_action: str
    recommended_option: ScheduleOption
    alternate_options: List[ScheduleOption]
    operational_notes: List[str]


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    stations_count: int
    trains_count: int
    model_metrics: Optional[dict] = None


class RetrainResponse(BaseModel):
    status: str
    message: str
    metrics: dict

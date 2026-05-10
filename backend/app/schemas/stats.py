from pydantic import BaseModel, ConfigDict


class StatsOut(BaseModel):
    projects: int
    labs: int
    unread_messages: int

    model_config = ConfigDict(from_attributes=True)


# backend/models.py
from sqlalchemy import Column, Integer, Float, String, DateTime
from datetime import datetime
from database import Base

class Reading(Base):
    __tablename__ = "readings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False)

    ph = Column(Float, nullable=False)
    tds = Column(Float, nullable=False)
    turbidity = Column(Float, nullable=False)
    temperature = Column(Float, nullable=False)

    risk = Column(String, nullable=False)
    disease = Column(String, nullable=False)  # disease prediction stored here

    timestamp = Column(DateTime, default=datetime.utcnow)

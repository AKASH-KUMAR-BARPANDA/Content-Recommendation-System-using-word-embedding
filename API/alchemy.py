from sqlalchemy import Column,String,Integer,create_engine,Float
from sqlalchemy.orm import sessionmaker,declarative_base
from dotenv import load_dotenv
import os

load_dotenv()
database_url = os.getenv('DATABASE_URL')

engine = create_engine(database_url)
base = declarative_base()

Session = sessionmaker(bind=engine)
session = Session()


class Youtube_table(base):
    __tablename__ = "Youtube"
    id = Column(Integer,primary_key=True)
    Title = Column(String,nullable=False)
    Thumbnail_url = Column(String,nullable=False)
    Video_url = Column(String,nullable=False)
    Video_duration = Column(Float,nullable=False)


base.metadata.create_all(engine)


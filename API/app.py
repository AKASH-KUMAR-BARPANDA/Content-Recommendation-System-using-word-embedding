from fastapi import FastAPI
from pydantic import BaseModel
from API.alchemy import Youtube_table,session
from algor.main_engine import start

app = FastAPI()

class Youtube_response(BaseModel):
    Title:str
    Thumbnail_url:str
    Video_url:str
    Video_duration:float


@app.post('/add_video')
def post(video:Youtube_response):
    new_video = Youtube_table(
        Title = video.Title,
        Thumbnail_url = video.Thumbnail_url,
        Video_url = video.Video_url,
        Video_duration = video.Video_duration,
    )
    session.add(new_video)
    session.commit()
    session.refresh(new_video)

    return {"message": "Video added successfully", "id": new_video.id}


@app.get('/get_all',response_model=list[Youtube_response])
def get_all():
    videos = session.query(Youtube_table).all()
    return videos

@app.post('/algo_return')
def algo_return(query:str):
    titles = session.scalars(session.query(Youtube_table.Title)).all()
    result = start(titles=titles,query=query)
    return result
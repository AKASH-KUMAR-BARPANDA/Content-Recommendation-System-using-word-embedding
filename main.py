import uvicorn

def main():
    uvicorn.run(app="API.app:app",reload=True)



if __name__ == "__main__":
    main()

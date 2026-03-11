import streamlit as st
import requests

st.title("YouTube Video Recommender")


query = st.text_input("Search for a video topic:")

if st.button("Get Recommendations"):
    if query:
        try:
            response = requests.post(
                "http://127.0.0.1:8000/algo_return", 
                params={"query": query}
            )
            if response.status_code == 200:
                videos = response.json()
                st.write("### Recommended Videos:")
                for video in videos:
                    st.success(video)
            else:
                st.error(f"Error: {response.status_code}")
                
        except requests.exceptions.ConnectionError:
            st.error("Error: Could not connect to the backend. Is FastAPI running?")
    else:
        st.warning("Please enter a query first.")
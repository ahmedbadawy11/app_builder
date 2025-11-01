FROM python:3.11-slim

WORKDIR /app
#Copy project files
COPY . /app


RUN pip install --no-cache-dir -r requirements.txt


# Expose Streamlit default port
EXPOSE 8501

# Command to run the application
CMD ["streamlit", "run", "main.py", "--server.port=8501", "server.address= 0.0.0.0"]
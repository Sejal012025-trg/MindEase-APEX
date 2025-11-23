# MindEase AI Microservice

FastAPI-based emotion detection service using BERT GoEmotions model.

## Setup

1. Create virtual environment:
```bash
python -m venv venv
```

2. Activate virtual environment:
```bash
# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Run the service:
```bash
python main.py
```

Or using uvicorn directly:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## API Endpoints

- `GET /` - Health check
- `POST /emotion/` - Detect emotion from text
- `GET /health` - Service health status

## Example Request

```bash
curl -X POST "http://localhost:8000/emotion/" \
  -H "Content-Type: application/json" \
  -d '{"message": "I feel so happy today!"}'
```

## Response Format

```json
{
  "emotion": "joy",
  "confidence": 0.9823,
  "all_emotions": [
    {"emotion": "joy", "confidence": 0.9823},
    {"emotion": "excitement", "confidence": 0.0123},
    {"emotion": "love", "confidence": 0.0045}
  ]
}
```

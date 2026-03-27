import requests
import json

class OllamaNotesGenerator:
    def __init__(self, base_url="http://localhost:11434"):
        self.base_url = base_url
        self.model = "llama3" # Default or customizable in settings
        
    def generate_minutes(self, full_transcript: str) -> dict:
        """
        Send the full transcript to local Ollama API to extract structured Meeting Minutes.
        """
        prompt = f"""
You are a professional meeting assistant. Read the transcript and generate JSON meeting minutes matching this schema:
{{
  "meeting_title": "string",
  "discussion_points": [{{"topic": "string", "summary": "string"}}],
  "action_items": [{{"task": "string", "owner": "string", "due_date": "string"}}],
  "decisions": ["string"],
  "meeting_summary": "string"
}}
Transcript:
{full_transcript}

Return ONLY valid JSON.
"""
        payload = {
            "model": self.model,
            "prompt": prompt,
            "stream": False,
            "format": "json"
        }
        
        try:
            response = requests.post(f"{self.base_url}/api/generate", json=payload, timeout=120)
            if response.status_code == 200:
                data = response.json()
                return json.loads(data.get("response", "{}"))
        except Exception as e:
            print(f"Error querying Ollama: {e}")
            
        return {"error": "Failed to generate summary from Ollama", "meeting_title": "Unknown"}

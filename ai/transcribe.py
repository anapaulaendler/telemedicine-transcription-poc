import sys
import json
import whisper

if len(sys.argv) < 2:
    print(json.dumps({"error": "Arquivo não informado"}))
    sys.exit(1)

audio_path = sys.argv[1]
model = whisper.load_model("base")
result = model.transcribe(audio_path, language="pt")

output = {
    "text": result["text"],
    "segments": [
        {"start": s["start"], "end": s["end"], "text": s["text"]}
        for s in result["segments"]
    ]
}

print(json.dumps(output, ensure_ascii=False))
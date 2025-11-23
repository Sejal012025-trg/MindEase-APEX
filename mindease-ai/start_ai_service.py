"""
Simple script to start the AI service without terminal issues
"""
import uvicorn
import sys

if __name__ == "__main__":
    print("\n🚀 Starting MindEase AI Service on port 8000...\n", flush=True)
    sys.stdout.flush()
    sys.stderr.flush()
    
    # Run with reload disabled to prevent terminal idle issues
    uvicorn.run(
        "main:app", 
        host="0.0.0.0", 
        port=8000, 
        log_level="info",
        access_log=True,
        use_colors=True
    )

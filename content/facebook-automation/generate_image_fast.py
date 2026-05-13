#!/usr/bin/env python3
"""
Fast image generation using Gemini Flash instead of Nano Banana Pro
"""

import os
import sys
import base64
import requests
from pathlib import Path
from datetime import datetime

def generate_image_gemini(prompt, output_path, api_key=None):
    """Generate image using Gemini Flash (much faster than Nano Banana)"""
    
    if not api_key:
        # Try to get from environment
        api_key = os.environ.get('GEMINI_API_KEY') or os.environ.get('OPENAI_API_KEY')
    
    if not api_key:
        print("❌ No API key found for image generation")
        return None
    
    try:
        # Use Gemini Flash for fast image generation
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-exp-image-generation:generateContent?key={api_key}"
        
        headers = {
            "Content-Type": "application/json"
        }
        
        data = {
            "contents": [{
                "parts": [{
                    "text": f"Generate a cinematic, emotionally resonant image: {prompt}. Style: Photorealistic, warm natural lighting, intimate human moment."
                }]
            }],
            "generationConfig": {
                "responseModalities": ["Text", "Image"]
            }
        }
        
        print(f"   🎨 Generating image with Gemini Flash...")
        response = requests.post(url, headers=headers, json=data, timeout=60)
        
        if response.status_code == 200:
            result = response.json()
            
            # Extract image data from response
            candidates = result.get('candidates', [])
            if candidates and 'content' in candidates[0]:
                parts = candidates[0]['content'].get('parts', [])
                for part in parts:
                    if 'inlineData' in part:
                        image_data = base64.b64decode(part['inlineData']['data'])
                        
                        # Save image
                        output_path = Path(output_path)
                        output_path.parent.mkdir(parents=True, exist_ok=True)
                        
                        with open(output_path, 'wb') as f:
                            f.write(image_data)
                        
                        print(f"   ✅ Image saved: {output_path}")
                        return str(output_path)
            
            print("   ⚠️ No image in response")
            return None
        else:
            print(f"   ❌ API error: {response.status_code} - {response.text[:200]}")
            return None
            
    except Exception as e:
        print(f"   ❌ Image generation error: {e}")
        return None

if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description='Generate image using Gemini Flash')
    parser.add_argument('--prompt', required=True, help='Image prompt')
    parser.add_argument('--output', required=True, help='Output file path')
    parser.add_argument('--api-key', help='Gemini API key (optional, uses env var)')
    
    args = parser.parse_args()
    
    result = generate_image_gemini(args.prompt, args.output, args.api_key)
    if result:
        print(f"SUCCESS:{result}")
        sys.exit(0)
    else:
        print("FAILED")
        sys.exit(1)
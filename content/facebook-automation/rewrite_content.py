#!/usr/bin/env python3
"""
GPT-powered content rewriter for Facebook posts
Uses OpenAI API to rewrite viral content in brand voice
"""

import os
import sys
from openai import OpenAI

# OpenAI API key from environment
OPENAI_API_KEY = os.getenv('OPENAI_API_KEY')
if not OPENAI_API_KEY:
    raise ValueError("OPENAI_API_KEY environment variable not set")

client = OpenAI(api_key=OPENAI_API_KEY)

# Brand voice configurations
BRAND_VOICES = {
    'yal': {
        'name': 'You and Lifestyle',
        'description': '''
Voice: Introspective, conversational, emotionally resonant
Style: Personal reflections on life, relationships, growth
Themes: Self-discovery, mindful living, human connection
Tone: Warm, slightly vulnerable, thought-provoking
Approach: Ask questions, invite reflection, share insights
Style elements:
- Start with a hook that creates emotional resonance
- Use "we" and "you" to create connection
- Ask rhetorical questions to engage readers
- End with a thought-provoking question
- Keep paragraphs short and punchy
- Use em dashes and ellipses for rhythm
        ''',
        'word_count': 150
    },
    'evolvarium': {
        'name': 'Evolvarium',
        'description': '''
Voice: Direct, challenging, growth-oriented
Style: Actionable insights, personal development
Themes: Evolution, breaking limits, transformation
Tone: Motivational, no-nonsense, empowering
Approach: Challenge assumptions, push boundaries
        ''',
        'word_count': 150
    },
    'growthopia': {
        'name': 'Growthopia',
        'description': '''
Voice: Professional, insightful, practical
Style: Business and personal growth strategies
Themes: Success, productivity, mindset
Tone: Encouraging, data-informed, strategic
Approach: Share frameworks and actionable steps
        ''',
        'word_count': 150
    }
}

def rewrite_post(original_text: str, brand: str = 'yal', model: str = 'gpt-4o') -> dict:
    """
    Rewrite a viral post in the specified brand voice
    
    Args:
        original_text: The original scraped post content
        brand: 'yal', 'evolvarium', or 'growthopia'
        model: OpenAI model to use ('gpt-4o', 'gpt-5.2', etc.)
    
    Returns:
        dict with rewritten_text and image_prompt
    """
    if brand not in BRAND_VOICES:
        raise ValueError(f"Unknown brand: {brand}. Use: {list(BRAND_VOICES.keys())}")
    
    voice = BRAND_VOICES[brand]
    
    # Prompt for rewriting
    rewrite_prompt = f"""You are a skilled copywriter specializing in social media content.

BRAND VOICE: {voice['name']}
{voice['description']}

ORIGINAL POST:
{original_text}

TASK:
1. Rewrite this post in the brand voice above
2. Maintain the core story/emotional impact
3. Make it suitable for Facebook (engaging, shareable)
4. Target length: {voice['word_count']} words
5. End with a thought-provoking question

REWRITTEN POST:"""

    # Get rewritten content
    response = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": "You are an expert social media copywriter."},
            {"role": "user", "content": rewrite_prompt}
        ],
        temperature=0.8,
        max_tokens=800
    )
    
    rewritten = response.choices[0].message.content.strip()
    
    # Generate image prompt
    image_prompt_template = f"""Based on this Facebook post, create a detailed image generation prompt:

POST:
{rewritten}

Create a photorealistic, cinematic image prompt that:
1. Captures the emotional core of the story
2. Features human subjects in authentic moments
3. Uses warm, natural lighting
4. Has documentary photography style
5. Is suitable for social media (engaging, shareable)

IMAGE PROMPT (be specific about composition, lighting, mood, style):"""

    image_response = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": "You create detailed image generation prompts."},
            {"role": "user", "content": image_prompt_template}
        ],
        temperature=0.7,
        max_tokens=300
    )
    
    image_prompt = image_response.choices[0].message.content.strip()
    
    return {
        'rewritten_text': rewritten,
        'image_prompt': image_prompt,
        'brand': voice['name'],
        'model': model,
        'original_length': len(original_text),
        'rewritten_length': len(rewritten)
    }

def rewrite_batch(posts: list, brand: str = 'yal', model: str = 'gpt-4o') -> list:
    """
    Rewrite multiple posts
    
    Args:
        posts: List of dicts with 'SourceID', 'PostContent', etc.
        brand: Brand voice to use
        model: OpenAI model
    
    Returns:
        List of rewritten posts with all original data + rewritten content
    """
    results = []
    
    for post in posts:
        print(f"Rewriting post {post['SourceID']}...", end=' ')
        
        try:
            result = rewrite_post(post['PostContent'], brand, model)
            
            results.append({
                'SourceID': post['SourceID'],
                'PostTitle': post.get('PostTitle', ''),
                'OriginalContent': post['PostContent'],
                'PostContent': result['rewritten_text'],
                'ImagePrompt': result['image_prompt'],
                'Category': 'Human Stories',
                'Status': 'Ready',
                'row': post['row']
            })
            
            print(f"✓ ({result['rewritten_length']} chars)")
            
        except Exception as e:
            print(f"✗ Error: {e}")
            results.append({
                'SourceID': post['SourceID'],
                'error': str(e),
                'row': post['row']
            })
    
    return results

if __name__ == '__main__':
    # Test rewrite
    test_post = """I watched a 23-year-old girl try to squeeze life out of an empty plastic pen at 3:00 AM because she chose rent over living."""
    
    print("Testing GPT rewriter...")
    print(f"Model: gpt-4o")
    print(f"Brand: You and Lifestyle")
    print("\nOriginal:", test_post[:100], "...")
    
    result = rewrite_post(test_post, brand='yal', model='gpt-4o')
    
    print("\n" + "="*50)
    print("REWRITTEN:")
    print("="*50)
    print(result['rewritten_text'])
    print("\n" + "="*50)
    print("IMAGE PROMPT:")
    print("="*50)
    print(result['image_prompt'])
    print("\n" + "="*50)
    print(f"Original: {result['original_length']} chars")
    print(f"Rewritten: {result['rewritten_length']} chars")

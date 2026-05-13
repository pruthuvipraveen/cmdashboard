import openai
import os

# Get API key
api_key = None
with open('.env') as f:
    for line in f:
        if line.startswith('OPENAI_API_KEY='):
            api_key = line.split('=', 1)[1].strip().strip('"').strip("'")
            break

client = openai.OpenAI(api_key=api_key)

# Read rewritten content
with open("/tmp/rewritten_7.txt") as f:
    rewritten_7 = f.read()

with open("/tmp/rewritten_8.txt") as f:
    rewritten_8 = f.read()

# Generate image prompt for post 7
print("Generating image prompt for Row 7...")
response = client.chat.completions.create(
    model="gpt-4o",
    messages=[
        {"role": "system", "content": "You create detailed image generation prompts for social media images."},
        {"role": "user", "content": f"""Based on this Facebook post, create a detailed image generation prompt:

POST:
{rewritten_7}

Create a photorealistic, cinematic image prompt that:
1. Captures the emotional core of the story
2. Features human subjects in authentic moments
3. Uses warm, natural lighting
4. Has documentary photography style
5. Is suitable for social media (engaging, shareable)

IMAGE PROMPT (be specific about composition, lighting, mood, style):"""}
    ],
    temperature=0.7,
    max_tokens=500
)

image_prompt_7 = response.choices[0].message.content.strip()
print(f"Image prompt 7: {image_prompt_7[:200]}...")

# Generate image prompt for post 8
print("\nGenerating image prompt for Row 8...")
response = client.chat.completions.create(
    model="gpt-4o",
    messages=[
        {"role": "system", "content": "You create detailed image generation prompts for social media images."},
        {"role": "user", "content": f"""Based on this Facebook post, create a detailed image generation prompt:

POST:
{rewritten_8}

Create a photorealistic, cinematic image prompt that:
1. Captures the emotional core of the story
2. Features human subjects in authentic moments
3. Uses warm, natural lighting
4. Has documentary photography style
5. Is suitable for social media (engaging, shareable)

IMAGE PROMPT (be specific about composition, lighting, mood, style):"""}
    ],
    temperature=0.7,
    max_tokens=500
)

image_prompt_8 = response.choices[0].message.content.strip()
print(f"Image prompt 8: {image_prompt_8[:200]}...")

# Save prompts
with open("/tmp/image_prompt_7.txt", "w") as f:
    f.write(image_prompt_7)
with open("/tmp/image_prompt_8.txt", "w") as f:
    f.write(image_prompt_8)

print("\nSaved image prompts to files")

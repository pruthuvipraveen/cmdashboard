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

content_8 = """I stood in my open-concept kitchen, swirling a glass of vintage red and trying to look like a "Director of Strategic Growth," while the notification burning a hole in my pocket said my entire department was being dissolved in 48 hours.

The dinner party was supposed to be a celebration—my wife's birthday, meticulously planned with artisanal cheeses and guests who discussed vacation homes and market volatility with equal enthusiasm. I smiled at the right moments, laughed at jokes about golf handicaps, and quietly calculated how long our savings would last with a mortgage we could barely afford and a child starting private school in September.

By midnight, the last guest had left, and I was still holding the wine glass I'd emptied twice without tasting. My wife found me standing at the window, watching our neighbor's sprinkler system hydrate a lawn that cost more to maintain than my first car.

"You're not here," she said. Not angry. Just stating a fact.

I told her. Not the version I'd rehearsed in my head—the one where I explained market forces and corporate restructuring with the confident detachment of someone who saw it coming. I told her the truth: that I'd spent ten years climbing a ladder that was now being dismantled, that I'd mistaken access for security, that I didn't know who I was without a title that would be worthless by Monday.

She didn't offer solutions. She didn't mention the mortgage or the tuition or the health insurance that would expire with my badge. She just stood there in the dark kitchen and said, "We'll figure it out. We always do."

The next morning, I started calling people I'd helped climb past on my way up. Not for jobs. For advice. For honesty. For the reminder that I was more than a job description written by someone who'd never met me.

The title doesn't matter. The people do. What's the first thing you'd do if your identity wasn't tied to what you do for a living?"""

print("Rewriting Row 8...")
response = client.chat.completions.create(
    model="gpt-4o",
    messages=[
        {"role": "system", "content": "You are an expert storyteller who rewrites viral content into emotionally engaging Facebook posts."},
        {"role": "user", "content": f"""Rewrite this viral Facebook post into an emotionally engaging story format:

SOURCE CONTENT:
{content_8}

REQUIREMENTS:
1. Start with a strong hook ("Some moments stop you in your tracks...")
2. Tell a personal, emotional narrative  
3. Include specific sensory details
4. Build to an emotional revelation
5. End with a thought-provoking question
6. Tone: Empathetic, reflective, human

OUTPUT FORMAT:
Return ONLY the rewritten post text, nothing else."""}
    ],
    temperature=0.7,
    max_tokens=2000
)

rewritten_8 = response.choices[0].message.content.strip()
print(f"Rewritten: {len(rewritten_8)} chars")

# Save to file
with open("/tmp/rewritten_8.txt", "w") as f:
    f.write(rewritten_8)
print("Saved to /tmp/rewritten_8.txt")

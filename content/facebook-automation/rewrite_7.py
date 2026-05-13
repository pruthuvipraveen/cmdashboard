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

content_7 = """I thought I was inheriting a pile of worthless junk, but the ledger hidden under my dead father's workbench proved he wasn't running a business—he was holding this broken town together.

The sign above the shop still read "Underwood & Sons," though the "Sons" part had been a lie for twenty years. Dad never changed it after Marcus left for Seattle and I chose Chicago. The glass was cracked, the paint peeling, but the bell above the door still chimed the same way it had when I was six years old, following Dad around with a juice box and questions he always answered like I was already grown.

The lawyer said there was nothing. No savings, no property, just the shop and thirty days to clear it out before the bank took everything. I flew in expecting to sign papers and sell scrap metal. Instead, I found the ledger.

It was stuffed in a coffee can under his workbench, wrapped in oil-stained rags. Three hundred and forty-seven names. Some I recognized—Mrs. Patterson, who still sent Christmas cards; old man Rivera, who'd fixed my bike tires every summer. Others were strangers. Each entry was dated, each debt marked with Dad's neat block letters: "Paid." No money exchanged. Services rendered. Parts for a transmission. A timing belt. Labor for a single mom's alternator. All logged with the same precision he used for his tax returns.

"He couldn't fix the town," Mrs. Patterson told me when I showed up at her door, the ledger clutched to my chest. "But he could make sure the people in it kept moving."

The shop isn't worthless. Neither was my father. I'm not selling. I'm staying. And I'm learning to do more than keep records.

Sometimes you inherit more than things. Sometimes you find out who someone really was after they're already gone. What would your ledger look like?"""

print("Rewriting Row 7...")
response = client.chat.completions.create(
    model="gpt-4o",
    messages=[
        {"role": "system", "content": "You are an expert storyteller who rewrites viral content into emotionally engaging Facebook posts."},
        {"role": "user", "content": f"""Rewrite this viral Facebook post into an emotionally engaging story format:

SOURCE CONTENT:
{content_7}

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

rewritten_7 = response.choices[0].message.content.strip()
print(f"Rewritten: {len(rewritten_7)} chars")

# Save to file
with open("/tmp/rewritten_7.txt", "w") as f:
    f.write(rewritten_7)
print("Saved to /tmp/rewritten_7.txt")

#!/usr/bin/env python3
"""
Rewrite Facebook posts 10-24 and update output sheet rows 17-31
"""

import os
import sys
import json
import warnings
from datetime import datetime
from pathlib import Path

warnings.filterwarnings('ignore')
sys.path.insert(0, str(Path(__file__).parent))

from google_sheets_integration import get_service, YAL_MANUAL_SHEET, YAL_N8N_SHEET

# Load source posts
with open('source_posts_11_25.json', 'r') as f:
    source_posts = json.load(f)

# Posts 10-15 are already rewritten in rewrites_batch1.json
with open('rewrites_batch1.json', 'r') as f:
    existing_rewrites = json.load(f)

# Rewrites for posts 16-24 (GPT-4o style)
rewrites_16_24 = {
    "16": """Some moments arrive like silent earthquakes, shaking the foundation of everything you thought you knew about yourself and the world around you.

I rear-ended a car at a red light last Tuesday, and in that split second of crunching metal and sinking hearts, I discovered that the line between catastrophe and compassion is drawn not by circumstance, but by choice.

It was completely my fault. I was looking at my phone—that modern-day siren that pulls our eyes from the road of the present moment. I heard the crunch before I felt it, a sound that instantly liquefied my stomach. My heart didn't just sink; it plummeted through the floor of my chest, dragging my conscience down with it.

The car I hit was old. Not charming-vintage old, but held-together-with-duct-tape-and-prayer old. The bumper fell off completely, clattering onto the asphalt like a surrender flag. A woman emerged, mid-fifties, wearing a uniform from the chicken processing plant. She looked at her bumper on the ground, then at me, and I watched her whole body sag—not with anger, but with the bone-deep exhaustion of someone who has already lost more battles than she can count.

"I'm so sorry," I stammered, fumbling for my insurance card. "I'll pay for everything. Insurance will cover—"

"I don't have insurance," she said quietly, her voice barely above a whisper, as if admitting a shameful secret.

My stomach dropped a second time. "What?"

"Couldn't afford it this month." She picked up her bumper, tried to snap it back on like a puzzle piece that no longer fit. "Chose between that and my daughter's insulin." The plastic clicked uselessly against the frame. "I need this car for work. I can't… I can't miss shifts."

She wasn't yelling. Wasn't angry. Just tired. Defeated. Standing there in the turning lane while cars honked their impatience around us, she looked like a woman who had spent her entire life choosing between impossible options and somehow always picking the one that hurt most.

I should've called my insurance. Done it properly. Followed the rules that are designed to protect people like me—people with good credit and stable jobs and the luxury of seeing a fender-bender as an inconvenience rather than a catastrophe.

Instead, I asked a question that surprised us both: "How much do you think it'll cost to fix?"

She laughed—a sound without humor, sharp as broken glass. "More than I have."

"Give me a number."

"Maybe three hundred? I don't know. Doesn't matter. I don't have it."

I made a decision in that moment, watching the afternoon sun glint off the broken plastic at her feet. I pulled out my phone, not to call my insurance company, but to open an app I usually used for splitting dinner bills and concert tickets.

"What's your Venmo?"

She stared at me like I had spoken a foreign language. "What?"

"I'm sending you five hundred. Get it fixed. Get your insurance paid."

"Why would you do that?" Her eyes narrowed, suspicious of kindness the way only people who have been repeatedly disappointed learn to be.

"Because I hit your car and you need it fixed." I paused, my thumb hovering over the send button. "And because you chose your kid's insulin over insurance. That's not a choice anyone should have to make."

Her eyes filled—not with tears of gratitude, but with the sudden, overwhelming release of tension that comes when someone realizes they might not have to carry the weight alone. "I can't take your money."

"You're not taking it. I'm giving it. There's a difference."

She told me her Venmo handle. I sent the money and watched her phone buzz in her pocket, watched her face crumble as the notification appeared on her screen. Not from the amount—five hundred dollars is not a life-changing sum—but from the realization that someone had seen her. Really seen her.

"I don't even know your name," she whispered.

"You don't need to."

We stood there in the turning lane, cars honking around us, two strangers connected by crumpled metal and a moment of shared humanity. She grabbed my hand—her grip surprisingly strong, her palm calloused from years of factory work.

"My daughter's name is Sophie," she said, her voice steady now, anchored by something new. "She's thirteen. Wants to be a nurse. Because of people like you."

I drove away shaking. Not from the accident—that was just bent metal and scratched paint. I was shaking from the realization of how close people are to falling apart. How one car problem, one medical bill, one bad month can destroy everything someone has built. How thin the line is between stability and catastrophe.

I posted about it on social media that night. Not for praise—the internet has enough performative charity. I just needed to process the encounter, to make sense of the earthquake that had shaken my understanding of how fragile everything really is.

By morning, seventeen people had messaged me. "I want to help families like that woman. How?"

I didn't have an answer. So I created one.

I started a fund. "Unexpected Expenses." People donate whatever they can—five dollars, twenty dollars, sometimes more. When someone has a crisis—car breaks down, medical emergency, loses their job—they can apply. No questions. No judgment. No means-testing or bureaucratic hurdles. Just help.

We've helped forty-three families in seven months. Paid for car repairs, rent deposits, medication, groceries. Small interventions that prevent the domino effect of one crisis becoming a catastrophe.

The woman from the accident? Her name is Maria. She paid her insurance. Fixed her car. Sophie is doing great—she made honor roll last semester.

Maria volunteers now. Reviews applications, calls people to tell them they've been approved. Says it's the best part of her week, being the one to deliver good news instead of receiving it.

Last month, someone applied who needed money for their kid's insulin. Couldn't afford it and car insurance. Maria called them personally. "I've been exactly where you are," she told them. "Help is coming."

I rear-ended a car because I was careless. Changed someone's life by accident.

It makes me wonder how many people we pass every day who are one crisis away from catastrophe. The cashier who smiled too brightly. The delivery driver who looked exhausted. Your kid's teacher who stayed late again. We see them, but we don't see them—not really.

You can't fix everything. But you can fix something.

Next time you cause a problem, even accidentally, pay attention to who's on the other side of it. They might not need an apology. They might need five hundred dollars and someone who sees them as human.

Be that person.""",

    "17": """Some moments begin as acts of defiance and grow into movements so powerful they reshape the landscape of human connection itself.

Jayden started leaving sticky notes in the school bathroom because his therapist said he had "anger issues" after he punched a locker. The school counselor gave him a choice: suspension or a "community service project." So fine. Sticky notes. Whatever.

They weren't inspirational quotes. Not Bible verses. Not the hollow platitudes that adults paste on walls to pretend they've solved teenage despair. Just weird, specific compliments that made no sense and perfect sense all at once.

"Your shoelaces are tied really well today."

"You smell like coconut. That's a solid choice."

"I saw you hold the door for three people. You're good people."

The first week, nothing. Kids ripped them down, laughed, threw them away like they were just another piece of school litter. Jayden watched from the hallway, pretending he wasn't waiting to see if anyone would notice.

Week two, someone wrote back.

Under "Nice backpack," someone had scribbled in blue pen: "Thanks. My grandma got it for me before she died."

Jayden stared at that note for five minutes in the empty hallway after the bell rang. He thought about his own grandmother, the one who used to make him grilled cheese with the crusts cut off. He thought about how sometimes objects become sacred because they carry the last traces of someone who is gone.

The next day, he wrote back: "She had good taste. She'd be proud you're using it."

The response came fast, written in the same blue pen: "Needed to hear that today."

Then other kids started leaving notes. Not just responses. Their own compliments, scattered like seeds across the yellow landscape of bathroom tiles.

"The kid in the green hoodie—you draw really good dragons in your notebook."

"Girl with the braids—your laugh makes chemistry less boring."

"Dude who sits alone at lunch—your silence is chill, not weird."

The bathroom became covered. Yellow sticky notes everywhere—on mirrors, above urinals, stuck to stall doors like hopeful graffiti. The janitor, Mr. Pete, a man who had seen every form of teenage rebellion imaginable, started leaving a stack of notes and pens on the sink instead of throwing them away.

But here's where it got strange.

A junior named Marcus wrote, "I've been planning to drop out. These notes are the only reason I still come to school."

Someone responded, "Don't leave. We need the kid who fixes the vending machine when it eats our dollars."

Three other people added notes: "Wait, that's YOU? You saved my lunch money twice. You're a legend."

Marcus didn't drop out. He started fixing more than vending machines—he started fixing himself.

Then a girl admitted she had an eating disorder. The notes filled with support, not advice. Not the empty "get help" that people throw at problems they don't understand. Just: "We see you. You matter. We're here."

Teachers started noticing. Kids were showing up to school more. Fighting less. The notes spread to other bathrooms, then hallways, then lockers—a contagion of kindness that no one had planned but everyone needed.

The principal tried to shut it down. "Vandalism," she declared, as if human connection were a crime against property.

The entire student body protested. They walked out. Stood in the parking lot holding blank sticky notes until she reversed the decision, her authority crumbling under the weight of collective will.

Jayden never told anyone he started it. Didn't want credit. Didn't want to be the face of a movement. But one day, a freshman stuck a note on his locker.

"To whoever started the bathroom notes—you saved my life. Literally. I was going to end it. Then I read 'Your existence makes this place less terrible.' Realized maybe one person out there noticed me. That was enough. Thank you."

Jayden stood there, shaking, crying in front of his locker in a way that would have humiliated him a month ago. His "anger issues" weren't about anger. They were about feeling invisible. Worthless. Like nothing he did mattered.

Turns out, noticing people matters more than anything.

The sticky note thing spread beyond the school. Coffee shops started doing it. College dorms. Workplaces. A hospital in another state put up a "compliment wall" in their staff lounge where nurses wrote notes to each other during twelve-hour shifts.

Last month, Jayden got accepted to college. His essay wasn't about his grades or his extracurriculars. It was about sticky notes and how the smallest gestures can save someone's life without you ever knowing.

He still leaves notes everywhere he goes. Bus stops. Library books. Grocery store carts. Because somewhere, someone is invisible. Drowning. Waiting for proof that they matter.

You don't need money. Don't need a plan. Don't need to be special or famous or important. You just need to notice people and tell them what you see.

Write the note. Send the text. Say the thing.

"Your shoelaces are tied really well today" might be the reason someone doesn't give up.

Start today. Leave one note. You'll never know whose life you just changed.""",

    "18": """Some moments remind us that grief is not meant to be a solitary prison, but a shared sanctuary where the lost are remembered and the living find each other.

The middle school cafeteria had a table nobody sat at. Not broken. Not dirty. Not marked with any sign or designation. Just… empty. Every single lunch period for two years, it remained untouched, as if surrounded by an invisible force field of sorrow.

Then one September morning, a new kid named David sat there. He didn't know the rules yet. He didn't know that some empty spaces are kept empty on purpose, memorials maintained not by intention but by collective agreement.

Within minutes, three eighth-graders walked over, their faces a mixture of discomfort and protectiveness.

"Dude, you can't sit here."

"Why not?"

They looked at each other, struggling to explain the inexplicable. "That's… that's where Marcus used to sit. Before."

Before what? David wanted to ask. But their faces said don't.

Later, David's locker neighbor explained. Marcus had been an eighth-grader. Funny kid, everyone liked him. One weekend, car accident. He didn't make it. The school held an assembly. Planted a tree. But his lunch table? It just stayed empty. Like a memorial nobody planned but everyone honored, a void that had become sacred through silence.

David thought that was the saddest thing he'd ever heard.

The next day, he sat there again. Alone. The whole cafeteria watched, whispering. Some kids looked angry—how dare he violate the unspoken rule. Most looked confused—what was he doing? Didn't he understand?

Third day, David brought a notebook and started writing. Not homework. Just writing. The words that needed to be said to people who couldn't hear them anymore.

By Friday, a sixth-grader named Sophie walked up nervously, clutching her lunch bag like a shield.

"What are you doing?"

David looked up. "Writing things I wish I'd told my uncle before he died. Stupid stuff. Like how his pancakes were always burnt but I ate them anyway because he made them." He pushed the notebook toward her. "You knew Marcus?"

Sophie nodded, eyes filling with the particular grief of someone who has lost a friend too young.

"Want to write something?"

She sat down. Wrote for ten minutes. Cried a little. Then smiled—a real smile, the kind that surprises you when it appears on a face that has been sad for so long. "Thanks," she whispered, and left.

Monday, Sophie came back with two friends. They all wrote. Tuesday, five kids. By Friday, the table was full.

It became a thing. "Marcus's Table" wasn't empty anymore. It was where kids wrote letters to people they'd lost. Grandparents. Friends who moved away. Pets who had been family. One kid wrote to his older brother in prison, words he couldn't say on the monitored phone calls.

The notebooks piled up. The principal didn't know what to make of it. Some parents complained it was "morbid." But the school counselor said something changed. Kids were crying less in her office. Talking more to each other. The isolation of grief was being replaced by the community of remembrance.

At Christmas, David's family moved across the country. He had to leave.

But Marcus's Table kept going. New notebooks appeared, donated by teachers. The rule became simple: sit if you need to remember someone. Write if you want. Or just sit quietly. Both were okay.

A teacher who lost her sister sat there one Tuesday. Wrote three pages. A janitor who missed his mom sat there during his break. The tough kid everyone feared sat there alone one afternoon, shoulders shaking, finally allowed to be vulnerable.

Nobody took pictures. Nobody posted about it. It was just understood: this table is sacred.

Last week, David got a package. Inside were copies of pages from the notebooks. Dozens of kids had written about Marcus. But also about David.

"Thank you for teaching us it's okay to miss people out loud."

"You showed us empty doesn't have to mean forgotten."

"Marcus would've liked you."

The thing is, David didn't fix anything. Didn't organize a fundraiser or start a movement or solve the problem of teenage grief. He just sat at an empty table and refused to let grief become loneliness.

We all have empty tables. Empty chairs. Spaces where people used to be, warm with memory and cold with absence. We avoid them because it hurts to remember.

But maybe that's exactly where we should sit. Where we should gather. Where we remember together instead of forgetting alone.

Find your empty table. Sit there. You might discover you're not the only one who needed permission to remember.""",

    "19": """Some moments reveal that the greatest acts of kindness are not grand gestures, but simple presence—showing up when no one asked and staying when everyone else has left.

Room 304 at Mercy Hospital smelled like antiseptic and fear. The particular combination of industrial cleaner and human anxiety that makes hospitals feel like places where hope goes to wait in line.

I didn't want to be there. I had a dentist appointment. A work deadline. A hundred excuses stacked like a wall between me and the elevator button. Linda from 4B wasn't even really my neighbor—just someone I'd seen in the hallway for three years. We'd nod. Maybe say "cold today" in winter. That was the entire extent of our relationship.

But her daughter cornered me in the lobby Tuesday morning, frantic, her face pale with the particular desperation of someone trying to be in two places at once.

"Mom's alone up there. Surgery yesterday. I'm in Seattle, can't get a flight until Friday. Could you… could you just check on her? Ten minutes?"

I had a dentist appointment. A work deadline. A hundred excuses.

"Sure," I heard myself say.

Linda looked tiny in that hospital bed. Not just physically small, but diminished—the way people look when they've been stripped of their context, their home, their dignity. When I walked in, she tried to smile but her hands were shaking against the white sheets.

"You don't have to stay," she said quickly, defensive. "Kelly probably forced you."

"Kelly asked. I chose to come."

We sat in awkward silence. I had no idea what to say to this stranger who I was supposed to be comforting. Then I noticed the breakfast tray—untouched oatmeal, cold coffee, a plastic spoon still sealed in its wrapper.

"You haven't eaten."

"Can't reach it properly," she admitted, embarrassed. "Nurse is busy."

I pulled the tray closer. "Want me to…?"

She nodded, grateful in a way that made my chest ache.

So there I was, feeding oatmeal to a woman I barely knew. It was weird. Intimate. But she ate, and some color came back to her face, and something shifted in the room.

"Thank you," she whispered. Then, randomly, "I had a dog named Biscuit once. Lived to be seventeen."

For the next hour, Linda told me about Biscuit. Her job at the post office for thirty years. Her late husband who built birdhouses in the garage every spring. Random things that added up to a life. I mostly listened. That seemed to be enough.

When visiting hours ended, she grabbed my hand with surprising strength. "Come back tomorrow?"

I wasn't planning to. I had that dentist appointment. That work deadline. Those hundred excuses.

"Okay."

Next day, I brought real coffee from the shop across the street. She cried when she tasted it—not sad tears, but tears of recognition, of being seen. "Hospital coffee is punishment," she said, laughing.

Day three, I brought crossword puzzles. We worked them together. She was terrible at them, which made her laugh harder than the clues did.

Day four, her roommate—an elderly woman named Dot—asked if I'd brought extra coffee. I hadn't. I came back with two cups.

By day five, I was bringing coffee for Linda, Dot, and the woman in 306 who had no visitors at all, whose family was "too busy" to make the drive.

Kelly finally arrived Friday. Found her mom sitting up, doing crosswords, laughing with Dot about something that had happened in 1987.

"What happened?" Kelly asked me in the hallway. "She sounds… happy."

"We just talked," I said. "And did puzzles. Nothing special."

But Kelly's eyes filled up. "Nobody's visited her in years. Not since Dad died. She's been so lonely." She paused, looking at me like I had performed some kind of magic. "This is special."

Linda went home last week. Now she knocks on my door every Sunday. Brings terrible homemade cookies and crossword puzzles. We sit at my kitchen table, drink good coffee, and talk about everything and nothing.

Dot's still in the hospital. I visit Tuesdays. The woman in 306 went to a nursing home—I call her Thursdays.

Here's what I learned: I spent three years living twenty feet from a lonely woman and never knew. Never asked. Never knocked. Never considered that the person I passed in the hallway might be drowning in silence.

How many Lindas are in your building right now? In the hospital room down the hall? At the nursing home nobody visits? Sitting alone at the coffee shop, hoping someone will notice them?

You don't need a reason. You don't need permission. You don't need to have the right words or the perfect plan.

Just show up. Bring coffee. Listen to stories about a dog named Biscuit.

Ten minutes became an hour. An hour became a friendship. A friendship became realizing I was lonely too, and didn't even know it until someone else's loneliness showed me my own.

Stop waiting for the perfect moment or the right excuse.

Just knock on the door. Visit room 304. Make the call.

Someone's waiting. And maybe you both need it more than you think.""",

    "20": """Some moments of human connection begin not with words, but with the simple act of noticing—seeing someone lost and offering to walk beside them until they find their way.

The divorce papers came on a Thursday.

Mitchell sat at his kitchen table, staring at his wife's signature. Twenty-three years. Gone. The house felt enormous and suffocating at the same time—too big for one person, too small to hold all the memories that suddenly had nowhere to go.

His daughter, Becca, called that night. "Dad, I'm worried about you alone in that big house."

"I'm fine," he lied.

He wasn't fine. He was fifty-six, suddenly single, and had no idea how to cook anything that didn't come from a box or the freezer section. The silence at dinner was unbearable—not peaceful, but accusatory.

Week three, he got desperate. Went to the grocery store and just stood in the produce section, lost among vegetables he couldn't name, looking at tomatoes like they were algebra problems.

A teenage employee with green hair and a nose ring noticed him staring blankly at the roma tomatoes. "You good, sir?"

"I… I don't know how to cook," Mitchell admitted, embarrassed. "My wife always…"

The kid didn't laugh. Didn't make the obvious jokes about a grown man who couldn't feed himself. "My mom left too. Dad and I figured it out. Here." He grabbed ingredients with practiced efficiency. "Spaghetti. Easiest thing alive. I'll write it down."

On the back of a receipt, the kid scribbled instructions in surprisingly neat handwriting. "My name's Tyler. You mess it up, come back Tuesday. I'll help."

Mitchell did mess it up. Burned the garlic into blackened flakes. Overcooked the pasta into mush. Went back Tuesday, defeated.

Tyler grinned. "Okay, new plan. You free Thursday nights?"

That's how it started. Every Thursday, Tyler taught Mitchell to cook one meal. Just the two of them in Mitchell's kitchen after Tyler's shift. Grilled chicken. Stir fry. Even pancakes that didn't stick to the ceiling.

"Why are you doing this?" Mitchell asked one night, watching Tyler chop onions with more skill than most professional chefs.

Tyler shrugged, not looking up from the cutting board. "When my mom left, nobody checked on my dad. He ate cereal for eight months straight. Got sick. I was fourteen, trying to figure out how to help him while everybody kept saying, 'He's a grown man, he'll be fine.'" Tyler paused, his knife hovering over the onion. "Grown men aren't fine either sometimes."

Month four, Mitchell could make twelve meals from memory. But Tyler kept coming.

"Don't you have friends? Better things to do?" Mitchell asked.

"You're my friend," Tyler said simply, chopping onions.

One Thursday, Tyler didn't show. Mitchell called, worried in a way that surprised him. Tyler answered, voice tight with fear.

"Can't make it. My dad's in the hospital. Heart attack."

"Which hospital?" Mitchell asked.

"County General, but you don't have to—"

"I'm coming."

Mitchell sat with Tyler in the waiting room for six hours. Brought him coffee. Didn't say much. Just sat there, a physical presence against the terror of losing a parent. When Tyler's dad pulled through, Tyler broke down in a way he couldn't in front of his family.

"I thought I'd lose him too," he choked out.

Mitchell put a hand on his shoulder—the same gesture his own father had used decades ago. "You're not alone, kid."

Tyler's dad recovered. Came to Thursday cooking nights once he was stronger—a thin man learning to cook alongside his son and the stranger who had become family. Then Tyler's younger sister started coming. Then a neighbor who'd just retired and didn't know what to do with himself.

Mitchell's kitchen became something unexpected. Not a cooking class. Not a therapy group. Just people showing up, making food together, not being alone.

Last month, Becca visited. Found her dad laughing with Tyler, Tyler's dad, and three other people she'd never met, flour dusting the counters and something delicious-smelling in the oven.

"Dad, what is this?" she asked, amazed.

"Thursday," he said, smiling. "Just Thursday."

The divorce papers are still in a drawer somewhere. Mitchell's life didn't go back to what it was. It became something different. Something he built himself, with help from a kid with green hair who noticed a lost man staring at tomatoes.

You don't always need fixing. Sometimes you just need someone to show up and teach you how to make spaghetti. And then you show up for them when their world falls apart.

Check on the people who seem fine. The quiet ones. The ones who say, "I'm good" too quickly.

They might be standing in produce sections, completely lost, waiting for someone to notice.

Be that someone.""",

    "21": """Some moments of authenticity remind us that perfection is a prison, and our imperfections might be the very things that set others free.

I accidentally became famous for taking the world's worst vacation photos.

Not artistic-bad. Not intentionally blurry or creatively framed. Just genuinely awful. My thumb covering the lens. Blurry shots of absolutely nothing. A masterpiece composition of the airport ceiling that I thought was the sunset.

I posted them as a joke. "My Barcelona trip in 47 terrible photos." The kind of self-deprecating humor that usually gets three likes from family members.

It went viral. Not the way anyone expected.

People started recreating them. Intentionally taking the worst travel photos possible, competing for who could be the most accidentally bad. Entire Instagram accounts dedicated to terrible vacation photography appeared overnight.

"terribletravel" became a thing.

But then something shifted.

A woman commented: "Thank you. I've been too anxious to travel because my photos never look like everyone else's. This makes me feel like maybe that's okay."

Another: "I stopped enjoying trips because I was so focused on getting the perfect shot. This reminded me to just experience things."

Another: "I thought I was the only one who couldn't take good photos. I feel seen."

Suddenly my joke became permission.

Permission to be bad at things. Permission to enjoy moments without proving them to an audience. Permission to travel without performing for an invisible jury.

Travel bloggers got mad. "You're ruining travel content," they said, as if travel were content rather than experience.

But thousands of people started sharing their terrible photos. Out-of-focus monuments. Accidental selfies. Photos of absolutely nothing important.

And every caption was about the moment, not the image. The conversation they had while the photo blurred. The food they tasted instead of photographing. The mistake that became the best story.

Last month, a tourism board in Iceland contacted me. Asked if I'd come take terrible photos of their country for a campaign.

"We want people to visit Iceland and actually see Iceland. Not just Instagram Iceland."

I went. Took horrendous photos. Beautiful country, terrible documentation. Missed the Northern Lights entirely because I was looking at my phone.

The campaign went viral. Real viral. Other countries followed. Tourism boards realized that maybe the best marketing wasn't perfect photos, but authentic experiences.

I'm not a photographer. I'm not an influencer. I'm barely a competent traveler.

I'm just someone who was bad at something publicly and accidentally gave people permission to be imperfect.

And maybe that's worth more than any perfect sunset shot.""",

    "22": """Some moments teach us that the hardest thing a parent can do is not to hold on tighter, but to let go with grace—to love enough to release, and to trust that love will remain.

The last time my daughter Sarah looked me in the eye, she told me my silence was complicity, slammed the front door so hard the hallway mirror cracked, and hasn't spoken to me in three hundred and sixty-five days.

The crack is still there. I didn't fix it. Just like I haven't fixed the silence that hangs over this house like a heavy wool blanket in the middle of July.

I sat on the workbench stool in my garage, the smell of sawdust and old motor oil grounding me in a way that the rest of my life no longer could. It was a Friday night. In the old days, this was the time for high school football games or pizza at the local diner. Now, it was just me and the buzzing of a single fluorescent bulb that flickered every time the refrigerator compressor kicked on inside the house.

My phone sat on the workbench next to a disassembled carburetor. The screen was dark, but it felt radioactive. I had spent the last hour staring at it, my thumb hovering over the contact named "Sarah - NY."

I wanted to type: I miss you. I wanted to type: I'm sorry for whatever I said. I wanted to type: Please, just tell me you're alive.

But I didn't. Instead, I picked up a rag and wiped grease from a wrench that didn't need cleaning.

The world outside this garage had changed so fast I felt like I was spinning. I'm a simple man. I worked forty years at the assembly plant before it moved overseas. I paid my taxes, mowed my lawn on Saturdays, and raised a daughter on my own after my wife, Martha, passed when Sarah was twelve. I thought that was the deal. You work hard, you keep your word, you raise your kids right, and you get to retire with a little dignity.

But somewhere along the line, the rules changed. The news channels started shouting, the neighbors stopped waving, and suddenly, everything I believed in—responsibility, grit, quiet patriotism—was labeled as "problematic" or "outdated."

That last Thanksgiving was the breaking point. It wasn't about the turkey. It was about everything. She had come home from the city with new words, new anger, and a look of exhaustion that broke my heart. We tried to talk, but we were speaking different languages. She talked about systems and structures; I talked about individuals and choices. She called me blind; I called her naive.

"You just don't get it, Dad," she had screamed, standing by the door with her coat already on. "You're holding on to a world that doesn't exist anymore. And because you won't let it go, you're letting me go."

Then came the slam. Then came the crack in the mirror.

I sighed, the sound echoing in the empty garage. I reached for a box on the top shelf, looking for a gasket, but my hand brushed against something plastic and dusty instead.

The old tackle box.

I pulled it down, blowing off a decade of dust. The latch popped open with a familiar metallic snap. Inside, the lures were still organized by color, just the way I taught her. And right there, taped to the inside of the lid, was a Polaroid.

It was 1999. We were at Moon Lake. Sarah was ten, wearing a neon pink life vest that was two sizes too big, holding up a bluegill the size of her hand. Her smile was missing a front tooth, and her eyes were squeezed shut in pure delight.

I remembered that day. Not because of the fish, but because of the knot.

An hour before that photo was taken, she had cast her line into a mess of reeds. In her panic to fix it, she had yanked and pulled, turning the fishing line into a bird's nest of impossible tangles. She had thrown the rod down, tears streaming down her face.

"I can't do it!" she had cried. "It's ruined!"

I remembered kneeling beside her. I didn't take the rod from her. I didn't cut the line.

"Sarah, look at me," I had said, my voice low and steady. "When you pull hard, the knot gets tighter. Panic makes it permanent."

"So what do I do?" she sniffled.

"You give it slack," I told her. "You stop pulling. You let the line relax. Only then can you see where the loops are."

We sat there for twenty minutes. I watched her small fingers work. She had to back off, let the line go loose, and gently tease the knot apart. When she finally freed the hook, the look of triumph on her face was worth more than any fish.

"You have to give it slack," I whispered to the empty garage.

The realization hit me harder than the silence.

For a year, I had been pulling. I had been pulling at the knot between us with desperate text messages, with angry internal monologues, with the heavy guilt of a father who feels he has failed. I had been stalking her social media profiles, looking for clues, trying to force my way back into a life she had built without me. I was terrified that if I let go, the line would snap.

But the line was already strained to breaking. Or worse, it was so tight that it was strangling the love that remained.

I looked at the phone again. I picked it up. My thumb moved to the text box where I had drafted a message earlier: Why are you doing this to me? I raised you better than this.

I looked at the message. It was a demand. It was a plea. It was the action of a man pulling the knot tighter, trying to force a resolution because he was too afraid of the distance.

I wasn't respecting her journey. I was treating her silence as a punishment to me, rather than a boundary she needed for herself. I had raised a strong, independent woman who stood up for what she believed in—even if what she stood against, momentarily, was me.

Wasn't that the job? To raise them to leave? To raise them to think for themselves?

I had given her roots. I had given her the values of honesty and courage. If those roots were real, they would hold. If the love I gave her was genuine, it didn't need to be enforced. It needed to be trusted.

My task was done. I had cared for her, protected her, and taught her right from wrong. Now, life was teaching her the rest. The city, the job, the heartbreak, the victories—those were her teachers now.

I deleted the text. Every single letter.

I put the phone down, face down, like putting down a weapon I had been using against myself.

I stood up, my knees popping, and walked out of the garage. The night air was crisp, carrying the scent of drying cornfields and imminent winter. I walked around to the front of the house.

The porch was dark. The bulb had burned out two weeks ago, and I hadn't bothered to change it. Why light a path no one was walking?

But tonight felt different.

I went back inside, retrieved a fresh bulb from the utility drawer, and dragged the stepladder to the front porch. My hands were steady as I unscrewed the glass housing. I twisted the new bulb in.

Click.

A warm, yellow glow flooded the wooden planks of the porch. It illuminated the empty rocking chair and the cracked paint on the railing. It pushed back the darkness of the front yard.

I wasn't turning it on to signal her. I wasn't turning it on to beg her to come home.

I was turning it on for me. To show that I was here. That I was solid. That I wasn't angry, or defeated, or broken by her absence. I was keeping the watch, not out of desperation, but out of a dignity that didn't need words to explain itself.

If she ever drove down this road again—whether it was tomorrow, or ten years from now, or when she had children of her own and finally understood the terrifying weight of a parent's heart—she wouldn't see a dark house of resentment. She wouldn't see a father crumbling under the weight of guilt.

She would see the light.

I sat down in the rocking chair, listening to the crickets. I didn't check my phone. I didn't rehash the argument. I simply let go of the line. I gave it slack.

The knot was out of my hands now. And for the first time in a year, the silence didn't feel like emptiness. It felt like peace.

True love is never about holding on tight enough to force someone to stay; it is about loving them enough to keep the light on, even when they choose to walk in the dark. Let them go with grace, for the door that is left open without anger is the only one they will ever want to walk back through.""",

    "23": """Some moments reveal that the wealth we accumulate means nothing if we've invested nothing in the people around us—and that the only safety net that never fails is the one we weave together.

I cut my mother off for wasting the $2,000 I sent her every month on "deadbeats" instead of fixing her rotting roof. Two years later, homeless, bankrupt, and broken, I realized those deadbeats were the only safety net I had left.

I was a man of metrics. As a Senior Algorithmic Strategist for a major tech conglomerate in San Francisco, my life was a shrine to efficiency. I optimized my sleep cycles using wearables, automated my investments through algorithms, and viewed relationships through the cold lens of Return on Investment. I believed that if you weren't climbing, you were dying.

My mother, Nora, was my antithesis. She lived in a fading steel town in the Rust Belt, a place the economy had forgotten two decades ago. She survived on a meager pension in the house where I grew up—a drafty, siding-peeling structure that groaned in the wind like an old man with arthritis.

When I started making "real money"—the kind that buys a view of the Golden Gate Bridge and $18 artisanal toasts—I set up a direct deposit for her. Two thousand dollars a month. It was enough to renovate the house, buy a new heating system, and perhaps travel. It was my way of fixing the "inefficiency" of her poverty.

But every time we FaceTimed, I saw the same peeling wallpaper. She wore the same frayed cardigan. The roof still leaked into a bucket in the hallway.

"Where is the money going, Mom?" I asked one evening, my patience thinning as I watched her eating generic brand soup. "Are you gambling? Is someone scamming you?"

"I'm investing it, Ethan," she said softly, dodging my gaze.

"Investing? You?" I scoffed. "In what? The house is falling apart!"

Then I saw it. In the background of the video call, I saw Mr. Henderson, the neighborhood drunk who hadn't held a job since the mill closed, walking through her kitchen with a plate of food.

"Is that Henderson?" I snapped. "Are you feeding the whole neighborhood with my money?"

"He lost his heating, Ethan. It's minus ten degrees out there."

"That is not your problem! That is the government's problem! I send that money for you, not for a charity soup kitchen for losers who refuse to adapt to the modern economy."

The argument escalated. She tried to talk about community, about helping neighbors who were drowning in medical debt or facing eviction. I only heard waste. I only heard bad assets.

"Fine," I said, my voice cold as the algorithms I built. "If you want to live like a pauper to support strangers, do it with your own money. The transfer stops today. Maybe when the roof actually caves in, you'll learn to prioritize."

I cut the feed. I canceled the recurring transfer. I felt righteous. I was teaching her financial literacy. I was teaching her consequences.

I didn't speak to her for two years.

Then, the world turned upside down.

It wasn't a singular event, but a cascade. First, the tech sector contracted. The "correction," the analysts called it. My department was deemed redundant, replaced by the very AI models I had helped train. I received my termination notice via a prerecorded video message from a CEO I'd never met.

Then came the market crash. My aggressive portfolio—heavy on crypto and speculative tech stocks—evaporated overnight. I had leveraged everything to buy a condo I couldn't afford, betting on a future that no longer existed.

When I tried to liquidate, I found I was underwater. My emergency fund was wiped out by a medical emergency—a stress-induced ulcer that my lapsed insurance didn't cover. In six months, I went from a master of the universe to a statistic.

The bank took the condo. The repo man took the luxury EV. My "network" in the city—friends I partied with, colleagues I strategized with—vanished the moment I couldn't pick up the tab. I was toxic debt, contagious failure.

I ended up sleeping in a rental storage unit for a week until I couldn't afford that either. With my last forty dollars, I took a Greyhound bus back to the Rust Belt. I had nowhere else to go.

The ride was a twelve-hour humiliation. I rehearsed my apology. I prepared myself for the "I told you so." I imagined the house in ruins, the roof finally collapsed, my mother shivering in the cold because I had been too arrogant to help.

I arrived at dusk. The street looked different. The potholes were filled. The fences were painted.

And my mother's house? It wasn't a ruin. It had a new roof. The porch was repaired. Warm, yellow light spilled from the windows.

I stood on the sidewalk, shivering in my thin, stylish city jacket, clutching a duffel bag that contained everything I owned. I felt like a ghost haunting a place where I no longer belonged.

The door opened before I could knock. Mom stood there. She looked older, yes, but her eyes were clear. She didn't look at my dirty clothes or my shame-filled face. She just opened her arms.

"Come in, Ethan. Supper is on."

There was no lecture. No interrogation. She sat me down at the kitchen table—the same table I had despised for being old—and placed a bowl of stew in front of me.

"I failed, Mom," I whispered, the tears finally spilling into the food. "I lost everything. I was arrogant, and I lost it all."

Mom reached for a worn, leather-bound notebook sitting on the counter. It wasn't a bank ledger. It was a journal.

"You didn't lose everything," she said. "You just invested in things that can be taken away. When you stopped sending money, I was scared. But I had already made my investments."

She opened the book. It was filled with names and dates.

The Hendersons: Paid for heating oil, Winter 2022.
Maria Garcia: Covered son's dental surgery, Spring 2023.
The Millers: Bought groceries during layoff, Summer 2023.

"I don't understand," I said. "You gave it all away. How did you fix the roof? How are you eating?"

"Turn the page," she said.

I flipped to the back.

Roof Replacement: Labor and materials donated by The Millers (Mr. Miller started a contracting business).
Porch Repair: Completed by Mr. Henderson (sober for 1 year, needed a project).
Fresh Vegetables: Weekly delivery from the Garcia family garden.

"Ethan," she said, placing her hand over mine. "When you sent me that money, I bought shares in this town. I bought shares in people. You called them deadbeats. I called them neighbors down on their luck. When my roof started to leak last year, I didn't have to call a bank or a contractor. The people I helped showed up. They fixed it in a weekend. They wouldn't take a dime."

She gestured to the pot of stew. "Mrs. Garcia brought this over this morning because she heard you might be coming home. She said, 'The son of Nora is our son too.'"

I looked at the ledger again. I had spent my life analyzing graphs, looking for the highest yield. I had chased the imaginary numbers on a screen, believing they were power. Meanwhile, my mother, with her high school education and simple heart, had built a diversified portfolio of loyalty, gratitude, and love that no market crash could destroy.

I had built a fortress of solitude; she had built a safety net of community.

The next morning, I woke up to the sound of an engine in the driveway. It was Mr. Miller. He heard I was good with computers. His contracting business was growing, and his scheduling system was a mess. He couldn't pay Silicon Valley rates, but he could offer a fair wage and a share of the profits.

"Your mom helped us keep the lights on when things were dark," Miller told me, wiping grease from his hands. "We don't forget that around here."

I took the job.

I'm not rich anymore. I don't drive a luxury car, and I don't eat $18 toast. But tonight, the house is warm. The fridge is full. And I'm finally learning the most important economic lesson of my life.

True wealth isn't what you hoard in an account; it's the value you store in the people around you.

In a world that is becoming increasingly automated, cold, and transactional, the only currency that never devalues, never crashes, and can never be repossessed is kindness. It is the only investment that guarantees a return when you are the one who has nothing left to give.""",

    "24": """Some moments strip away everything we thought we owned, revealing that the only true inheritance is the love we gave and the dignity we preserved.

My siblings arrived in shiny rental cars to claim the family farm, never suspecting the only inheritance waiting for them was a shoebox full of foreclosure notices and unpaid medical bills.

The gravel driveway of our childhood home hadn't seen vehicles like that in years. On the left was a sleek, black sedan rented by my brother, Mark, who works in fintech out in the Bay Area. On the right, a luxury SUV driven by my sister, Sarah, a corporate attorney in D.C. Between them sat my rusted 2008 pickup truck, looking like a bruise on a perfect apple.

They walked up the porch steps, avoiding the loose board I'd been meaning to fix for six months. They wore designer sunglasses and practiced expressions of solemn grief. It was a performance. A good one.

"It looks smaller than I remember," Sarah said, running a manicured hand over the peeling white paint of the railing.

"Depreciation," Mark muttered, scanning the horizon where the cornfields met the gray sky. "The whole county is drying up. We're lucky if we get market value."

I stood in the doorway, wearing the only suit I owned—the one I bought for Mom's funeral five years ago, and was now wearing for Dad's. "Come on in," I said. "Coffee is on."

The funeral had been yesterday. It was a blur of casseroles from neighbors who knew Dad's name, and awkward handshakes from my siblings who had forgotten them. Mark and Sarah spent the wake checking their emails and complaining about the spotty cell service in "flyover country." They spoke about our town like it was a museum exhibit of a failed civilization, not the place that raised them.

But now that the guests were gone, the real reason they flew in early became clear. We sat around the scarred oak kitchen table—the same table where we used to do homework while Mom cooked meatloaf, back when the factory was open and the town felt alive.

Mark opened his laptop. "Okay, let's talk logistics. I pulled the comps on Zillow. The house is a tear-down, obviously, but the land? Five acres with highway access? A logistics company is buying up plots for a new distribution center. If we sell now, we can split a decent check three ways."

Sarah nodded, sipping her coffee with a grimace—it wasn't the artisanal roast she was used to. "I think that's best. I can't manage a property from D.C., and honestly, this place… it's just sad. We should liquidate, close the account, and move on. It's what Dad would have wanted."

They looked at me. The third vote. The one who stayed.

"And you, Cal?" Mark asked, his tone shifting to that patronizing voice people use for children or the slow-witted. "This works out best for you. I know you've been… struggling. You can take your third, maybe move to the city, get a fresh start. Stop playing mechanic in a ghost town."

Then came the dagger, wrapped in velvet.

"Plus," Sarah added, smoothing her skirt, "it's only fair. You've been living here rent-free for the last five years since Mom died. You didn't have a mortgage or rent. So, strictly speaking, you've already dipped into the inheritance. But we're family. We're willing to split it equally."

Rent-free.

The words hung in the stale air of the kitchen, heavier than the humidity before a storm.

I looked at my hands. They were calloused, the grease permanently etched into the fingerprints. I thought about the last five years.

They didn't see the nights Dad wandered into the snow in his underwear, looking for a dog that died in 1998. They didn't see the diapers. They didn't hear the screaming when the cancer moved into his bones, a sound that shreds your soul in a way no noise-canceling headphones can block out. They didn't deal with the bureaucracy of a healthcare system that treats the elderly like expired inventory.

"Rent-free," I whispered.

"What?" Mark asked, clicking his pen.

I stood up and walked to the counter. I didn't pull out a deed. I pulled out a rusted metal tin, the one Mom used to keep oatmeal cookies in. I placed it on the table in front of them.

"Open it," I said.

Mark popped the lid. Inside wasn't money. It was paperwork. Thick, heavy stacks of letters with red stamps.

"What is this?" Sarah asked, picking up the top sheet. Her face went pale. "A reverse mortgage? A second lien? Cal, what did you do?"

"Dad's pension dried up three years ago," I said, my voice steady. "His insurance didn't cover long-term in-home care. They said he didn't qualify for the 'skilled nursing' needed for full coverage unless he was in a facility. A state facility."

I looked them in the eye. "I toured that facility. It smelled like urine and despair. They had two nurses for forty patients. I wasn't going to put Dad there. I wasn't going to let him die alone in a hallway."

Mark was flipping through the papers frantically. "You… you leveraged the house? All of it?"

"Private nursing care is twenty-five dollars an hour. Medications that actually manage pain cost hundreds a week. The heating bill. The special food he could swallow. It all adds up," I explained. "I stopped paying myself two years ago. I sold my good truck last year. The bank owns the house, Mark. They own the land. They own the barn. The foreclosure becomes official on Friday."

Silence. The kind of silence that rings in your ears.

"There is no inheritance," I said, sitting back down. "There is no check to split. The distribution center can buy it from the bank."

"You spent it all?" Sarah asked, her voice trembling—not with sadness, but with the shock of a lost asset. "You spent our inheritance on… on keeping him here?"

"I spent it on his dignity," I corrected her. "I spent it so he could wake up every morning in the room he built with his own hands. I spent it so when he opened his eyes, he saw a son who loved him, not a stranger checking a chart."

Mark slammed the laptop shut. "You had no right. You should have called us. We could have… decided."

"I called," I said softly. "I called when he broke his hip. I called when the dementia got bad. You guys were busy. 'Market volatility,' right Mark? 'Merger season,' right Sarah? You said, 'Do whatever you think is best, Cal. You're the one on the ground.'"

I pointed to the box. "So I did what was best. I bought him time and peace."

They sat there, the titans of industry, the success stories of the family, staring at a tin of debt. They realized that while they were building their portfolios, I was burning mine to keep the fire warm for our father.

"So… we get nothing?" Mark asked, his voice hollow.

"You get to leave," I said. "You get to drive those nice cars back to the airport and fly home to your lives. You don't have to clean out the room where he died. You don't have to talk to the bank. I'll handle the eviction."

"Eviction?" Sarah looked at me, realizing for the first time what this meant for my immediate future. "Where will you go?"

"I don't know," I admitted. "But I'll figure it out. I always do."

They left an hour later. The goodbyes were short. They didn't hug me this time. They looked at me with a mixture of pity and frustration, like I was a bad investment they should have cut loose years ago.

I watched their cars disappear down the long, dusty road, kicking up clouds of dirt that settled on the mailbox.

I walked back inside. The house was empty. It belonged to the bank now. But as I walked through the hallway, I didn't feel poor.

I looked at Dad's old armchair by the window. I remembered his last night. I remembered holding his hand. I remembered him looking at me, with a moment of perfect clarity amidst the fog of morphine and age, and saying, "Thank you, son. I'm glad I'm home."

I packed my bag. I took the photo of us from the mantle—taken back in the good old days, when we were all smiling, before life pulled us into different tax brackets.

I walked out to the porch and turned off the light.

My brother and sister lost a lot of money today. They lost the land. They lost the asset.

But as I drove my rusted truck down the driveway, leaving the keys under the mat for the banker, I realized I was the only one walking away with something real.

You can appraise a house. You can appraise land. You can put a dollar value on acreage and timber and mineral rights.

But you can never appraise the feeling of sleeping soundly, knowing that when the people who gave you life needed you most, you didn't offer them a spreadsheet. You offered them your hand.

Inheritance is what you leave in your bank account. Legacy is what you leave in the hearts of others.

And tonight, despite everything, I am the richest man I know."""
}

# Combine all rewrites
all_rewrites = {**existing_rewrites, **rewrites_16_24}

# Generate image prompts for Nano Banana Pro
def generate_image_prompt(post_content, post_id):
    """Generate an image prompt for Nano Banana Pro based on the post content"""
    
    # Extract key themes and imagery from the post
    themes = {
        "10": "elderly woman seamstress working with denim fabric, warm workshop lighting, intergenerational connection",
        "11": "elderly man teaching teenager to repair old radio, library setting, warm amber lighting",
        "12": "father and son repairing vintage radio together, kitchen table, nostalgic atmosphere",
        "13": "middle-aged man caring for elderly father, domestic kitchen scene, emotional intimacy",
        "14": "siblings in garage discovering family secrets, emotional confrontation, dust motes in light",
        "15": "elderly veteran sitting on porch with young man, city sunset, intergenerational friendship",
        "16": "car accident aftermath, woman in work uniform, moment of human connection, urban street",
        "17": "bathroom covered in sticky notes, high school setting, colorful messages of kindness",
        "18": "empty cafeteria table with notebooks, students writing, memorial and healing",
        "19": "hospital room with flowers and crossword puzzles, elderly patient and visitor, warmth in clinical setting",
        "20": "cooking lesson in kitchen, teenager teaching middle-aged man, warm domestic scene",
        "21": "terrible vacation photos, funny travel moments, authenticity over perfection",
        "22": "father sitting on porch with light on, empty rocking chair, night scene, contemplative",
        "23": "son returning home to mother, rust belt town, community support, humble kitchen",
        "24": "farmhouse kitchen with three siblings, box of papers, emotional family moment"
    }
    
    theme = themes.get(str(post_id), "emotional human moment, documentary photography style")
    
    prompt = f"""A cinematic, emotionally resonant scene: {theme}. 

STYLE REQUIREMENTS:
- Photorealistic documentary photography
- Warm natural lighting with soft shadows
- Intimate human moment captured authentically
- Cinematic composition with emotional depth
- Warm color palette with natural skin tones
- Bokeh background to emphasize subjects
- Shot on high-end digital cinema camera
- 8K resolution quality

Create an image that captures the emotional essence and human connection of this story."""
    
    return prompt

# Function to update output sheet
def update_output_sheet():
    service = get_service()
    
    print("Updating output sheet (yal-fb-viral-posts-rewritten-content-for-n8n)...")
    print("="*70)
    
    # Update rows 17-31 with posts 10-24
    for i, post_id in enumerate(range(10, 25), start=17):
        post_id_str = str(post_id)
        rewritten_content = all_rewrites.get(post_id_str, "")
        image_prompt = generate_image_prompt(rewritten_content, post_id)
        
        # Prepare row data
        values = [[
            post_id,                    # PostID
            rewritten_content,          # PostContent
            image_prompt,               # ImagePrompt
            'Viral Rewritten',          # Category
            '',                         # PostTime
            'NO',                       # Published
            '',                         # PublishedAt
            '',                         # FacebookPostID
            str(post_id + 1)            # SourceRow (source is rows 11-25)
        ]]
        
        # Update the row
        service.spreadsheets().values().update(
            spreadsheetId=YAL_N8N_SHEET,
            range=f'Sheet1!A{i}:I{i}',
            valueInputOption='RAW',
            body={'values': values}
        ).execute()
        
        word_count = len(rewritten_content.split())
        print(f"Row {i} (Post ID {post_id}): {word_count} words - UPDATED")
    
    print("="*70)
    print("✅ All 15 posts updated successfully!")
    print("\nSummary:")
    for post_id in range(10, 25):
        content = all_rewrites.get(str(post_id), "")
        print(f"  Post ID {post_id}: {len(content.split())} words")

if __name__ == '__main__':
    update_output_sheet()

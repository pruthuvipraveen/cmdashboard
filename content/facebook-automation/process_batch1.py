#!/usr/bin/env python3
"""
Manual rewrite and save script for Facebook posts
"""

import json
from google_sheets_integration import get_service, YAL_MANUAL_SHEET, YAL_N8N_SHEET, update_status
from google.oauth2 import service_account
from googleapiclient.discovery import build
from datetime import datetime

# Rewritten posts - emotionally engaging story format
REWRIES = {
    11: """Some moments stop you in your tracks and force you to see the world for what it truly is—a place where hard choices wear the faces of ordinary people just trying to survive.

Martha stood at that pharmacy counter, the fluorescent lights humming overhead like a judgmental chorus. Four hundred dollars. For one month of sight. The pharmacist's voice dropped to a whisper, apologizing for a system that had already made up its mind. The "doughnut hole"—that cruel gap in coverage where the most vulnerable are left to fend for themselves.

She thought about her grandchildren. How their faces had already begun to blur at the edges, turning from clear memories into gray smudges she could no longer quite define. She thought about the heat bill sitting on her kitchen table, about the groceries she still needed to buy, about the mortgage that should have been paid off five years ago but wasn't because life doesn't care about your plans.

"I left my wallet in the car," she said, the lie smooth from years of practice. She walked out to her ten-year-old sedan and sat in the driver's seat, staring at the steering wheel as if it might offer some answer. But steering wheels don't speak, and neither did the silence that filled the car.

The estate sale sign went up the following Saturday. ESTATE SALE. EVERYTHING MUST GO. She watched strangers pick through her life like vultures at a feast, haggling over the toaster she and her husband had received as a wedding gift, debating the value of tools that still carried the oil stains from his hands.

Then came the kid. Caleb. Twenty-two years old with baggy cargo pants and eyes glued to his phone, scanning items to check their resale value. When he pulled out the denim jacket she'd made for her husband in 1978—the one with double-stitched seams and reinforced elbows that had survived forty years of construction work—she held her breath.

"Five dollars," she said, knowing it was worth a hundred. But five dollars was what she needed today.

That night, her hands trembled as she tried to sew a simple button. The needle swam in her failing vision, a ghost she couldn't quite catch. She pricked her finger and watched the blood bloom on white fabric, and in that moment, she felt useless. Just an old woman taking up space, waiting for the lights to go out.

But Caleb came back. Not to return the jacket, but to offer her something no amount of money could buy: purpose. He'd discovered her maker's mark inside the pocket—M. Miller. 1978. Union Quality. And he'd done what no one else had bothered to do. He'd looked her up.

"I have a proposition," he said, sitting at her kitchen table among the remnants of a life being sold piece by piece. "The vintage market is insane right now. Kids want stuff that lasts. But we don't know how to find it, and we definitely don't know how to fix it."

He brought her torn jeans and broken zippers, damaged goods that the world had deemed worthless. But Martha saw what others couldn't—potential. Quality fabric waiting for skilled hands to bring it back to life.

They fought at first. She yelled at him for buying polyester blends that were "basically trash bags." He complained that she took too long on hems because "the algorithm needs content." But then something shifted. He started filming her hands—not to show her frailty, but to showcase her mastery. The difference between a chain stitch and a lock stitch. How to tear apart a modern "luxury" shirt to reveal the cheap construction beneath.

"They built things to expire," she told his camera, her voice steady and sure. "They want you to buy a new one every six months. It's a trap. Being able to repair your own things? That's not a hobby. That's freedom. That's how you beat them."

The video exploded. Two million views. Thousands of comments from young people drowning in debt who had never known that clothes were supposed to last more than a year. Orders poured in—not for the clothes they found, but for salvation. People sent photos of grandfather's coats and favorite dresses, begging them to save pieces of their history.

The first check arrived a month later. Enough to cover the eye injections. Enough to turn the heat up to seventy degrees. But that wasn't the moment that saved Martha.

The moment came when her arthritis flared and she dropped the shears. That old shame crept back in—that feeling of being a burden, of being useless. But Caleb picked them up and sat beside her. "Show me again," he said. "The invisible hem. Guide my hands."

She placed her gnarled, shaking hands over his young, steady ones. She felt his strength, and he felt her knowledge. Together, they moved the fabric. "You're getting it," she whispered. "I've got a good teacher," he replied.

We live in a world that tells the young they are doomed and tells the old they are expired. But sitting there, watching the thread pull tight and bind two pieces of fabric together so they wouldn't tear, Martha realized the truth. We aren't useless. We are just disconnected.

The injections saved her sight. But the kid? He saved her vision.

Don't throw it away. Fix it. Don't look away. Connect. We are the fabric of this country, and we are stronger when we are stitched together.""",

    12: """Some moments whisper truths so profound they echo through the chambers of your soul long after the silence has returned.

Arthur spent forty years connecting the world with copper wire, yet the phone in his hallway had been silent for three hundred and twelve days. At seventy-four, he remembered when "long-distance" meant something you saved for Christmas and birthdays, when you could actually hear the person breathing on the other end of the line before compression algorithms turned voices into jagged data packets.

Now he spent his Saturday mornings at the municipal library, sitting behind a folding table with a sign that read Community Repair Café. It was supposed to be about sustainability—keeping things out of landfills. But mostly, the young IT guys with their diagnostic laptops got all the traffic while Arthur sat with his soldering iron, his multimeter older than most people in the room, and a jar of flux that smelled like pine trees and 1978.

He watched the teenagers in the corner, sitting shoulder-to-shoulder yet miles apart, necks bent at forty-five-degree angles, thumbs scrolling through infinite feeds of other people's lives. They looked lonely—not the peaceful kind where you're by yourself in a boat on a lake, but the crowded kind. The kind where you're screaming in a glass box and everyone is just watching the subtitles.

He was about to pack up when the shadow fell over his table.

The kid couldn't have been more than seventeen. Hoodie pulled tight, clutching a plastic grocery bag like it held nuclear codes. "Is this... do you fix stuff? Like, old stuff?"

"Depends on how broken it is, son."

From the bag came a radio—a desktop model from the late sixties with wood-grain veneer and an amber dial. But it was in rough shape, the power cord frayed, the volume knob hanging by a thread.

"It was my grandpa's," the kid mumbled, not making eye contact. "He died last month. My dad wanted to throw it out. Said it's just junk. Said we have Alexa for music."
He paused, swallowing hard. "But I... I just wanted to hear it work. Just once."

Arthur understood. He didn't speak of the urge to purge reminders of grief. He simply plugged in his soldering iron and opened the back casing. A mess of dust and dried-out capacitors. But fixable. Things used to be built to be fixed, not thrown away when they got glitchy.

"My name's Arthur."
"Leo."

As Arthur worked, testing resistance and scraping corrosion, Leo watched. For the first time, he wasn't looking at his phone. He was watching hands that knew things—hands that understood the language of solder and wire.

"Does it... does it bother you?" Leo asked suddenly. "Being old?"

Arthur set the iron down. He looked at this kid—really looked at him. The dark circles under his eyes. The tremor in his hands.

"You know what static is, Leo?"
"Like... white noise?"
"Static happens when the signal is lost. It's just chaos. Noise without meaning. And right now, you're living in a world that is ninety percent static. You think disconnecting is the answer. You think if you just smash the radio, the noise stops."

He picked up the soldering iron, the tip glowing dull orange. "But you can't just throw things away because they start making harsh noise. You can't just block people, or cancel them, or ghost them because the connection gets fuzzy. That's the easy way out. And it's why everyone is so miserable."

He melted fresh solder onto the cracked joint. Smoke curled up, acrid and familiar. "Fixing things is messy. It burns your fingers sometimes. You have to breathe in fumes. You have to have the patience to sit in the silence and look for the break. You have to be willing to do the work to restore the connection."

He put the casing back together, wrapped the frayed cord with electrical tape. "Plug it in."

Leo hesitated, then reached down and plugged it in. He turned the knob. At first, nothing. Then—a loud, harsh CRACKLE.

"It's just static."
"Wait. Don't give up on it yet. Tune it in."

Leo turned the dial slowly. The amber light flickered. The static hissed and popped. Then suddenly, it cleared. Out of that dusty speaker came the sound of a cello—rich, deep, mournful. Bach. Warm and fuzzy around the edges, but real. It filled the space between them.

Leo's mouth fell open. A tear tracked through the acne on his cheek. "It works."
"It always worked. It just needed someone to stop rushing and pay attention to it."

When Leo finally stood to leave, he didn't put his headphones back on. He cradled the radio in both arms, head up, looking at the world instead of hiding from it.

"Hey, Arthur? Do you think... I have this old toaster at home. The lever won't stay down. Do you think you could show me how to fix it? Not just do it for me, but... show me?"

Arthur smiled—the first real smile in three hundred and twelve days. "Next Saturday. And bring a screwdriver. I'm not doing all the work."

We live in a throwaway world. We treat people like paper plates and relationships like fast fashion. We think that if something isn't perfect instantly, it's garbage. But the most valuable things in life aren't the ones that never break. They're the ones we decide are worth repairing.""",

    13: """Some moments cut through the noise of a thousand crises and remind us that the only signal that truly matters is the one we almost missed.

Leo was speeding down I-79, the talking heads on the streaming news screaming about imminent collapse, but he was terrified of something much more real: the quiet fading of his father.

He hadn't visited in four months. Excuses piled up like autumn leaves—the quarterly review, the brutal market, just keeping his head above water in the city. When his mom texted that Dad was having "one of his slow days," Leo knew. The indefatigable engine that had powered his childhood was sputtering.

The house looked smaller than he remembered, paint peeling around the porch trim. It stood in stark contrast to the sleek, notification-filled life he lived three hours north. Inside, the air smelled the same—old paper, coffee, faint machine oil. His dad was at the kitchen table, hunched over an ancient tabletop radio, wood-paneled and heavy, something from before Bluetooth.

"Just trying to find the signal again," his dad murmured. "The tuner string snapped. Remember this old girl? We used to listen to the Pirates games on the back porch. Before everything got so... complicated."

Nostalgia hit Leo hard—hot August nights, cut grass, the crackle of the announcer's voice through humidity. The world had felt stable then.

His phone vibrated. Three emails marked "URGENT." The anxiety beat kicked back in.

"Dad, seriously, why bother fixing it? I can order you a smart speaker right now. Any game in the world, crystal clear. No static."

His dad picked up a tiny screwdriver. "I don't need any game in the world, Leo. I just need this one to work. Things used to be built to be fixed, not thrown away when they got a little glitchy."

Leo sighed, impatient. He wanted to secure his future, stay on top of the chaotic present, but his dad was lost in the past. "It's inefficient, Dad. It's a waste of time."

His dad didn't answer. He tried to thread the screwdriver into a microscopic screw head, but Leo saw it then—the tremor. Slight but persistent. His father's hand, once the steadiest thing in his universe, shook. He couldn't line up the tool. A bead of sweat trickled down his temple, caught in his gray eyebrow.

That single drop of sweat froze Leo in place.

Suddenly, the urgent emails didn't matter. The yelling heads on the muted TV didn't matter. The crushing weight of the economy, the political divide, the relentless noise of modern life—it all evaporated into background static.

All that mattered was the terrifying reality in front of him: His dad was struggling to turn a screw.

He realized he'd been living like he was watching a 24-hour news channel—always focused on the next crisis, ignoring the quiet room he was actually sitting in. So obsessed with securing "someday" that he was completely missing "right now."

He shoved his phone deep into his pocket. He walked around the table and pulled up a chair.

"Move over."

His dad looked at him, surprised, embarrassed by his weakness. "It's fiddly work, Leo. My eyes aren't what they used to be."
"I know. Let me be your eyes."

Leo placed his hand over his father's trembling one. The skin felt papery and cool. He guided the screwdriver into the slot. "Okay, Dad. You turn it. I'll hold it steady."

They worked in silence for twenty minutes. No politics, no work stress. Just two men and an obsolete machine. When they reconnected the tuner wire and plugged it in, static filled the kitchen. His dad slowly turned the heavy dial. The static wavered, popped, and then cleared.

A rich, soulful Motown song from fifty years ago flooded the room.

His dad leaned back, eyes closed, a genuine smile smoothing out the tired lines. "There it is. Still got a clear signal if you take the time to find it."

They sat there for an hour, listening to old songs. Leo didn't check his phone once.

We live in an era obsessed with connectivity, yet we've never been more disconnected from what actually matters. We spend our days fighting imaginary battles in the digital cloud while the people who built our foundations are quietly slipping away in the living room.

The world is noisy, and it will convince you that everything is urgent. It's a lie. The emails can wait. The news cycle will keep spinning without you. But the people you love? Their signal isn't going to last forever. Don't wait until all you hear is static to realize you should have tuned in while the music was still playing.""",

    14: """Some moments arrive like quiet thieves, stealing into your consciousness when you least expect them, offering a glimpse of truths we'd rather not see.

Leo stood in the kitchen clutching a bottle of blood pressure medication, and for a terrifying, split-second heartbeat, he genuinely wondered what would happen if he just walked out the front door and never came back.

The thought wasn't violent. It was quiet, seductive, terrifyingly rational. The sound of a soul that had run out of fuel miles ago but was still coasting on momentum and guilt.

"Leo! They're doing it again! Come look!"

His father's voice rasped from the living room, cutting through the smooth jazz loop playing from his phone. He'd been on hold with the health insurance provider for forty-two minutes, trying to explain that the denial of coverage for his father's tremor medication was a clerical error. The automated voice thanked him for his patience. He didn't have any left.

He walked into the living room. The air smelled the same lately—rubbing alcohol, stale dust, the distinct sweet scent of old age that no amount of Febreze could mask.

His father, Frank, was slumped in his recliner, pointing a trembling finger at the television. The news anchor was shouting about a crisis at the border, or maybe the capital, or maybe the economy. It didn't matter. To Frank, it was all the same crisis: the end of the world he knew.

"It's okay, Dad. It's just the news. Turn it off."
"They're ruining it, Leo. The whole damn country. It's all gone to hell."

Leo looked at him. This man used to be a giant. In 1998, he carried two full sheets of plywood up a ladder to fix the roof. He smelled like sawdust and Old Spice. He worked fifty hours a week at the assembly plant and still had energy to throw a baseball until the streetlights hummed to life.

Now the plant was an Amazon distribution center. The giant was gone, replaced by this shrunken figure drowning in a recliner, terrified of a world he no longer understood.

"I'm hungry," his father said, the anger suddenly replaced by childlike vulnerability.
"I know, Dad. I'm making soup. As soon as this lady picks up the phone."

Leo caught his reflection in the dark window. He looked like a ghost. Forty-one going on fifty. Bags under his eyes deep enough to carry groceries. Caring for your parents makes you age—not biologically, but through erosion. You erode from sleepless dawns listening for falls in the hallway. You erode from secrets—like how much debt you're in because you cut freelance hours to be here. You erode from the constant, low-level grief of mourning someone who is still sitting right in front of you.

The hold music stopped. "This is Brenda..."
"The claim for the tremor meds. My father paid premiums for thirty years. You can't categorize this as 'experimental.'"
"Sir, according to policy subsection C..."

Leo zoned out. He looked at the coffee table. Amidst the clutter of pill organizers and unopened mail was a glossy flyer: "Cash offer for your home! As is! No inspections!"

The offer was enough to pay off his debts. Enough to put his dad in a state-assisted facility. Enough to buy a plane ticket to somewhere the phone didn't ring.

For a moment, the fantasy washed over him. He could be free. The protagonist of his own life again, instead of the supporting character in his father's long decline.

Then—a crash from the kitchen.

"Dad?"

He wasn't in the chair. While Leo was arguing with Brenda, he'd tried to get the soup himself.

Leo ran to the kitchen. His father stood over a shattered ceramic bowl, tomato soup splattered across the linoleum and his beige trousers. He was shaking—not from tremors, but from shame.

"I just... I wanted to help. I'm useless, Leo. I'm just... I'm in the way."

Leo's first instinct was anger. Why didn't you just wait? Now I have to clean this up. Now I have to do laundry. The fatigue rose in his throat like bile. He wanted to scream. He wanted to tell his father that yes, he was in the way, and that Leo was drowning.

But then he saw his father's hands.

White knuckles gripping the counter. Those were the hands that signed the mortgage papers so Leo could have a backyard. The hands that held him when he scraped his knee in 1989. The hands that worked overtime to pay for college tuition.

He wasn't trying to be difficult. He was trying to reclaim a scrap of dignity. A man who had provided for everyone his whole life, now unable to provide himself with a bowl of soup.

The anger drained out, leaving only hollow, aching sadness.

"It's okay, Pop. It's just soup."
"I'm sorry. I'm so sorry."
"Don't be. Remember when I threw a baseball through the garage window? You didn't yell then."

His father blinked, the fog clearing for a second. A faint smile touched his lips. "You had a terrible arm."
"The worst," Leo agreed, kneeling to wipe the floor.

As he scrubbed the red stain, he realized something profound about the contract between parent and child. It is the only debt in the world that is repaid by paying it back when the lender can no longer remember the loan.

He helped his father change his pants. He warmed up a new bowl of soup. He sat with him while he ate, ignoring the phone still off the hook. Brenda was gone. The flyer was still on the table, tempting and toxic.

Leo picked up the flyer and crumpled it into a ball.

You don't stay because it feels good. You don't stay because you are a saint. You stay because the alternative is a specific kind of spiritual suicide. Leaving him behind, abandoning him to the cold efficiency of a "system" that sees him as a claim number rather than a human being, would break him in a way that fatigue never could.

They sat in silence as the sun went down. The world outside was loud, expensive, divided. But in here, it was just two men—one fighting to remember, one fighting to endure.

We carry them, not because they are heavy, but because they once carried us when we were too small to walk. And in a world that is constantly trying to sell us the easy way out, holding the line for the people who love us is the last true act of rebellion.""",

    15: """Some moments arrive dressed as victories, only to reveal themselves as hollow masks hiding the truth we've been too blind to see.

Brian arrived at the funeral in a rented luxury SUV, wearing a suit worth more than his sister's car, convinced he was the family savior. He didn't know he was actually the villain.

He hadn't been back to their Rust Belt hometown in four years. From the climate-controlled car window, the town looked like a fading photograph—the steel mill that employed their grandfather now a skeleton of rusted beams, Main Street a row of shuttered windows and discount stores.

He felt pity and relief. He had escaped. He was the "Satellite Child"—the one who launched into orbit, achieved high velocity, sent signals back from a distance. A Product Director for a major tech firm on the West Coast. He spoke in KPIs, fiscal quarters, scalability.

His younger sister, Sarah, was the "Walking-Stick Child." She stayed. She never left the gravitational pull of that old, peeling Victorian house on Elm Street.

After the burial, while Sarah washed dishes from the wake, Brian did what he always did: he tried to optimize. He opened his laptop on the dining table, pulled up a real estate app and a spreadsheet.

"Sarah, we need to talk about the asset."

She walked in, drying her hands on a rag. She looked ten years older than him, though she was three years younger. Gray streaks at her temples. A faded nursing scrub top and jeans.

"The asset?"
"The house. I've run the comps. If we list it next week to a cash buyer, we can offload it quick. I don't need the liquidity. We can split it 60-40. You take the sixty. You can finally get an apartment in the city, maybe go back to school."

He waited for the thank you. For her to realize he was the benevolent brother, the success story generous with his winnings.

Instead, Sarah just stared at him. Not anger—profound, exhausted pity.

"Come to the garage, Brian."

The detached garage was their late father's sanctuary. Jars of rusted nails, a workbench stained with fifty years of oil, tools no one knew how to use anymore.

"We need to clear this junk out too," Brian noted, checking his watch. "I can hire a hauling crew for Tuesday."

Sarah walked to the workbench and pulled out a cardboard banker's box labeled ADMIN/APPEALS. She dumped it onto the dusty concrete. Hundreds of letters spilled out. Red stamps: DENIED. FINAL NOTICE. COVERAGE REJECTED.

"You sent $1,500 a month, Brian. And I know you felt good about it. You probably bragged to your friends that you were fully supporting your dad."

"That's $18,000 a year. That's more than some people here make."

"Dad needed 24-hour care for the last two years. Do you know the market rate for a home health aide? $25 an hour. $600 a day. $18,000 a month. Your check covered two and a half days of care, Brian. I covered the other twenty-eight."

"I... I didn't know it was that bad. Why didn't you put him in a facility?"

Sarah laughed, dry and cracking. "Because of the house. If we put him in a state-funded nursing home, the government would have put a lien on this house. It's called Estate Recovery. When he died, they would have taken the house to pay back the debt. I stayed home, cut my hours at the clinic to part-time, became his nurse, his cook, his cleaner so that this asset—the one you want to sell so quickly—wouldn't be seized by the state."

She took a step closer. "I cashed out my 401(k) to buy his insulin when the insurance gap hit. I sold my car because I couldn't afford repairs and I wasn't going anywhere anyway. I haven't had a full night's sleep in 700 days."

She pointed to the pile of rejection letters. "You were fighting for market share in Silicon Valley. I was fighting bureaucracy on the phone for four hours a day, trying to get them to approve pain medication so Dad wouldn't scream in his sleep."

Brian looked down at his manicured hands. Soft. Unmarked. Then he looked at the workbench. Tucked behind a vice grip was a framed photo from 1995—the four of them grilling in the backyard. Dad looked strong, like he could lift the whole world.

That world was gone. Now there were just people like Brian, who threw money at problems from a distance, and people like Sarah, who threw their bodies into the breach to hold the line.

"You have a life, Brian," Sarah whispered, her anger fading into fatigue. "You have weekends. You have vacations. You have a retirement fund. I have this house. And now you want to sell it and give me 'sixty percent' of the thing I spent five years of my life saving?"

Brian took the spreadsheet he'd printed—the one with projected profit margins—and crumpled it in his fist.

"I'm sorry."

He pulled out his phone. Not to check the market, but to call his lawyer.

"Sarah, we're not splitting the house. I'm signing the deed over to you. 100%. But that's not enough. I'm going to calculate the salary of a full-time caregiver for the last two years, plus compound interest on the retirement fund you liquidated. I'm transferring that amount into an account for you by Monday."

"Brian, you don't have to—"
"It's not a gift. It's back pay. It's a debt. You paid for this family with your future. The least I can do is try to buy some of it back for you."

They stood in the cold garage, surrounded by the ghosts of a middle-class dream. Brian hugged his sister. She felt frail, her shoulders sharp, but she didn't let go.

In modern families, we drift into roles without noticing. The one who leaves and the one who stays. The one who succeeds and the one who endures.

But don't fool yourself. A wire transfer is not care. A video call is not presence. And when the end comes, and you stand there in your expensive suit looking at the sibling who bears the scars of duty, remember this:

Family equity isn't about dividing the inheritance equally. It's about recognizing who paid the price that money couldn't cover.

The caregiver's time, health, and lost opportunities are the most expensive things in the room. If you were the one who walked away to build a life, make sure you honor the one who stayed behind to protect the home.

Because while you were busy conquering the world, they were busy holding yours together."""
}

# Save the rewrites to a file for the next batch
with open('rewrites_batch1.json', 'w') as f:
    json.dump(REWRIES, f, indent=2)

print(f"Created {len(REWRIES)} rewrites (Batch 1)")
PYEOF
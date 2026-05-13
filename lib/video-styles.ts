// Curated video style library, distilled from community prompt collections:
// - github.com/ZeroLu/awesome-seedance
// - github.com/YouMind-OpenLab/awesome-seedance-2-prompts
// - github.com/gracech0322-cmd/seedance-2-prompt-library
// - github.com/q1758204691/cinematic-ai-prompt-archive
//
// `bibleHint` is injected verbatim into the style-bible builder so the AI locks in
// concrete cinematography (lens, lighting, palette, motion) instead of vague adjectives.

export type VideoStyleCategory =
  | 'Cinematic'
  | 'Director'
  | 'Animation'
  | 'Commercial'
  | 'Documentary'
  | 'Drama'
  | 'Genre'
  | 'Experimental'
  | 'Social'

export type VideoStyle = {
  id: string
  label: string
  category: VideoStyleCategory
  desc: string
  bibleHint: string
  keywords: string[]
  bestFor: string
  sourceExamples: string[]
  featured?: boolean
}

// Hotlinked thumbnails from the source repos (Cloudflare-hosted by youmind.com).
// Each style maps to 1-3 representative video thumbnails matched by heading.
// Two styles fall back to text-only because no Cloudflare thumbnail exists for
// their closest source prompt (gala-stage-talk-show, stop-motion-clay).
export const VIDEO_STYLE_PREVIEWS: Record<string, string[]> = {
  'imax-70mm-epic': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/273ed783f2e609a9bf2e3c1d81e7bb84/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/fd5a2bb6bd4d8659d46052a60fd846fc/thumbnails/thumbnail.jpg',
  ],
  'hk-art-cinema-90s': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/9c03729b7503615e73508a7191ba0f14/thumbnails/thumbnail.jpg',
  ],
  'le-mans-night-rain': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/3a7fb0a6d706b9f568479bb720ce1ad4/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/87c40e3c03aa2f72589e2776575c91ca/thumbnails/thumbnail.jpg',
  ],
  'soda-commercial-glass': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/84e2c395e8dd38a3a94cec208b592c8b/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/4b6be23bfdc24d8351c4fe2721b8b79c/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/7377ccd23e06680023541e1b9e2fb5a5/thumbnails/thumbnail.jpg',
  ],
  'rural-healing-aesthetic': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/ce508b28e505ffce07247e2ab036d6f1/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/c08a2651f3c51cc9c5610f5f8b313fba/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/554bd2391118e247e411a9e242926981/thumbnails/thumbnail.jpg',
  ],
  'fpv-drone-flythrough': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/768e37f6822aecd90ed28f01be62485d/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/698f6ded19c2c21d0b7b2a7cb499ecb3/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/9ec91761ee4cdeeae7c0a14ffc961db8/thumbnails/thumbnail.jpg',
  ],
  'cinematic-romance-intimate': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/7f63ad253175a9ad1dac53de490efac8/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/4a47ba646e7cedd79363c861864b8714/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/47f113f50f5bd3794cbd83d2bb99320b/thumbnails/thumbnail.jpg',
  ],
  'shaw-brothers-wuxia': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/08b292a22998460684d2d5e56c3b6014/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/d1282b99c7e208d79a970d684a2e1795/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/3c1e4f0fd2b52f5ef96b1840304527e2/thumbnails/thumbnail.jpg',
  ],
  'van-gogh-impasto-motion': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/e4cdce003aaf3a815ab5498d2641c829/thumbnails/thumbnail.jpg',
  ],
  'chinese-ink-wash': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/c578c92dc2b1331ad88f0c5cec1fdc78/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/3b2699622675dd4b8b24808a1d7c4a34/thumbnails/thumbnail.jpg',
  ],
  'hyperreal-mockumentary': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/e8fca091d58b61fc52ffbe23bb6a5506/thumbnails/thumbnail.jpg',
  ],
  'jujutsu-manga-decay': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/27aeb6d53ea4076f2695ef38551bb6c8/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/870c9907c5740c3d98ed2d62328ca83b/thumbnails/thumbnail.jpg',
  ],
  'retro-disney-2d': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/c60801dd897346a44d2d67872e46ff61/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/3db7bf471d6244585f772e001af0c625/thumbnails/thumbnail.jpg',
  ],
  'stylized-3d-pixar': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/a747580c0689cb2ae9d907451787e4df/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/2dba80d5da706c3ea078ed69096c67d3/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/089f2799ef12d162350278e247dadeec/thumbnails/thumbnail.jpg',
  ],
  'critter-meme-animation': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/e375728d8a4bd6a69bd33182e885f0c2/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/f9dfc17dfb57d830c0dc2f314e81f664/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/0279a674ce138ab5a0a6f020a7273d89/thumbnails/thumbnail.jpg',
  ],
  'chinese-mini-drama': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/8184d4f0eb358b4ea172cf9226952d66/thumbnails/thumbnail.jpg',
  ],
  'vampire-alley-noir': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/e665ecf343c35d97dd64e3b930a96fa5/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/fccb375670f4a53510a9989aa98f7133/thumbnails/thumbnail.jpg',
  ],
  'cyberpunk-neon-rain': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/1cbd667923a14bb9e3c7355df35aac94/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/555890e433efbf47dc681f84c2485ade/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/a5de1025e1cba0106a8b3e76a55331a2/thumbnails/thumbnail.jpg',
  ],
  'sky-zipper-megalophobia': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/e614b54b8f60956db3cd9cb765db1d09/thumbnails/thumbnail.jpg',
  ],
  'mecha-transformation': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/ed5634b6d83b3c1ab029fcfd8cdcab34/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/d8ea7e36bfffec2fef45b14456af1410/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/cc4d26bcaa9f6dc5bc22032694e576a9/thumbnails/thumbnail.jpg',
  ],
  'post-apocalyptic-survival': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/7cae4b4c07f52a9642aaecfd2fc63a39/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/5d2e2009686b02bed18ebdf770e86d73/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/c00999fd2444b7303984afe02b739e64/thumbnails/thumbnail.jpg',
  ],
  'ugc-bathroom-vlog': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/e88d7638048a9a7576379082ab57d0d8/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/875d5dcb7759b833dacf4cccb8b0bea0/thumbnails/thumbnail.jpg',
  ],
  'kpop-beat-sync-dance': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/3b2699622675dd4b8b24808a1d7c4a34/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/d2d6d15cbc6ef4d4d4c8c9a7de7007d7/thumbnails/thumbnail.jpg',
  ],
  'streetwear-lookbook': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/86288a71abe2a868b61f8bbdf2d9dd5f/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/bf0b59b3eea23e72cb3db874e32a6178/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/87a299b04382f022a6cf1fea497c5089/thumbnails/thumbnail.jpg',
  ],
  'eighties-retro-aesthetic': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/70e90dfd848023d799fcd12c4a527d5e/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/fd3e8236a3e74ca75a0c2966a7b2e9ca/thumbnails/thumbnail.jpg',
  ],
  'open-world-rpg': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/153020332ec2f092cc22d0a2ee715b3e/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/3d0fb7edc00a30039f2095dee465dcce/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/5a4d0c1de03693c884aa277a2df63e2a/thumbnails/thumbnail.jpg',
  ],
  'troll-fantasy-fairytale': [
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/d9892195c78b78abf15cfb596bb86c6d/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/78533f695ea87335744b633ffa56bd3b/thumbnails/thumbnail.jpg',
    'https://customer-qs6wnyfuv0gcybzj.cloudflarestream.com/c81825485052d7aff4ee2af086c7f307/thumbnails/thumbnail.jpg',
  ],
}

export function getStylePreviews(id: string): string[] {
  return VIDEO_STYLE_PREVIEWS[id] ?? []
}

export const VIDEO_STYLE_CATEGORIES: VideoStyleCategory[] = [
  'Cinematic',
  'Director',
  'Animation',
  'Commercial',
  'Documentary',
  'Drama',
  'Genre',
  'Experimental',
  'Social',
]

export const VIDEO_STYLES: VideoStyle[] = [
  // ─── Cinematic ──────────────────────────────────────────────────────────────
  {
    id: 'imax-70mm-epic',
    label: 'IMAX 70mm Epic',
    category: 'Cinematic',
    desc: 'Vast desaturated scale, Hans Zimmer tension, wall-of-dust spectacle',
    bibleHint:
      'Shot on IMAX 65mm with anamorphic option, 2.39:1 widescreen. Desaturated palette of bone, iron, and rust. Extreme wide establishing shots that dwarf the subject against geological scale. Slow-motion climaxes at 96fps. Camera shakes only on impact; otherwise a steady gimbal or crane. Hans Zimmer-tier low-end ambient tension informs pacing. Sand, dust, smoke, and atmospherics in nearly every frame.',
    keywords: ['IMAX', 'desert', 'epic scale', 'desaturated', 'gritty realism', 'Villeneuve'],
    bestFor: 'Sci-fi, war, survival, anything where the human is small against the world.',
    sourceExamples: [
      'A colossal sandstorm, miles high, swallows a vast desert landscape',
      'The rover hits a massive dune and launches into the air (Slow Motion)',
      'IMAX 70mm Film, Denis Villeneuve Style, Gritty Realism, Epic Scale, Desaturated',
    ],
    featured: true,
  },
  {
    id: 'hk-art-cinema-90s',
    label: '90s HK Art Cinema',
    category: 'Director',
    desc: 'Wong Kar-wai mood: yellow-green tint, frame-stepping, neon bokeh',
    bibleHint:
      '90s Hong Kong art-cinema lineage (Wong Kar-wai, Christopher Doyle). High-ISO film grain, ambiguous yellow-green tint, frame-stepping (step-printed) motion that smears handheld movement. Neon bokeh flowing across the lower third of the frame. Shallow DOF, color shift, simulated handheld. Slow-shutter trailing shadows at the climax. Restrained dialogue; the look carries the emotion.',
    keywords: ['Wong Kar-wai', 'step-printed', 'neon bokeh', 'film grain', 'melancholy', 'rain'],
    bestFor: 'Romance, yearning, urban loneliness, memory pieces with a single charged subject.',
    sourceExamples: [
      '90s Hong Kong Art Cinema style, retro film feel, high ISO grain, ambiguous yellow-green tint, frame stepping effect',
      'Through the glass refraction, see his/her eyes hollow yet deeply emotional',
      'Street neon bokeh flows across his face, bright and dim alternately',
    ],
    featured: true,
  },
  {
    id: 'le-mans-night-rain',
    label: 'Le Mans Night Rain',
    category: 'Cinematic',
    desc: 'Hollywood pro racing: night, rain on visor, motion-blur light streaks',
    bibleHint:
      'Hollywood professional racing aesthetic. Wet-asphalt night track, rain lashing windshields, dashboard lights reflected on visors. Cut between tight interior helmet close-ups and wide stadium-light action. Long motion-blur streaks of color when the throttle opens. 1/48 shutter inside cabins, 1/250 for impact, 96fps for the launch. Cool blue ambient with hot orange tail-light accents.',
    keywords: ['racing', 'rain', 'night', 'motion blur', 'high stakes', 'Hollywood'],
    bestFor: 'Sports, automotive ads, high-pressure character moments, brand performance films.',
    sourceExamples: [
      'Rain lashes the windshield of a high-tech race car on a track',
      'Motion blur turns the stadium lights into long streaks of color',
      'Hollywood Professional Racing Movie (Le Mans Style), Cinematic Night, Rain, High Stakes Sport',
    ],
  },
  {
    id: 'soda-commercial-glass',
    label: 'Soda Commercial Glass',
    category: 'Commercial',
    desc: 'Hyper-real product hero with frozen liquid splash and condensation',
    bibleHint:
      '100mm macro lens at T4 on motion-control rig. Crisp specular highlights raking across glass and aluminium. Frozen 240fps liquid splashes, droplet trails, and condensation beads sliding down the surface. Hard backlit rim from a strip softbox; gradient seamless background tinted to the brand color. Razor-sharp focus on the label, foreground particles drifting in slow motion. Ends on a centered hero plate with subtle product rotation.',
    keywords: ['macro', 'product hero', '240fps splash', 'condensation', 'rim light', 'commercial'],
    bestFor: 'Beverages, cosmetics, perfume, electronics — any product where surface and motion sell.',
    sourceExamples: [
      'A can of cola, the screen slowly fades to a pure black background, illuminated solely by a spotlight',
      'Luxury commercial style. A ___ (product) placed on ___ (surface)',
      'macro 240fps splash on bottle, frozen droplets',
    ],
    featured: true,
  },
  {
    id: 'rural-healing-aesthetic',
    label: 'Rural Healing Aesthetic',
    category: 'Cinematic',
    desc: 'Soft golden countryside, slow life, gentle parallax, warm earth tones',
    bibleHint:
      'Modern rural-healing palette: warm honey, sage green, raw linen, sun-bleached terracotta. Natural light only — bounced from a white wall or window-side curtain. 35mm or 50mm lens at T2.0, gentle parallax dolly moves at walking pace, locked-off mid shots that linger 4–6 seconds. Diegetic sound of wind, kettle, distant birds. Earthy film emulation with lifted shadows and soft highlight rolloff.',
    keywords: ['healing', 'rural', 'natural light', 'slow life', 'pastoral', 'warm'],
    bestFor: 'Lifestyle pieces, wellness brands, food storytelling, gentle character intros.',
    sourceExamples: [
      'Modern Rural Aesthetics Healing Short Film',
      'soft window light falling across a kitchen table',
      'warm afternoon sun, earthy film emulation',
    ],
  },
  {
    id: 'fpv-drone-flythrough',
    label: 'FPV Drone Flythrough',
    category: 'Cinematic',
    desc: 'One-take FPV racer: ultra-wide fisheye, banked turns, no cuts',
    bibleHint:
      'FPV racing-drone perspective with ultra-wide 2.5mm lens and mild fisheye distortion. Continuous one-take flythrough at 60fps, banked turns, proximity flying through windows, doorways, and corridors. Subtle prop-blur at frame edges, motion blur on close geometry, slight chromatic aberration. High-key daylight or punchy LED-lit interior. Camera always moving; no cuts inside the take.',
    keywords: ['FPV drone', 'one-take', 'fisheye', 'flythrough', 'kinetic', 'no cuts'],
    bestFor: 'Real estate, restaurant openers, action sports, kinetic product reveals, transit hype.',
    sourceExamples: [
      'Ancient Indian Kingdom FPV Drone Shot',
      'FPV Tracking Shot Parkour Runner',
      'Amazon Jungle Insectoid Drone Flight',
    ],
  },
  {
    id: 'cinematic-romance-intimate',
    label: 'Cinematic Romance',
    category: 'Cinematic',
    desc: 'Japanese short-film romance: golden light, soft focus, longing pauses',
    bibleHint:
      'Cinematic Japanese romantic short-film aesthetic. 50mm or 85mm lens at T1.8, very shallow depth of field with creamy bokeh. Golden-hour key from a low window, gentle bounce fill, lifted blacks. Muted pastel palette with one warm accent (a red scarf, a pink umbrella). Held two-shots with quiet breathing room — characters look but rarely touch. 24fps with subtle Steadicam float; no quick cuts.',
    keywords: ['romance', 'shallow DOF', 'golden hour', 'pastel', 'longing', 'short film'],
    bestFor: 'Love stories, intimate dialogue scenes, fragrance and lifestyle storytelling.',
    sourceExamples: [
      '15-Second Cinematic Japanese Romance Short Film',
      'Cinematic Emotional Confrontation',
      'Cinematic Birthday Celebration Sequence',
    ],
  },

  // ─── Director / Auteur ──────────────────────────────────────────────────────
  {
    id: 'shaw-brothers-wuxia',
    label: 'Shaw Brothers Wuxia',
    category: 'Director',
    desc: '70s HK martial cinema: zoom-ins, snap whip-pans, theatrical staging',
    bibleHint:
      '1970s Shaw Brothers / King Hu wuxia tradition. Hard-cut zoom-ins on faces and weapons, theatrical proscenium staging with characters posed in tableau. Hot saturated reds, deep emerald greens, lacquer-black. Snap whip-pans on every blow, audible "swoosh" cues each gesture. Practical wirework feel — characters launch upward in slow motion, then a hard cut to landing. Foley-heavy, dialogue declamatory.',
    keywords: ['wuxia', 'Shaw Brothers', 'whip-pan', 'martial arts', 'theatrical', 'wirework'],
    bestFor: 'Martial arts, period action, stylized duels, mythic combat scenes.',
    sourceExamples: [
      'Retro HK Wuxia Film Aesthetic',
      'Shaw Brothers Style Cinematic Cat Drama',
      'snap whip-pan on every blow',
    ],
  },
  {
    id: 'van-gogh-impasto-motion',
    label: 'Van Gogh Impasto',
    category: 'Director',
    desc: 'Post-impressionist living painting: thick swirling brushwork, blue/yellow',
    bibleHint:
      'Van Gogh post-impressionist oil-painting aesthetic, every frame rendered with thick impasto and palette-knife texture. Signature swirling brushstrokes that physically move within each shot — nebulae, cypress flames, wheat fields breathing. High-saturation deep cobalt blue against cadmium yellow, with starry-night swirl motion in the sky. Frame rate behaves like a Loving Vincent flicker (~12fps perceived). Warm circular halos around any light source.',
    keywords: ['Van Gogh', 'impasto', 'post-impressionist', 'swirling', 'painterly', 'Loving Vincent'],
    bestFor: 'Title sequences, art-driven narratives, dream and memory inserts, gallery brand films.',
    sourceExamples: [
      'Van Gogh Post-Impressionism oil painting, thick paint texture (Heavy Impasto)',
      'huge yellow celestial bodies and crescent moon are surrounded by radiating short brushstrokes',
      'twisted like burning black flames, shooting up to the sky',
    ],
  },
  {
    id: 'chinese-ink-wash',
    label: 'Chinese Ink Wash',
    category: 'Director',
    desc: 'Shuǐmò painting in motion: bleeding sumi ink, negative space, single rice paper',
    bibleHint:
      'Traditional Chinese shuǐmò ink-wash painting in motion. Monochrome sumi black ink bleeding into wet rice paper, dry-brush mountain ridges, vast negative space. One or two characters drawn in calligraphic single strokes. Soft splatter and bleed expand in real time during the shot. Subtle warm beige paper texture, a single seal-stamp red as the only color. Slow horizontal pan unrolls the scene like a scroll.',
    keywords: ['ink wash', 'shuimo', 'sumi', 'rice paper', 'calligraphy', 'monochrome'],
    bestFor: 'Cultural pieces, mythic openings, contemplative narration, scroll-style reveals.',
    sourceExamples: [
      'Traditional Chinese Ink Wash Video Generation',
      'sumi black ink bleeding into wet rice paper',
      'a single seal-stamp red as the only color',
    ],
  },
  {
    id: 'hyperreal-mockumentary',
    label: 'Hyperreal Mockumentary',
    category: 'Documentary',
    desc: 'Vlog-style realism with one impossible element played straight',
    bibleHint:
      'Mockumentary mobile-vlog perspective. Fixed-camera real-shot feel, natural lighting, smartphone aspect (9:16 or 16:9), slightly soft autofocus hunting. The world is photographed as if completely normal — except for ONE impossible element (a Godzilla-sized cat, a delayed mirror reflection) treated with deadpan realism. Hyperrealistic CG composited into the live plate. Diegetic ambient audio only; no scoring.',
    keywords: ['mockumentary', 'vlog', 'hyperreal', 'surreal twist', 'deadpan', 'phone footage'],
    bestFor: 'Viral social hooks, surreal comedy, brand stunts, "did you see that?" moments.',
    sourceExamples: [
      'Mockumentary, mobile Vlog perspective, hyperrealistic CG combined with real scenes, 8K quality',
      'a Godzilla-sized orange tabby cat stuck between two skyscrapers',
      'Surrealistic Documentary Style — Reality-bending vlog with a twist on mirror reflections',
    ],
    featured: true,
  },

  // ─── Animation ──────────────────────────────────────────────────────────────
  {
    id: 'jujutsu-manga-decay',
    label: 'Jujutsu Manga Decay',
    category: 'Animation',
    desc: 'Modern dark anime: oppressive ruins, blue magical energy, domain unfolds',
    bibleHint:
      'Modern dark-shōnen anime aesthetic in the Jujutsu Kaisen lineage. Colorful manga line work over painted backgrounds with a sense of decay and oppression. Blue and violet magical energy, particle effects, floating swords or crosses rising from the ground. High-contrast cel shading, hard rim light from the energy source. Classic anime camera language: zoom-in, pull-back-and-reveal, low-angle hero shots. Japanese on-screen text appears for impact lines.',
    keywords: ['anime', 'shōnen', 'magical energy', 'cel shading', 'domain', 'Jujutsu'],
    bestFor: 'Anime-style action, fantasy combat, supernatural narratives, fan-style animation.',
    sourceExamples: [
      'colorful manga style, reminiscent of Jujutsu Kaisen, with a sense of decay and oppression',
      'flowing blue magical energy. Countless dilapidated crosses and swords rise from the ground',
      'releasing blue magical energy',
    ],
  },
  {
    id: 'retro-disney-2d',
    label: 'Retro Disney 2D',
    category: 'Animation',
    desc: 'Hand-painted golden-age cels: dragons, pirates, warm storybook palette',
    bibleHint:
      'Vintage Disney golden-age 2D cel animation (1950s-60s lineage). Hand-painted backgrounds, ink-and-paint character cels with thick black outlines, expressive squash-and-stretch on twos. Warm storybook palette of cream, terra-cotta, sea green, and royal blue. Wide proscenium framing, theatrical character entrances. Subtle paper-grain texture under every frame. Orchestral score timing implied by the cuts.',
    keywords: ['Disney', '2D cel', 'hand-painted', 'golden age', 'storybook', 'ink and paint'],
    bestFor: 'Family content, fantasy adventure, brand storytelling with warmth and nostalgia.',
    sourceExamples: [
      'Retro Disney Style Dragon and Pirates',
      'Vintage Disney Style Pirate Crocodile Animation',
      'hand-drawn character running across meadow, parallax background',
    ],
  },
  {
    id: 'stop-motion-clay-tactile',
    label: 'Stop-Motion Clay',
    category: 'Animation',
    desc: 'Tactile claymation with fingerprints, real fabric, 12fps stepped motion',
    bibleHint:
      'Hyperrealistic miniature-diorama stop-motion. Visible fingerprint and tool marks on plasticine, real fabric clothing, wire-armature limbs, actual tiny props (laptop, cobwebs, signs). 12fps stepped animation with deliberate micro-jitter — never smooth. Tabletop set with practical desk-lamp key light, soft fill, slight macro DOF falloff. Aardman / Laika tactility. Cuts implied by stop-motion limitations — characters reset between actions.',
    keywords: ['claymation', 'stop-motion', 'tactile', 'miniature', 'Aardman', 'stepped'],
    bestFor: 'Quirky character shorts, brand mascots, whimsical product narratives, comedic skits.',
    sourceExamples: [
      'Hyperrealistic miniature diorama, stop-motion animation, handcrafted tactile materials — real fabric, clay, wire armatures, actual tiny props',
      'His clay head is in cross-section — one half of his skull open like a hinged lid',
      'a real tiny spider has built a web between his ear and his shoulder',
    ],
    featured: true,
  },
  {
    id: 'stylized-3d-pixar',
    label: 'Stylized 3D',
    category: 'Animation',
    desc: 'Pixar/DreamWorks-grade CG: subsurface skin, soft shadows, expressive eyes',
    bibleHint:
      'Modern Pixar/DreamWorks-grade stylized 3D CG. Slightly exaggerated proportions, oversized expressive eyes with full subsurface scattering on skin. Soft GI lighting with warm key, cool bounce. Cinematic depth-of-field on close-ups. Materials read as "designed" — slightly polished, subtly stylized rather than photoreal. Animation principles fully respected: anticipation, follow-through, secondary motion in cloth and hair.',
    keywords: ['3D CG', 'stylized', 'Pixar', 'subsurface', 'expressive', 'animated feature'],
    bestFor: 'Brand mascots, animated trailers, kids and family content, character-driven stories.',
    sourceExamples: [
      'Stylized 3D — must-try animation styles',
      'Cinematic 3D CGI Female Warrior Action Scene',
      '3D Animated Boy Building Lego',
    ],
  },
  {
    id: 'critter-meme-animation',
    label: 'Critter Meme Animation',
    category: 'Animation',
    desc: 'Animal heist-comedy CG: hamster cookie thief energy, tilt-shift charm',
    bibleHint:
      'Animal-character comedy CG with miniature-set energy. Slightly tilt-shift macro feel, hyper-cute proportions, large heads on small bodies, expressive whiskers and ears. Bright kitchen / household lighting with practical lamps. Fast cuts in the heist beats, slow lingering reactions. Mid-fi sound design with squeaks and footsteps emphasized. Plot beats follow meme structure: setup → escalation → punchline freeze.',
    keywords: ['critter', 'hamster', 'heist', 'comedy CG', 'tilt-shift', 'meme'],
    bestFor: 'Pet brands, viral comedy shorts, kids-channel inserts, mascot storytelling.',
    sourceExamples: [
      'The Great Cookie Heist: Hamster Animation',
      'Orange Cat Ninja Heist',
      'Forbidden City Cat Satire',
    ],
  },

  // ─── Drama / Web Series ─────────────────────────────────────────────────────
  {
    id: 'chinese-mini-drama',
    label: 'Chinese Mini-Drama',
    category: 'Drama',
    desc: 'Vertical 9:16, fast-cut emotional rainstorm, hyper-saturated melodrama',
    bibleHint:
      'Chinese vertical mini-drama (短剧 / 爽剧) aesthetic. 9:16 portrait composition, hyper-saturated filter, extreme facial close-ups, dramatic emotional range. Fast-cut rhythm — average shot length under 1.5 seconds. Heavy practical rain on every confrontation, wet hair and red-rimmed eyes. Lip-sync dialogue beats explicitly cued. Cliff-hanger turn at second 7-8, reveal at 12-15.',
    keywords: ['mini-drama', 'vertical 9:16', 'fast cut', 'melodrama', 'rain', 'CEO drama'],
    bestFor: 'Short-form vertical episodes, viral romance reels, rich-tycoon reversal hooks.',
    sourceExamples: [
      'Popular Chinese rich-tycoon (爽剧/Satisfying Drama) (Viral CEO Drama), vertical composition',
      'Popular Chinese web drama style (Mini-Drama Style), extreme fast-cut rhythm',
      'Male lead suddenly smirks and tears the divorce paper',
    ],
    featured: true,
  },
  {
    id: 'gala-stage-talk-show',
    label: 'Gala Stage Talk Show',
    category: 'Drama',
    desc: 'Chinese New Year Gala vibe: red-gold LED, period costume × modern punchline',
    bibleHint:
      'Chinese New Year Gala stage-performance aesthetic. Bright red-and-gold LED backdrop, theatrical key lighting, two-shot couch staging. Period-accurate costuming (Qing Dynasty court robes, silk, embroidery, headwear) intentionally clashed with one modern object — a Bluetooth earbud, a tablet, plastic bubble tea. Confetti fall on the punchline. Sketch-style editing rhythm with audience-reaction sound design.',
    keywords: ['gala', 'stage', 'period costume', 'modern clash', 'sketch', 'comedy'],
    bestFor: 'Cultural skits, holiday-themed brand films, satirical sketches, gala-style openers.',
    sourceExamples: [
      'Chinese New Year Gala Style: Zhen Huan & Hu Fei Show',
      'Museum-grade Qing Dynasty court attire (silk, fine embroidery, heavy headwear)',
      'Core contrast: Formal Qing court protocol × Relaxing workplace/sketch performer attitude',
    ],
  },
  {
    id: 'vampire-alley-noir',
    label: 'Vampire Alley Noir',
    category: 'Genre',
    desc: 'Gothic urban noir: rain-soaked alley, blood-red rim, slow-mo combat',
    bibleHint:
      'Gothic urban-noir vampire aesthetic. Rain-soaked alley with steam rising from grates, single sodium-vapor practical at the far end. Deep crushed blacks, blood-red rim light on subjects, cool teal in the shadows. Long coats, slow-motion combat at 96fps for hero beats, 1/250 staccato shutter on impacts. Anamorphic horizontal flares from any light source. Diegetic-only audio: rain, breath, footfall, fabric.',
    keywords: ['vampire', 'noir', 'rain', 'alley', 'blood-red', 'anamorphic'],
    bestFor: 'Horror, urban fantasy, supernatural action, music videos with a dark edge.',
    sourceExamples: [
      'Cinematic vampire alley fight sequence',
      'Cyberpunk Rooftop Chase Cinematic Prompt',
      'Suspenseful Alleyway Scene',
    ],
  },

  // ─── Genre ──────────────────────────────────────────────────────────────────
  {
    id: 'cyberpunk-neon-rain',
    label: 'Cyberpunk Neon Rain',
    category: 'Genre',
    desc: 'Volumetric neon haze, holographic UI, perpetual rain on reflective metal',
    bibleHint:
      'Dense atmospheric haze lit by volumetric magenta, cyan, and electric green neon. Holographic AR/UI elements drift into the scene. Perpetual rain on reflective metal and wet streets. Low-angle wide shots of towering bilingual signage (Japanese kanji + English). Hard rim light on subjects, deep crushed shadows. Slow-motion at 48fps with crisp shutter. 35mm anamorphic with horizontal blue flares.',
    keywords: ['cyberpunk', 'neon', 'volumetric', 'holographic', 'rain', 'Tokyo'],
    bestFor: 'Sci-fi narratives, gaming-adjacent hype, futuristic product launches, music videos.',
    sourceExamples: [
      'Neon Tokyo Night Rain Walk',
      'Cyberpunk Cybernetic Fighter Combat',
      'Cyberpunk Game Trailer Script',
    ],
    featured: true,
  },
  {
    id: 'sky-zipper-megalophobia',
    label: 'Megalophobia Surreal',
    category: 'Experimental',
    desc: 'Reality-tear surrealism: God-hands, sky as fabric, world-in-a-jar reveals',
    bibleHint:
      'Surrealism with a megalophobia edge — Hollywood-grade special-effects realism applied to impossible scale. Begin with an absolutely normal photographic establishing shot, then introduce ONE colossal element (a sky-spanning zipper, a giant translucent hand, a building-sized eye). Lighting must remain physically motivated; shadows from the giant element must be cast on the everyday world. Pull-back final reveal recontextualises the entire scene as a miniature inside something larger.',
    keywords: ['surreal', 'megalophobia', 'scale shock', 'reveal', 'epic VFX', 'twist'],
    bestFor: 'Title sequences, conceptual openers, brand films that need a single jaw-drop moment.',
    sourceExamples: [
      'Surrealism, megalophobia, epic visual spectacle, Hollywood special effects quality',
      'a giant, silver metallic gleam appears in the sky—it\'s a "zipper" spanning across the horizon',
      'our entire world (city/wheat field) is actually just a glass miniature landscape ball',
    ],
  },
  {
    id: 'mecha-transformation',
    label: 'Mecha Transformation',
    category: 'Genre',
    desc: 'Industrial-grade mech reassembly with weighty metal physics and dust',
    bibleHint:
      'Hyperrealistic, cinematic mech-transformation aesthetic. Vehicle or aircraft restructures into a giant metal robot through visible mechanical detail — wings folding, fuselage panels sliding, hydraulic extensions, gears engaging, armor plates locking. Weighty industrial physics: each piece has mass, inertia, and impact. Sparks, smoke, and asphalt debris on contact. Dynamic lighting as plates rotate. Live-broadcast handheld feel composited with IMAX-level VFX detail.',
    keywords: ['mecha', 'transformer', 'industrial', 'metal physics', 'restructure', 'VFX'],
    bestFor: 'Sci-fi product reveals, gaming trailers, mech-themed narratives, hype reels.',
    sourceExamples: [
      'wings fold and disintegrate, fuselage panels slide and unfold, complex metal parts are precisely assembled',
      'Sci-Fi Train Transformation',
      'Dragon Transformer School Bus Transformation',
    ],
  },
  {
    id: 'post-apocalyptic-survival',
    label: 'Post-Apocalyptic Survival',
    category: 'Genre',
    desc: 'Wasteland scavenger: dust storms, rust, bleach-bypass, handheld grit',
    bibleHint:
      'Post-apocalyptic wasteland aesthetic. Bleach-bypass desaturated grade with crushed blacks and silvery highlights. Iron-oxide rust and dust in every frame, blowing particulates lit by hard side-light. Tight shoulder-mount handheld with reactive reframing, fast whip-pans during chases. Practical fire and sparks for warmth accents against gray-blue ambient. Shredded fabric, dented metal, weathered skin.',
    keywords: ['post-apocalyptic', 'wasteland', 'bleach-bypass', 'rust', 'handheld', 'survival'],
    bestFor: 'Sci-fi survival, gritty action, dystopian narratives, gaming-adjacent trailers.',
    sourceExamples: [
      'Post-Apocalyptic Survival Evasion',
      'Neon Wasteland Scavenger Storm',
      'Wasteland Factory Chase',
    ],
  },

  // ─── Social / UGC ───────────────────────────────────────────────────────────
  {
    id: 'ugc-bathroom-vlog',
    label: 'UGC Bathroom Vlog',
    category: 'Social',
    desc: 'Smartphone selfie energy: ring-light, casual delivery, product try-on',
    bibleHint:
      'UGC smartphone-vlog aesthetic. Front-facing phone camera held at slight angle, ring-light catchlight in the eyes, slightly compressed sound from the built-in mic. Bathroom or bedroom-mirror setting, mid-shot framing from the chest up. Casual delivery — "hey guys", small laughs, hand gestures with product close to camera. Natural daylight or tungsten-tinged bathroom lighting. Subtle handheld breathing.',
    keywords: ['UGC', 'smartphone', 'ring light', 'product try-on', 'casual', 'creator'],
    bestFor: 'DTC brand ads, beauty/skincare reviews, lifestyle product hooks, creator-style ads.',
    sourceExamples: [
      'engaging ugc ad video of a young white woman in her bathroom talking about how she uses the reset undereye patches',
      'UGC smartphone video style. ___ (person) recording themselves in ___ (daily place)',
      'Slight handheld camera movement',
    ],
  },
  {
    id: 'kpop-beat-sync-dance',
    label: 'K-Pop Beat-Sync Dance',
    category: 'Social',
    desc: 'Choreo-locked outfit changes, beat-cut transitions, hyper-stylized lighting',
    bibleHint:
      'K-Pop music-video choreography aesthetic. Beat-locked editing — every cut on the downbeat. Outfit changes timed to the bridge, multi-color LED backdrops or neon-lit alleys. Camera moves orbit the performer at synchronized speed; whip-pans and snap-zooms on accents. Mix of fisheye wide group shots and crisp 50mm member close-ups. Punchy contrast, slight chroma boost on costumes.',
    keywords: ['K-pop', 'dance', 'beat sync', 'choreography', 'outfit change', 'music video'],
    bestFor: 'Music videos, dance challenges, fashion-brand reveals, choreo-driven shorts.',
    sourceExamples: [
      'Viral K-pop Dance Choreography',
      'Beat-Synced Outfit Transformation Dance',
      'Hyper-Dynamic Urban Streetwear Video Prompt',
    ],
  },

  // ─── Cinematic — additional auteur slots ────────────────────────────────────
  {
    id: 'streetwear-lookbook',
    label: 'Streetwear Lookbook',
    category: 'Commercial',
    desc: 'Hyper-dynamic fashion: contrast lighting, hero strut, quick wardrobe cuts',
    bibleHint:
      'Hyper-dynamic urban streetwear aesthetic. High-contrast lighting against concrete or neon-painted walls. Tracking shots that match the model\'s walking cadence, low-angle hero strut, quick-cut wardrobe changes on the beat. Punchy desaturated grade with one accent color matching the garment. Slight Dutch tilt on attitude beats; medium-format compression on the wide. Background extras blurred, subject sharp.',
    keywords: ['streetwear', 'fashion', 'lookbook', 'urban', 'attitude', 'wardrobe'],
    bestFor: 'Fashion drops, sneaker reveals, lifestyle brand storytelling, lookbook content.',
    sourceExamples: [
      'Hyper-Dynamic Urban Streetwear Video Prompt',
      'Fashion Wardrobe Summer Lookbook',
      'Poster-to-Video Fashion Ad',
    ],
  },
  {
    id: 'eighties-retro-aesthetic',
    label: '1980s Retro',
    category: 'Cinematic',
    desc: 'Sun-faded VHS warmth, montage editing, era-accurate wardrobe and decor',
    bibleHint:
      '1980s lifestyle-montage aesthetic. Warm Kodachrome-faded palette, gentle halation around highlights, soft 35mm grain. Era-accurate wardrobe (high-waist denim, oversized blazers, neon accents) and set dressing (CRT TVs, vinyl players, brass lamps). Locked-off mids and slow zoom moves common to the period. Synth-pad-implied pacing — montage cuts every 2-3 seconds. Slight VHS-tape edge softness without going full lo-fi.',
    keywords: ['1980s', 'retro', 'Kodachrome', 'montage', 'synthwave', 'lifestyle'],
    bestFor: 'Period brand films, nostalgia pieces, music videos, retro product launches.',
    sourceExamples: [
      '1980s Retro Lifestyle Montage',
      '1980s Retro Aesthetic Video Prompt',
      'Kodachrome warmth, halation on window highlight',
    ],
  },
  {
    id: 'open-world-rpg',
    label: 'Open-World RPG',
    category: 'Genre',
    desc: 'Game-trailer cinematic: dynamic UI cards, quest beats, cinematic combat',
    bibleHint:
      'Open-world RPG cinematic-trailer aesthetic. Begin with an environmental establishing dolly that shows world scale, then push into a character beat. Dynamic on-screen UI elements appear briefly — quest names, skill cards, damage numbers — composited with subtle depth-of-field. Skill-tree-style cuts with rune flourishes. Slight saturated boost on magical effects. Combat captured in 60fps with shutter angle held tight.',
    keywords: ['RPG', 'game trailer', 'fantasy', 'UI overlay', 'quest', 'skill card'],
    bestFor: 'Game-adjacent content, fantasy narrative, brand campaigns with quest framing.',
    sourceExamples: [
      'Open-World RPG Grocery Store Quest Prompt',
      'Game UI Skill Selection Animation',
      'Action Game Combat Sequence',
    ],
  },
  {
    id: 'troll-fantasy-fairytale',
    label: 'Fairytale Fantasy',
    category: 'Cinematic',
    desc: 'Storybook woodland: golden god-rays, magical creatures, painterly composition',
    bibleHint:
      'Storybook fairytale fantasy aesthetic. Golden volumetric god-rays slicing through ancient forest canopy, soft moss textures, dewdrops catching light. Painterly composition with leading-line branches framing the subject. Warm honey highlights, deep emerald shadows, occasional bioluminescent magical accent. Slow Steadicam push at walking pace, creature reveals come from behind foreground foliage parallax.',
    keywords: ['fairytale', 'fantasy', 'forest', 'god rays', 'magical creatures', 'painterly'],
    bestFor: 'Family fantasy narratives, brand-storybook campaigns, magical product reveals.',
    sourceExamples: [
      'Troll Finding Flower Cinematic Video',
      'Epic Fantasy Giant Encounter',
      'Magical Academy Storyboard Sequence',
    ],
  },
]

export function getVideoStyle(id: string): VideoStyle | undefined {
  return VIDEO_STYLES.find((s) => s.id === id)
}

export function videoStylesByCategory(): Record<VideoStyleCategory, VideoStyle[]> {
  const map = {} as Record<VideoStyleCategory, VideoStyle[]>
  for (const cat of VIDEO_STYLE_CATEGORIES) map[cat] = []
  for (const s of VIDEO_STYLES) map[s.category].push(s)
  return map
}

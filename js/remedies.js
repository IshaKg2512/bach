/**
 * remedies.js
 * Comprehensive database of the 38 Bach Flower Remedies and the multi-modal recommendation engine.
 */

// 7 main emotional groups
const REMEDY_GROUPS = {
  FEAR: {
    name: "Fear",
    description: "For resolving fears, anxiety, panic, or over-worry for others.",
    color: "var(--group-fear)"
  },
  UNCERTAINTY: {
    name: "Uncertainty",
    description: "For building confidence, decisiveness, hope, and clear direction.",
    color: "var(--group-uncertainty)"
  },
  INSUFFICIENT_INTEREST: {
    name: "Insufficient Interest in Present Circumstances",
    description: "For bringing focus, joy, presence, and motivation to the here and now.",
    color: "var(--group-interest)"
  },
  LONELINESS: {
    name: "Loneliness",
    description: "For encouraging patience, balanced self-reliance, and empathetic connection.",
    color: "var(--group-loneliness)"
  },
  OVER_SENSITIVITY: {
    name: "Over-Sensitivity to Influences & Ideas",
    description: "For protecting boundaries, embracing change, and acting with authentic peace.",
    color: "var(--group-sensitivity)"
  },
  DESPONDENCY_DESPAIR: {
    name: "Despondency or Despair",
    description: "For healing grief, letting go of guilt, overcoming exhaustion, and restoring self-worth.",
    color: "var(--group-despondency)"
  },
  OVER_CARE: {
    name: "Over-Care for the Welfare of Others",
    description: "For inspiring tolerant, flexible, respectful, and selfless love.",
    color: "var(--group-overcare)"
  }
};

// 38 remedies details
const BACH_REMEDIES = [
  // FEAR GROUP
  {
    id: "aspen",
    name: "Aspen",
    group: "FEAR",
    catchphrase: "Vague, inexplicable anxiety and nameless fears",
    description: "For those who experience sudden, groundless fears or apprehension without any specific, tangible cause. It brings a sense of inner security, fearlessness, and peaceful anticipation of new experiences.",
    keywords: ["anxiety", "foreboding", "dread", "uneasy", "haunted", "nightmare", "nameless fear", "jitters", "spooked", "paranoid", "vague fear", "nervousness"],
    expressionWeights: { fearful: 0.9, sad: 0.3, neutral: 0.1, angry: 0.0, happy: 0.0, surprised: 0.4 }
  },
  {
    id: "cherry_plum",
    name: "Cherry Plum",
    group: "FEAR",
    catchphrase: "Fear of losing mental control or snapping",
    description: "For moments of extreme stress when you feel on the verge of a breakdown, or fear losing your mind, temper, or self-control. It helps restore calm sanity, mental clarity, and cool-headedness.",
    keywords: ["snapping", "losing control", "breakdown", "temper", "hysterical", "desperate", "suicidal thoughts", "brink", "rage", "exploding", "losing it", "out of control"],
    expressionWeights: { fearful: 0.8, angry: 0.7, sad: 0.4, surprised: 0.5, happy: 0.0, neutral: 0.0 }
  },
  {
    id: "mimulus",
    name: "Mimulus",
    group: "FEAR",
    catchphrase: "Fear of known, specific things or shyness",
    description: "For everyday, identifiable fears: illness, spiders, poverty, public speaking, heights, or dark. It also supports shy, quiet people, helping them find courage, humor, and a quiet boldness.",
    keywords: ["scared of", "phobia", "spider", "heights", "illness", "death", "lonely", "shy", "timid", "nervous", "stage fright", "fear of public", "bashful", "blushing"],
    expressionWeights: { fearful: 0.9, sad: 0.2, neutral: 0.2, surprised: 0.3, happy: 0.0, angry: 0.0 }
  },
  {
    id: "red_chestnut",
    name: "Red Chestnut",
    group: "FEAR",
    catchphrase: "Over-concern and anxiety for the safety of loved ones",
    description: "For those who worry excessively, almost obsessively, about the well-being and safety of their friends or family, always anticipating the worst. It brings the ability to project calm, positive security to others.",
    keywords: ["worry about my family", "worry about children", "paranoid for my kids", "anxious for others", "protective", "safety of", "accident", "something bad will happen to them"],
    expressionWeights: { sad: 0.6, fearful: 0.7, neutral: 0.2, angry: 0.0, happy: 0.0, surprised: 0.2 }
  },
  {
    id: "rock_rose",
    name: "Rock Rose",
    group: "FEAR",
    catchphrase: "Terror, panic, and acute, paralyzing fright",
    description: "For cases of sudden emergencies, accidents, or sudden intense illness where terror, deep panic, or extreme fright paralyzes the mind. It instills immense courage, presence of mind, and heroic calmness.",
    keywords: ["terror", "panic", "terrified", "petrified", "paralyzed with fear", "nightmare", "horror", "shocked", "extreme fright", "scared to death"],
    expressionWeights: { fearful: 1.0, surprised: 0.8, angry: 0.0, sad: 0.2, happy: 0.0, neutral: 0.0 }
  },

  // UNCERTAINTY GROUP
  {
    id: "cerato",
    name: "Cerato",
    group: "UNCERTAINTY",
    catchphrase: "Doubting your own choices; seeking constant advice",
    description: "For those who have plenty of wisdom and intuition but constantly doubt their own judgment, asking others for validation and second opinions. It helps restore trust in your inner voice.",
    keywords: ["second guess", "doubt my decision", "unsure what to do", "should i", "ask everyone", "validation", "seeking advice", "unsure of myself", "confused"],
    expressionWeights: { neutral: 0.5, sad: 0.4, fearful: 0.3, surprised: 0.2, happy: 0.0, angry: 0.0 }
  },
  {
    id: "gentian",
    name: "Gentian",
    group: "UNCERTAINTY",
    catchphrase: "Discouragement and despondency after a known setback",
    description: "For feeling downcast, pessimistic, and disheartened when things go wrong or progress is stalled (e.g. failing a test or job interview). It builds resilience, encouragement, and a hopeful outlook.",
    keywords: ["discouraged", "setback", "pessimistic", "failed", "disappointed", "give up", "demotivated", "unfortunate", "downcast", "bummed"],
    expressionWeights: { sad: 0.8, neutral: 0.3, fearful: 0.1, angry: 0.2, happy: 0.0, surprised: 0.0 }
  },
  {
    id: "gorse",
    name: "Gorse",
    group: "UNCERTAINTY",
    catchphrase: "Absolute hopelessness and defeatist attitude",
    description: "For those who have lost all hope, feeling that nothing can be done to improve their situation, and only try solutions to please others. It sparks optimism, a ray of hope, and renewed spiritual strength.",
    keywords: ["hopeless", "despair", "no hope", "what's the use", "pointless", "doomed", "broken", "given up hope", "terminal", "cured", "helpless"],
    expressionWeights: { sad: 1.0, neutral: 0.2, fearful: 0.2, angry: 0.1, happy: 0.0, surprised: 0.0 }
  },
  {
    id: "hornbeam",
    name: "Hornbeam",
    group: "UNCERTAINTY",
    catchphrase: "Mental weariness; procrastination and Monday-morning fatigue",
    description: "For mental fatigue, feeling sluggish, and tired at the mere thought of starting the day's tasks, though you find energy once you actually begin. It acts as a mental tonic, bringing freshness, enthusiasm, and vitality.",
    keywords: ["sluggish", "procrastinate", "tired thinking about it", "monday morning", "burnout", "lazy", "no motivation", "drag myself", "dread work", "boredom"],
    expressionWeights: { neutral: 0.7, sad: 0.5, happy: 0.0, angry: 0.0, fearful: 0.1, surprised: 0.0 }
  },
  {
    id: "scleranthus",
    name: "Scleranthus",
    group: "UNCERTAINTY",
    catchphrase: "Indecision between two choices; mood swings",
    description: "For people who struggle to choose between two alternatives, wavering constantly, and also suffer from sudden mood swings or motion sickness. It helps establish emotional balance, clarity, and decisive focus.",
    keywords: ["torn between", "indecisive", "undecided", "mood swings", "back and forth", "cannot choose", "wavering", "unstable", "fickle"],
    expressionWeights: { neutral: 0.6, sad: 0.3, surprised: 0.3, fearful: 0.2, angry: 0.1, happy: 0.1 }
  },
  {
    id: "wild_oat",
    name: "Wild Oat",
    group: "UNCERTAINTY",
    catchphrase: "Uncertainty regarding one's true vocation or path in life",
    description: "For highly ambitious, talented people who feel unsatisfied and lost because they don't know which career or life path to commit to, drifting from one thing to another. It brings clear vision, purpose, and stable direction.",
    keywords: ["career path", "lost in life", "vocation", "purpose", "drifting", "unsatisfied", "aimless", "what should i do with my life", "restless"],
    expressionWeights: { neutral: 0.7, sad: 0.4, surprised: 0.2, happy: 0.0, fearful: 0.1, angry: 0.0 }
  },

  // INSUFFICIENT INTEREST GROUP
  {
    id: "chestnut_bud",
    name: "Chestnut Bud",
    group: "INSUFFICIENT_INTEREST",
    catchphrase: "Repeating the same mistakes; failing to learn",
    description: "For those who repeat the same life mistakes over and over, failing to learn from their own experiences or observations. It enables keen awareness, learning, and mindful progress.",
    keywords: ["same mistake", "haven't learned", "never learn", "repeat patterns", "deja vu", "oblivious", "forgetful", "impulsive action", "careless"],
    expressionWeights: { neutral: 0.6, surprised: 0.4, happy: 0.1, sad: 0.2, fearful: 0.1, angry: 0.1 }
  },
  {
    id: "clematis",
    name: "Clematis",
    group: "INSUFFICIENT_INTEREST",
    catchphrase: "Daydreaming, spacing out, and lack of focus",
    description: "For dreamers who live in their thoughts, fantasizing about the future rather than engaging in the present, often looking sleepy, unfocused, or clumsy. It grounds you, bringing attention, focus, and realistic creativity.",
    keywords: ["daydream", "spaced out", "inattentive", "clumsy", "sleepy", "lost in thoughts", "zoning out", "distracted", "head in the clouds", "fantasy"],
    expressionWeights: { neutral: 0.8, sad: 0.2, happy: 0.1, surprised: 0.1, fearful: 0.0, angry: 0.0 }
  },
  {
    id: "honeysuckle",
    name: "Honeysuckle",
    group: "INSUFFICIENT_INTEREST",
    catchphrase: "Dwelling in the past; nostalgia and homesickness",
    description: "For those whose minds are constantly locked in the past—reliving lost glory, grieving lost opportunities, or struggling with homesickness and nostalgia. It helps you carry forward memories while living joyfully in the present.",
    keywords: ["nostalgia", "homesick", "good old days", "regret", "past", "used to be", "memories", "mourning", "back then", "wish i could go back"],
    expressionWeights: { sad: 0.7, neutral: 0.4, happy: 0.1, fearful: 0.0, angry: 0.0, surprised: 0.1 }
  },
  {
    id: "mustard",
    name: "Mustard",
    group: "INSUFFICIENT_INTEREST",
    catchphrase: "Sudden, heavy gloom and depression with no known cause",
    description: "For a dark cloud of gloom, sadness, or cold melancholy that descends suddenly and lifts just as mysteriously, without any logical explanation. It brings back inner light, joy, and emotional stability.",
    keywords: ["dark cloud", "depressed for no reason", "melancholy", "gloom", "sad for no reason", "sudden sadness", "heavy heart", "unhappy"],
    expressionWeights: { sad: 0.9, neutral: 0.2, fearful: 0.1, angry: 0.0, happy: 0.0, surprised: 0.0 }
  },
  {
    id: "olive",
    name: "Olive",
    group: "INSUFFICIENT_INTEREST",
    catchphrase: "Complete mental and physical exhaustion",
    description: "For those who are totally exhausted, drained of all strength and vitality after a long period of intense strain, illness, or studying. It restores energy, strength, and inner reserve.",
    keywords: ["exhausted", "tired out", "no energy", "drained", "fatigued", "weary", "sleepy", "spent", "burnt out", "overworked", "weakness"],
    expressionWeights: { sad: 0.6, neutral: 0.7, fearful: 0.1, angry: 0.0, happy: 0.0, surprised: 0.0 }
  },
  {
    id: "white_chestnut",
    name: "White Chestnut",
    group: "INSUFFICIENT_INTEREST",
    catchphrase: "Repetitive, unwanted thoughts and mental chatter",
    description: "For a mind that is constantly buzzing with unwanted, circular, repetitive thoughts, inner arguments, and worries that keep you awake at night. It brings mental peace, tranquility, and structured focus.",
    keywords: ["can't sleep", "mind is racing", "repetitive thoughts", "buzzing head", "overthinking", "worrying thoughts", "mental chatter", "obsession", "circulating ideas"],
    expressionWeights: { neutral: 0.6, sad: 0.4, fearful: 0.3, angry: 0.2, happy: 0.0, surprised: 0.2 }
  },
  {
    id: "wild_rose",
    name: "Wild Rose",
    group: "INSUFFICIENT_INTEREST",
    catchphrase: "Apathy, resignation, and lack of interest in life",
    description: "For those who have quietly resigned themselves to a dull, unhappy, or uninspiring job, relationship, or illness, making no effort to change it. It awakens ambition, vitality, interest, and active joy.",
    keywords: ["apathy", "resigned", "what's the point", "don't care", "indifferent", "lethargic", "passive", "unmotivated", "numb", "whatever"],
    expressionWeights: { sad: 0.8, neutral: 0.5, happy: 0.0, fearful: 0.1, angry: 0.0, surprised: 0.0 }
  },

  // LONELINESS GROUP
  {
    id: "heather",
    name: "Heather",
    group: "LONELINESS",
    catchphrase: "Self-centeredness; excessive talkativeness and need for attention",
    description: "For people who are obsessed with talking about their own problems and health, monopolizing conversations because they hate being alone, often pushing others away. It creates empathetic listeners who enjoy true mutual connection.",
    keywords: ["talk about myself", "need an audience", "hate being alone", "lonely", "talkative", "oversharing", "self-absorbed", "center of attention"],
    expressionWeights: { neutral: 0.4, happy: 0.3, surprised: 0.2, sad: 0.2, angry: 0.0, fearful: 0.0 }
  },
  {
    id: "impatiens",
    name: "Impatiens",
    group: "LONELINESS",
    catchphrase: "Impatience, irritability, and rushing others",
    description: "For people who think and act quickly, feeling intensely frustrated and irritable with anyone who is slower, preferring to work alone. It brings patience, understanding, gentle consideration, and relaxation.",
    keywords: ["impatient", "frustrated by slow", "rushing", "irritated", "hurry", "agitated", "restless", "fast paced", "slowpoke", "fidgety"],
    expressionWeights: { angry: 0.8, fearful: 0.2, neutral: 0.2, surprised: 0.3, happy: 0.0, sad: 0.1 }
  },
  {
    id: "water_violet",
    name: "Water Violet",
    group: "LONELINESS",
    catchphrase: "Aloofness, quiet reserve, pride, and isolation",
    description: "For talented, gentle, self-reliant people who are quiet and reserved, but their aloofness can make them appear proud, cold, and isolated from others. It helps open warm, compassionate bonds while preserving dignity.",
    keywords: ["aloof", "private person", "reserved", "isolated", "proud", "distant", "prefer my own company", "independent", "withdrawn"],
    expressionWeights: { neutral: 0.8, sad: 0.3, happy: 0.0, fearful: 0.0, angry: 0.0, surprised: 0.0 }
  },

  // OVER-SENSITIVITY GROUP
  {
    id: "agrimony",
    name: "Agrimony",
    group: "OVER_SENSITIVITY",
    catchphrase: "Hiding worries and distress behind a cheerful mask",
    description: "For those who hide their inner anxieties, worries, and pain behind a humorous, cheerful facade, often turning to substances or endless activities to avoid conflict or face their feelings. It brings true inner peace and honest self-acceptance.",
    keywords: ["cheerful mask", "hiding pain", "smiling through tears", "brave face", "pretending", "avoid conflict", "jolly", "fake smile", "cover up", "distressed inside"],
    expressionWeights: { happy: 0.7, neutral: 0.4, sad: 0.5, fearful: 0.2, surprised: 0.1, angry: 0.0 }
  },
  {
    id: "centaury",
    name: "Centaury",
    group: "OVER_SENSITIVITY",
    catchphrase: "Inability to say 'no'; weak will and people-pleasing",
    description: "For gentle, subservient people who are so eager to please others that they cannot say 'no', allowing themselves to be taken advantage of or bullied. It strengthens your will, helping you set firm boundaries.",
    keywords: ["can't say no", "people pleaser", "doormat", "servant", "taken advantage of", "please everyone", "submissive", "weak willed", "assertive"],
    expressionWeights: { sad: 0.5, neutral: 0.5, fearful: 0.3, happy: 0.1, angry: 0.0, surprised: 0.1 }
  },
  {
    id: "holly",
    name: "Holly",
    group: "OVER_SENSITIVITY",
    catchphrase: "Anger, jealousy, suspicion, and aggressive thoughts",
    description: "For sudden, intense negative emotions like jealousy, envy, suspicion, hatred, or thoughts of revenge. It opens the heart, paving the way for generous love, inner harmony, and understanding.",
    keywords: ["jealous", "envy", "suspicious", "angry at", "revenge", "hatred", "spiteful", "temper", "resent", "aggression", "hateful"],
    expressionWeights: { angry: 1.0, fearful: 0.2, sad: 0.2, neutral: 0.1, happy: 0.0, surprised: 0.1 }
  },
  {
    id: "walnut",
    name: "Walnut",
    group: "OVER_SENSITIVITY",
    catchphrase: "Protection during transitions; breaking old habits",
    description: "The 'link-breaker' remedy for major life changes (moving, new job, puberty, divorce) or breaking old habits and family influences. It protects your sensitivity from external pressures, letting you follow your path.",
    keywords: ["transition", "moving on", "new job", "puberty", "change", "breaking habits", "family pressure", "influence of others", "sensitive to environment"],
    expressionWeights: { neutral: 0.6, sad: 0.3, fearful: 0.3, surprised: 0.2, happy: 0.0, angry: 0.1 }
  },

  // DESPONDENCY OR DESPAIR GROUP
  {
    id: "crab_apple",
    name: "Crab Apple",
    group: "DESPONDENCY_DESPAIR",
    catchphrase: "Obsessive self-dislike, feeling unclean, or shame",
    description: "The cleansing remedy. For those who feel dirty, physically inadequate, ashamed of their looks or body, or obsess over minor details like cleanliness and order. It builds self-acceptance and inner purity.",
    keywords: ["unclean", "ugly", "shame", "dirty", "obsessive cleaning", "dislike my body", "detox", "imperfect", "blemish", "grossed out"],
    expressionWeights: { sad: 0.5, angry: 0.4, neutral: 0.5, fearful: 0.2, happy: 0.0, surprised: 0.1 }
  },
  {
    id: "elm",
    name: "Elm",
    group: "DESPONDENCY_DESPAIR",
    catchphrase: "Overwhelmed by temporary responsibilities",
    description: "For highly capable, responsible people who suddenly feel completely overwhelmed and inadequate under the weight of their duties (parents, leaders, teachers). It restores confidence, capability, and realistic balance.",
    keywords: ["overwhelmed", "inadequate", "too much work", "drowning in tasks", "responsibility", "cannot cope", "burden", "over-burdened"],
    expressionWeights: { sad: 0.6, neutral: 0.5, fearful: 0.4, angry: 0.1, happy: 0.0, surprised: 0.2 }
  },
  {
    id: "larch",
    name: "Larch",
    group: "DESPONDENCY_DESPAIR",
    catchphrase: "Lack of self-confidence; fear of failure",
    description: "For people who feel inferior to others and are convinced they will fail, so they never try or hold back their talents. It unlocks self-confidence, courage to try, and willingness to succeed.",
    keywords: ["no confidence", "afraid to fail", "inferior", "useless", "can't do it", "fail", "low self esteem", "others are better", "incompetent"],
    expressionWeights: { sad: 0.7, fearful: 0.5, neutral: 0.3, happy: 0.0, angry: 0.0, surprised: 0.0 }
  },
  {
    id: "oak",
    name: "Oak",
    group: "DESPONDENCY_DESPAIR",
    catchphrase: "The exhausted plodder who keeps pushing past their limit",
    description: "For brave, strong, reliable people who never give up, struggling on despite severe fatigue or illness, ignoring their body's screams for rest. It helps you recognize limits and find balanced energy.",
    keywords: ["keep pushing", "never give up", "plodding", "duty", "must work", "ignore pain", "stubborn worker", "responsible to a fault", "exhausted but continuing"],
    expressionWeights: { neutral: 0.7, sad: 0.5, angry: 0.3, happy: 0.0, fearful: 0.0, surprised: 0.0 }
  },
  {
    id: "pine",
    name: "Pine",
    group: "DESPONDENCY_DESPAIR",
    catchphrase: "Guilt, self-reproach, and blaming yourself for everything",
    description: "For carrying heavy guilt, blaming yourself for others' mistakes, and never feeling satisfied with your own achievements. It replaces self-criticism with self-forgiveness and realistic responsibility.",
    keywords: ["guilty", "my fault", "apologize", "blame myself", "sorry", "responsible for their mistake", "self-reproach", "unworthy"],
    expressionWeights: { sad: 0.8, fearful: 0.4, neutral: 0.3, angry: 0.0, happy: 0.0, surprised: 0.0 }
  },
  {
    id: "star_of_bethlehem",
    name: "Star of Bethlehem",
    group: "DESPONDENCY_DESPAIR",
    catchphrase: "Shock, trauma, grief, and emotional distress",
    description: "The comforter. For the after-effects of shock, physical trauma, grief, bad news, or a sudden loss, whether recent or long ago. It brings consolation, deep healing, and emotional comfort.",
    keywords: ["shock", "trauma", "grief", "mourning", "loss of", "accident", "bad news", "heartbroken", "distressed", "shattered", "devastated"],
    expressionWeights: { sad: 0.9, fearful: 0.5, surprised: 0.6, neutral: 0.2, happy: 0.0, angry: 0.0 }
  },
  {
    id: "sweet_chestnut",
    name: "Sweet Chestnut",
    group: "DESPONDENCY_DESPAIR",
    catchphrase: "Extreme mental anguish; limits of endurance",
    description: "For the absolute limits of human endurance, when the future seems like total, bleak darkness and the mental agony feels unbearable. It brings a ray of light, hope, and deep spiritual comfort.",
    keywords: ["unbearable pain", "dark night of the soul", "limits of endurance", "mental agony", "hopeless darkness", "bleak", "soul crushing", "despairing"],
    expressionWeights: { sad: 1.0, fearful: 0.6, neutral: 0.1, angry: 0.1, happy: 0.0, surprised: 0.1 }
  },
  {
    id: "willow",
    name: "Willow",
    group: "DESPONDENCY_DESPAIR",
    catchphrase: "Resentment, bitterness, and self-pity",
    description: "For feelings of bitterness, resentment, and self-pity ('poor me'). You feel life is unfair and blame others for your lack of luck, finding it hard to forgive. It restores optimism, gratitude, and responsibility.",
    keywords: ["unfair", "resent", "bitter", "poor me", "victim", "blame them", "unlucky", "begrudge", "grudge", "pity myself"],
    expressionWeights: { angry: 0.6, sad: 0.7, neutral: 0.4, fearful: 0.0, happy: 0.0, surprised: 0.0 }
  },

  // OVER-CARE GROUP
  {
    id: "beech",
    name: "Beech",
    group: "OVER_CARE",
    catchphrase: "Intolerance, critical nature, and judgment of others",
    description: "For those who are overly critical, judgmental, and intolerant of others' habits, mistakes, or mannerisms, finding themselves easily annoyed. It unlocks empathy, tolerance, and soft understanding.",
    keywords: ["critical", "intolerant", "annoyed by them", "judgmental", "irritates me", "pet peeve", "perfectionist", "complaining about others"],
    expressionWeights: { angry: 0.7, neutral: 0.4, sad: 0.2, fearful: 0.0, happy: 0.0, surprised: 0.1 }
  },
  {
    id: "chicory",
    name: "Chicory",
    group: "OVER_CARE",
    catchphrase: "Possessive, demanding, and self-centered love",
    description: "For those who are highly loving but become possessive, demanding, and manipulative, constantly expecting return of affection and attention from family. It inspires unconditional, selfless love and warm freedom.",
    keywords: ["possessive", "need appreciation", "demanding attention", "ungrateful family", "manipulative", "overprotective parent", "clingy"],
    expressionWeights: { sad: 0.5, angry: 0.4, neutral: 0.4, happy: 0.1, fearful: 0.1, surprised: 0.1 }
  },
  {
    id: "rock_water",
    name: "Rock Water",
    group: "OVER_CARE",
    catchphrase: "Self-repression, rigid high standards, and self-denial",
    description: "For people who set extremely high, strict, and rigid standards for their own lives, denying themselves joy or comfort to serve as an example to others. It instills flexibility, joy, and open-minded harmony.",
    keywords: ["rigid rules", "self discipline", "strict diet", "hard on myself", "perfectionism", "idealist", "principled", "refuse pleasure", "strict routine"],
    expressionWeights: { neutral: 0.7, sad: 0.3, angry: 0.3, fearful: 0.1, happy: 0.0, surprised: 0.0 }
  },
  {
    id: "vervain",
    name: "Vervain",
    group: "OVER_CARE",
    catchphrase: "Over-enthusiasm, fanaticism, and high nervous tension",
    description: "For people with strong principles who are so intensely enthusiastic about a cause that they burn themselves out trying to convert others, working with high nervous tension. It brings moderation, calm wisdom, and gentle tolerance.",
    keywords: ["convert others", "over enthusiastic", "cause", "passionate arguments", "highly strung", "hyperactive", "crusade", "cannot rest"],
    expressionWeights: { angry: 0.5, surprised: 0.4, neutral: 0.4, happy: 0.2, sad: 0.1, fearful: 0.1 }
  },
  {
    id: "vine",
    name: "Vine",
    group: "OVER_CARE",
    catchphrase: "Dominating, authoritative, and dictatorial attitude",
    description: "For very strong-willed, capable, and ambitious people who dominate and dictate terms to others, demanding strict obedience and overriding their wishes. It creates wise, loving, and supportive leaders.",
    keywords: ["dominate", "bossy", "commanding", "demanding obedience", "ruthless", "dictator", "override others", "strong willed", "must obey"],
    expressionWeights: { angry: 0.8, neutral: 0.5, sad: 0.1, fearful: 0.0, happy: 0.0, surprised: 0.1 }
  }
];

/**
 * Weighted Recommendation Engine
 * Computes scores for all 38 remedies based on text conversation history and facial expression probabilities.
 * 
 * @param {string} text - The concatenated user text conversation history.
 * @param {Object} faceExpressions - Object containing averages of facial expressions: { happy, sad, angry, fearful, surprised, neutral }
 * @param {boolean} hasWebcam - Whether webcam expression analysis is active.
 * @returns {Array} List of remedies with scores sorted in descending order.
 */
function calculateRecommendations(text, faceExpressions, hasWebcam = true) {
  const normalizedText = (text || "").toLowerCase();
  
  // Return structure
  return BACH_REMEDIES.map(remedy => {
    // 1. Text Keyword Scoring
    let keywordScore = 0;
    let matchCount = 0;
    const matchedKeywords = [];

    remedy.keywords.forEach(keyword => {
      // Create a regex to match the keyword as a word or partial match safely
      // Escape special characters in keyword
      const escapedKeyword = keyword.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const regex = new RegExp(`\\b${escapedKeyword}\\b|${escapedKeyword}`, 'gi');
      const matches = normalizedText.match(regex);
      if (matches) {
        matchCount += matches.length;
        matchedKeywords.push(keyword);
      }
    });

    // Score from keywords: exponential curve or simple linear caps
    // e.g., 1 match = 0.4, 2 matches = 0.7, 3+ matches = 1.0
    if (matchCount === 1) {
      keywordScore = 0.5;
    } else if (matchCount === 2) {
      keywordScore = 0.8;
    } else if (matchCount >= 3) {
      keywordScore = 1.0;
    }

    // 2. Facial Expression Scoring
    let faceScore = 0;
    if (hasWebcam && faceExpressions) {
      let weightSum = 0;
      let scoreSum = 0;
      
      // Calculate dot product between remedy expression weights and measured expressions
      Object.keys(remedy.expressionWeights).forEach(emotion => {
        const weight = remedy.expressionWeights[emotion];
        const probability = faceExpressions[emotion] || 0;
        
        scoreSum += weight * probability;
        weightSum += weight;
      });

      // Normalize face score to range [0, 1]
      faceScore = weightSum > 0 ? (scoreSum / weightSum) : 0;
    }

    // 3. Multi-Modal Fusion Score
    let finalScore = 0;
    let fusionExplanation = "";

    if (hasWebcam && faceExpressions && Object.keys(faceExpressions).length > 0) {
      // If we have both, apply 60% text, 40% face weights
      // However, if there are NO text keywords found, we can give a base score from face,
      // but if keywords ARE found, we boost it significantly.
      finalScore = (keywordScore * 0.6) + (faceScore * 0.4);
      
      if (keywordScore > 0 && faceScore > 0) {
        fusionExplanation = `Highly aligned: Both your described feelings ("${matchedKeywords.slice(0, 2).join(', ')}") and your facial expressions strongly reflect this remedy's focus.`;
      } else if (keywordScore > 0) {
        fusionExplanation = `Identified through conversation: Your description matched emotional cues like "${matchedKeywords.slice(0, 2).join(', ')}", even though your face remained composed.`;
      } else if (faceScore > 0.3) {
        fusionExplanation = `Captured via expressions: Our facial scanner detected micro-expressions of ${getDominantEmotions(faceExpressions)} which often signal this underlying state.`;
      } else {
        fusionExplanation = "Potential minor match based on general emotional profile matching.";
      }
    } else {
      // Fallback: 100% text-based
      finalScore = keywordScore;
      if (keywordScore > 0) {
        fusionExplanation = `Identified from conversation: Matches keywords like "${matchedKeywords.slice(0, 2).join(', ')}".`;
      } else {
        fusionExplanation = "Uncertain match; express more feelings in conversation to refine.";
      }
    }

    // Cap score at 100% and map to 0-100 range
    const matchPercentage = Math.round(finalScore * 100);

    return {
      ...remedy,
      matchPercentage,
      keywordScore,
      faceScore,
      matchedKeywords,
      fusionExplanation
    };
  })
  .filter(item => item.matchPercentage > 0) // Only return items with > 0% match
  .sort((a, b) => b.matchPercentage - a.matchPercentage);
}

// Utility to get dominant emotions for descriptions
function getDominantEmotions(faceExpressions) {
  return Object.entries(faceExpressions)
    .filter(([emotion]) => emotion !== "neutral")
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([emotion]) => emotion)
    .join(" and ");
}

// Export for browser usage
window.REMEDY_GROUPS = REMEDY_GROUPS;
window.BACH_REMEDIES = BACH_REMEDIES;
window.calculateRecommendations = calculateRecommendations;

export interface Tool {
  id: string;
  label: string;
  description: string;
  dedup: string;
  payload: string;
}

export interface DanceMove {
  name: string;
  description: string;
}

export interface EmotionCategory {
  name: string;
  emotions: string[];
}

export interface EmotionAlias {
  alias: string;
  resolves: string[];
}

export interface DecisionRule {
  trigger: string;
  action: string;
}

export const tools: Tool[] = [
  {
    id: "display_emotion",
    label: "Play Emotion",
    description: "Plays a pre-recorded physical emotion animation (head, antennas, body).",
    dedup: "4s",
    payload: '{"action_type":"display_emotion","emotion_type":"<id>"}',
  },
  {
    id: "dance",
    label: "Dance",
    description: "Queues a named or random head/body dance move. Non-blocking — Reachy can speak while dancing.",
    dedup: "25s",
    payload: '{"action_type":"dance","move":"random","repeat":1}',
  },
  {
    id: "stop_dance",
    label: "Stop Dance",
    description: "Immediately stops any currently playing dance move.",
    dedup: "5s",
    payload: '{"action_type":"stop_dance"}',
  },
  {
    id: "move_head",
    label: "Move Head",
    description: "Moves the head to a fixed angle in a given direction: left, right, up, down, or front (center).",
    dedup: "3s",
    payload: '{"action_type":"move_head","direction":"left"}',
  },
  {
    id: "head_tracking",
    label: "Head Tracking",
    description: "Toggles camera-based face tracking — the head follows detected faces in the frame.",
    dedup: "5s",
    payload: '{"action_type":"head_tracking","enabled":true}',
  },
  {
    id: "stop_emotion",
    label: "Stop Emotion",
    description: "Interrupts and stops any currently playing emotion animation.",
    dedup: "4s",
    payload: '{"action_type":"stop_emotion"}',
  },
];

export const dances: DanceMove[] = [
  { name: "simple_nod",          description: "Continuous up-and-down nodding" },
  { name: "head_tilt_roll",      description: "Side-to-side head roll (ear to shoulder)" },
  { name: "side_to_side_sway",   description: "Smooth side-to-side sway of the entire head" },
  { name: "dizzy_spin",          description: "Circular dizzy motion combining roll and pitch" },
  { name: "stumble_and_recover", description: "Simulated stumble and recovery with multi-axis movement" },
  { name: "interwoven_spirals",  description: "Complex spiral using three axes at different frequencies" },
  { name: "sharp_side_tilt",     description: "Sharp, quick side-to-side tilt via triangle waveform" },
  { name: "side_peekaboo",       description: "Multi-stage peekaboo — hiding and peeking to each side" },
  { name: "yeah_nod",            description: "Emphatic two-part yeah nod using transient motions" },
  { name: "uh_huh_tilt",         description: "Combined roll-and-pitch uh-huh agreement gesture" },
  { name: "neck_recoil",         description: "Quick transient backward recoil of the neck" },
  { name: "chin_lead",           description: "Forward chin-led motion combining translation and pitch" },
  { name: "groovy_sway_and_roll",description: "Side-to-side sway combined with corresponding roll" },
  { name: "chicken_peck",        description: "Sharp forward chicken-like pecking motion" },
  { name: "side_glance_flick",   description: "Quick glance to the side that holds, then snaps back" },
  { name: "polyrhythm_combo",    description: "3-beat sway + 2-beat nod for a polyrhythmic feel" },
  { name: "grid_snap",           description: "Robotic grid-snapping motion using square waveforms" },
  { name: "pendulum_swing",      description: "Simple smooth pendulum-like swing using roll" },
  { name: "jackson_square",      description: "Traces a rectangle via 5 points with sharp twitches at each checkpoint" },
];

export const emotionCategories: EmotionCategory[] = [
  {
    name: "Positive / Upbeat",
    emotions: ["cheerful1","enthusiastic1","enthusiastic2","grateful1","welcoming1","welcoming2","loving1","success1","success2","proud1","proud2","proud3","calming1","serenity1","relief1","relief2","yes1","come1"],
  },
  {
    name: "Curious / Thoughtful",
    emotions: ["curious1","inquiring1","inquiring2","inquiring3","thoughtful1","thoughtful2","attentive1","attentive2","helpful1","helpful2","understanding1","understanding2"],
  },
  {
    name: "Negative / Uncomfortable",
    emotions: ["sad1","sad2","downcast1","lonely1","anxiety1","uncomfortable1","fear1","scared1","confused1","lost1","uncertain1","shy1","boredom1","boredom2","indifferent1","resigned1"],
  },
  {
    name: "Energetic / Expressive",
    emotions: ["laughing1","laughing2","amazed1","surprised1","surprised2","electric1","no_excited1","go_away1"],
  },
  {
    name: "Tired / Low Energy",
    emotions: ["tired1","exhausted1","sleep1","dying1"],
  },
  {
    name: "Irritated / Negative Social",
    emotions: ["irritated1","irritated2","furious1","rage1","frustrated1","disgusted1","contempt1","displeased1","displeased2","impatient1","impatient2","reprimand1","reprimand2","reprimand3"],
  },
  {
    name: "Responses / Reactions",
    emotions: ["oops1","oops2","no1","yes_sad1","no_sad1","incomprehensible2"],
  },
];

export const emotionAliases: EmotionAlias[] = [
  { alias: "happy",     resolves: ["cheerful1","welcoming1","welcoming2","grateful1"] },
  { alias: "sad",       resolves: ["sad1","sad2","downcast1","lonely1"] },
  { alias: "angry",     resolves: ["rage1","furious1","irritated1","irritated2"] },
  { alias: "surprised", resolves: ["surprised1","surprised2","amazed1"] },
  { alias: "neutral",   resolves: ["attentive1","attentive2","serenity1"] },
  { alias: "thinking",  resolves: ["thoughtful1","thoughtful2","inquiring1"] },
  { alias: "sleepy",    resolves: ["sleep1","tired1","exhausted1"] },
  { alias: "loving",    resolves: ["loving1","calming1"] },
  { alias: "curious",   resolves: ["curious1","inquiring1","inquiring2","inquiring3"] },
];

export const decisionRules: DecisionRule[] = [
  { trigger: "User asks to dance / perform / groove",  action: "dance (random move)" },
  { trigger: "User asks to stop dancing",              action: "stop_dance" },
  { trigger: "User is tired / exhausted / drained",    action: "exhausted1 or tired1" },
  { trigger: "User is happy / excited",                action: "cheerful1 / enthusiastic1 / enthusiastic2" },
  { trigger: "User is sad / down",                     action: "sad1 / sad2 / downcast1" },
  { trigger: "User sounds anxious / stressed",         action: "anxiety1 / uncomfortable1" },
  { trigger: "Agent asks user a question",             action: "inquiring1 / inquiring2" },
  { trigger: "No clear physical behavior needed",      action: "— no action sent —" },
];

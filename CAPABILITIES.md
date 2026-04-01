# Reachy Mini — Agent Capabilities

All behaviors are triggered by Gemini calling `_publish_message` with a JSON payload. The backend routes each `action_type` to the corresponding tool on the robot.

---

## Tools

### 1. `display_emotion` — Play an emotion

Plays a pre-recorded physical emotion animation (head, antennas, body).

```json
{"action_type": "display_emotion", "emotion_type": "<emotion_id>"}
```

**Dedup window:** 4 seconds (same emotion won't re-fire within 4s)

---

### 2. `dance` — Play a dance move

Queues a named (or random) head/body dance move. Non-blocking — Reachy can speak while dancing.

```json
{"action_type": "dance", "move": "random", "repeat": 1}
{"action_type": "dance", "move": "chicken_peck", "repeat": 2}
```

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `move` | string | `"random"` | Dance move name, or `"random"` |
| `repeat` | integer | `1` | How many times to repeat |

**Dedup window:** 25 seconds

#### Available dance moves

| Move | Description |
|------|-------------|
| `simple_nod` | Continuous up-and-down nodding |
| `head_tilt_roll` | Continuous side-to-side head roll (ear to shoulder) |
| `side_to_side_sway` | Smooth side-to-side sway of the entire head |
| `dizzy_spin` | Circular "dizzy" head motion combining roll and pitch |
| `stumble_and_recover` | Simulated stumble and recovery with multi-axis movement |
| `interwoven_spirals` | Complex spiral motion using three axes at different frequencies |
| `sharp_side_tilt` | Sharp, quick side-to-side tilt using a triangle waveform |
| `side_peekaboo` | Multi-stage peekaboo — hiding and peeking to each side |
| `yeah_nod` | Emphatic two-part yeah nod using transient motions |
| `uh_huh_tilt` | Combined roll-and-pitch uh-huh agreement gesture |
| `neck_recoil` | Quick transient backward recoil of the neck |
| `chin_lead` | Forward motion led by the chin, combining translation and pitch |
| `groovy_sway_and_roll` | Side-to-side sway combined with corresponding roll |
| `chicken_peck` | Sharp forward chicken-like pecking motion |
| `side_glance_flick` | Quick glance to the side that holds, then returns |
| `polyrhythm_combo` | 3-beat sway + 2-beat nod for a polyrhythmic feel |
| `grid_snap` | Robotic grid-snapping motion using square waveforms |
| `pendulum_swing` | Simple smooth pendulum-like swing using roll |
| `jackson_square` | Traces a rectangle via 5 points with sharp twitches at each checkpoint |

---

### 3. `stop_dance` — Stop current dance

Immediately stops any playing dance move.

```json
{"action_type": "stop_dance"}
```

**Dedup window:** 5 seconds

---

### 4. `move_head` — Point head in a direction

Moves the head to a fixed angle in the specified direction.

```json
{"action_type": "move_head", "direction": "left"}
```

| Direction | Angle |
|-----------|-------|
| `left` | Yaw +40° |
| `right` | Yaw −40° |
| `up` | Pitch −30° |
| `down` | Pitch +30° |
| `front` | Return to center |

**Dedup window:** 3 seconds

---

### 5. `head_tracking` — Enable / disable face tracking

Toggles the camera-based head tracking that follows detected faces.

```json
{"action_type": "head_tracking", "enabled": true}
{"action_type": "head_tracking", "enabled": false}
```

**Dedup window:** 5 seconds

---

### 6. `stop_emotion` — Stop current emotion

Stops any currently playing emotion animation.

```json
{"action_type": "stop_emotion"}
```

---

## Emotions

80 pre-recorded emotion animations from `pollen-robotics/reachy-mini-emotions-library`.

### Aliases (generic → resolved automatically)

| Alias | Resolves to one of |
|-------|--------------------|
| `happy` | `cheerful1`, `welcoming1`, `welcoming2`, `grateful1` |
| `sad` | `sad1`, `sad2`, `downcast1`, `lonely1` |
| `angry` | `rage1`, `furious1`, `irritated1`, `irritated2` |
| `surprised` | `surprised1`, `surprised2`, `amazed1` |
| `neutral` | `attentive1`, `attentive2`, `serenity1` |
| `thinking` | `thoughtful1`, `thoughtful2`, `inquiring1` |
| `sleepy` | `sleep1`, `tired1`, `exhausted1` |
| `loving` | `loving1`, `calming1` |
| `curious` | `curious1`, `inquiring1`, `inquiring2`, `inquiring3` |
| `random` | Any available emotion |

### Full emotion list

#### Positive / Upbeat
| ID | | ID | |
|----|--|----|--|
| `cheerful1` | 😄 | `enthusiastic1` | 🤩 |
| `enthusiastic2` | 🤩 | `grateful1` | 🙏 |
| `welcoming1` | 👋 | `welcoming2` | 👋 |
| `loving1` | 🥰 | `success1` | 🏆 |
| `success2` | 🏆 | `proud1` | 😤 |
| `proud2` | 😤 | `proud3` | 😤 |
| `calming1` | 😌 | `serenity1` | 😌 |
| `relief1` | 😮‍💨 | `relief2` | 😮‍💨 |
| `yes1` | ✅ | `come1` | 🤗 |

#### Curious / Thoughtful
| ID | | ID | |
|----|--|----|--|
| `curious1` | 🤔 | `inquiring1` | ❓ |
| `inquiring2` | ❓ | `inquiring3` | ❓ |
| `thoughtful1` | 💭 | `thoughtful2` | 💭 |
| `attentive1` | 👀 | `attentive2` | 👀 |
| `helpful1` | 🤝 | `helpful2` | 🤝 |
| `understanding1` | 🫂 | `understanding2` | 🫂 |

#### Negative / Uncomfortable
| ID | | ID | |
|----|--|----|--|
| `sad1` | 😢 | `sad2` | 😢 |
| `downcast1` | 😞 | `lonely1` | 😔 |
| `anxious` → `anxiety1` | 😰 | `uncomfortable1` | 😣 |
| `fear1` | 😨 | `scared1` | 😱 |
| `confused1` | 😕 | `lost1` | 🤷 |
| `uncertain1` | 😶 | `shy1` | 😊 |
| `boredom1` | 😑 | `boredom2` | 😑 |
| `indifferent1` | 😐 | `resigned1` | 😮‍💨 |

#### Energetic / Expressive
| ID | | ID | |
|----|--|----|--|
| `laughing1` | 😂 | `laughing2` | 😂 |
| `amazed1` | 😲 | `surprised1` | 😮 |
| `surprised2` | 😮 | `electric1` | ⚡ |
| `no_excited1` | 🙅 | `go_away1` | 🖐️ |

#### Tired / Low energy
| ID | | ID | |
|----|--|----|--|
| `tired1` | 😴 | `exhausted1` | 😩 |
| `sleep1` | 💤 | `dying1` | 💀 |

#### Irritated / Negative Social
| ID | | ID | |
|----|--|----|--|
| `irritated1` | 😠 | `irritated2` | 😠 |
| `furious1` | 🤬 | `rage1` | 💢 |
| `frustrated1` | 😤 | `disgusted1` | 🤢 |
| `contempt1` | 😒 | `displeased1` | 🙁 |
| `displeased2` | 🙁 | `impatient1` | ⏳ |
| `impatient2` | ⏳ | `reprimand1` | 👆 |
| `reprimand2` | 👆 | `reprimand3` | 👆 |

#### Responses / Reactions
| ID | | ID | |
|----|--|----|--|
| `oops1` | 😬 | `oops2` | 😬 |
| `no1` | 🙅 | `yes_sad1` | 😔✅ |
| `no_sad1` | 😔🙅 | `incomprehensible2` | 🤯 |

---

## Decision rules (from prompt)

| Trigger | Action |
|---------|--------|
| User asks to dance / perform / groove | `dance` (random move) |
| User asks to stop dancing | `stop_dance` |
| User is tired / exhausted / drained | `exhausted1` or `tired1` |
| User is happy / excited | `cheerful1` / `enthusiastic1` / `enthusiastic2` |
| User is sad / down | `sad1` / `sad2` / `downcast1` |
| User sounds anxious / stressed | `anxiety1` / `uncomfortable1` |
| Agent asks the user a question | `inquiring1` / `inquiring2` |
| No clear physical behavior needed | *(no action sent)* |

**Priority:** explicit movement commands (dance/look/track) override emotion selection.  
**Limit:** one action per turn maximum.

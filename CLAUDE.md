# AGENT.MD — Anticrastinating

## 1. Overview

**Project Name:** Anticrastinating
**Type:** Browser Extension (Chrome/Chromium-based)
**Purpose:**
Prevent procrastination and doomscrolling by combining **route blocking**, **behavioral detection**, and **intentional friction mechanisms**.

The extension goes beyond traditional blockers by acting as a **real-time behavioral intervention system**, targeting unconscious browsing habits such as:

* Doomscrolling
* Dopamine tab-hopping
* Impulsive site opening

---

## 2. Core Principles

1. **Behavior over URLs**
   Detect *how* the user browses, not just *where*.

2. **Progressive Friction**
   Gradually increase resistance instead of hard blocking.

3. **Intent Enforcement**
   Encourage conscious decisions before consuming content.

4. **Minimal Intrusion**
   Intervene only when necessary.

---

## 3. Features

### 3.1 Route Blocking ✅ (Existing)

* Block full URLs (e.g., `twitter.com`)
* Redirect to custom page or blank

---

### 3.2 Subroute Blocking ✅ (Existing)

* Block specific paths:

  * `twitter.com/home`
  * `youtube.com/shorts`
* Allow productive paths:

  * `youtube.com/watch`

---

### 3.3 Doomscroll Detection 🧠

#### Signals:

* High scroll velocity
* Low dwell time per content chunk
* Continuous scrolling without interaction

#### Heuristic:

```js
doomscrollScore += scrollSpeed * weight1 + (1 / dwellTime) * weight2;
```

#### Trigger:

* When `doomscrollScore > threshold`

#### Response:

* Level 1: Awareness UI
* Level 2: Friction overlay
* Level 3: Forced pause

---

### 3.4 Progressive Intervention System

| Level | Trigger                 | Action                    |
| ----- | ----------------------- | ------------------------- |
| 0     | Normal usage            | No action                 |
| 1     | Light continuous scroll | Show timer                |
| 2     | Fast scrolling          | Warning overlay           |
| 3     | Doomscrolling           | Require click to continue |
| 4     | Compulsive behavior     | Redirect to Breathe Page  |

---

### 3.5 Breathe Page

#### Trigger Conditions:

* Opening blocked or risky routes
* Rapid tab opening
* Repeated visits to same domain

#### Behavior:

* 3–5 second delay before access
* Minimal UI with:

  * Breathing animation
  * Intent prompt

#### Example Prompts:

* "Why are you opening this?"
* "Is this intentional?"

#### Optional:

* Require user input to proceed

---

### 3.6 Fast Tab Opening Detection ⚡

#### Signals:

* Number of tabs opened within time window

```js
if (tabsOpenedLast10s > LIMIT) triggerBreathePage();
```

#### Response:

* Temporary lock
* Redirect to Breathe Page

---

### 3.7 Infinite Scroll Disruption

#### Strategy:

* Detect scroll containers
* Limit content after N items

#### Options:

* Remove further content
* Replace with message:

  > "You've reached the end"

---

### 3.8 Time Awareness

* Display session timer per site
* Show cumulative daily usage
* Subtle UI indicator (top bar / badge)

---

### 3.9 Intent-Based Access 
#### Flow:

1. User opens a flagged site
2. Prompt appears:

   * "What are you here for?"
3. User selects or types intent
4. Session is monitored against intent

#### Deviation:

* Trigger warning if behavior mismatches intent

---

### 3.10 Visual Dopamine Reduction

* Optional grayscale mode
* Reduce animations
* Slight scroll delay injection

---

## 4. Architecture

### 4.1 Components

#### 1. Background Script

* Tab tracking
* Route evaluation
* Global state (usage, tab velocity)

#### 2. Content Scripts

* Scroll tracking
* DOM manipulation (overlays, scroll blocking)
* Behavior analysis

#### 3. Storage Layer

* Chrome Storage API
* Stores:

  * Rules (blocked routes/subroutes)
  * Usage stats
  * User preferences

#### 4. Breathe Page

* Internal extension page (`/breathe.html`)
* Handles:

  * Delay logic
  * Intent prompt
  * Continue navigation

---

### 4.2 Event Flow

```text
User Action → Event Captured → Behavior Analysis → Score Updated → Threshold Check → Intervention Triggered
```

---

### 4.3 Key APIs

* `chrome.tabs`
* `chrome.webNavigation`
* `chrome.storage`
* `chrome.scripting`

---

## 5. Rule Engine

### Rule Types:

* Full route block
* Subroute block
* Conditional (time-based, behavior-based)

### Example:

```json
{
  "domain": "twitter.com",
  "blockedPaths": ["/home", "/explore"],
  "allowedPaths": ["/messages"]
}
```

---

## 6. Behavioral Engine

### Inputs:

* Scroll events
* Click events
* Tab events
* Time spent

### Outputs:

* `doomscrollScore`
* `attentionScore`
* `intentDeviationScore`

---

## 7. Intervention Engine

### Responsibilities:

* Decide when to intervene
* Select intervention level
* Render UI or redirect

---

## 8. UX Guidelines

* Non-aggressive tone
* Minimal UI disruption
* Fast interactions
* Clean, distraction-free overlays

---

## 9. Extensibility

Future additions:

* AI-based behavior prediction
* Personalized thresholds
* Productivity analytics dashboard
* Cross-device sync

---

## 10. Success Metrics

* Reduced time on flagged sites
* Reduced scroll velocity patterns
* Increased intentional session starts
* Lower tab-switching frequency

---

## 11. Summary

Anticrastinating is not just a blocker.

It is a **behavior-aware system** that:

* Detects unconscious usage
* Interrupts harmful patterns
* Encourages intentional browsing

---

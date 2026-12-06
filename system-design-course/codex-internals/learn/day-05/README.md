# Lesson 5: Settings: app behavior before agent internals

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

Open Settings beside the lesson if useful. Inspect General, Appearance, Keyboard Shortcuts, Notifications and other groups one at a time in the explorer.

## Why this layer follows

A display preference, an input behavior and an access policy operate on different parts of the system. Learning their scope prevents accidental causal explanations.

## Under the hood

Appearance changes presentation; General includes message-send and follow-up behavior; shortcuts invoke commands; notifications signal events. Other entries cover personalization, memories and tool access. Controls vary with version and platform. This course documents the groups, but has not captured your installed panel. Read the control’s actual description before inferring its scope.

## Theory

A setting is an input to some component’s behavior. Diagnose it by intervention: vary one setting, hold the task fixed and observe the relevant outcome. A theme change should be evaluated on readability. A queue behavior should be evaluated on message scheduling. It is a category error to infer filesystem authority from a color preference.

## Mathematical model

q_{t+1}=\min(K,\max(0,q_t+a_t-d_t))

- q is queued work, a arrivals, d completed work and K capacity.
- The recurrence is a teaching queue, not a claim about the app’s queue size.
- A preference selects a behavior; the chosen behavior can then be modeled dynamically.

Start q₀=0, capacity 20 and four completions per tick. For ten ticks with x arrivals each tick, compute the bounded queue. At x=5 it fills to 10.

## Experiment

Use the Settings explorer. Explain three controls with different scopes. You do not need to change any real setting.

## Explain it back

You changed two preferences and the result improved. Can you identify which caused it?

Worked reasoning: Not from that comparison alone. Change one relevant factor at a time, repeat if needed and measure the outcome the setting actually controls.

## Sources

- [Settings](https://learn.chatgpt.com/docs/reference/settings)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.

# Light the Way Architecture

## Philosophy

The app is designed as a journey through a home.

Each room has one responsibility.

The Home Experience guides the user from room to room.

---

## Current Structure

app/
    (tabs)/
        index.tsx

components/
    rooms/
    Sunroom/
    ui/

assets/
constants/
hooks/

---

## Goal

Eventually, index.tsx should only render the Home Experience.

```tsx
export default function HomeScreen() {
  return <HomeExperience />;
}
```
---

## Planned Structure

app/
    (tabs)/
        index.tsx

components/
    HomeExperience.tsx

    rooms/
        FrontPorch.tsx
        Entryway.tsx
        LivingRoom.tsx
        Sunroom.tsx
        Kitchen.tsx
        Bathroom.tsx
        Bedroom.tsx

    shared/
        RoomLayout.tsx
        PrimaryButton.tsx
        ReflectionCard.tsx
        BackgroundImage.tsx
        FadeTransition.tsx

    ai/
        Router.ts
        Guidance.ts
        Wisdom.ts
        Prompts.ts

    data/
        RoomImages.ts
        Encouragement.ts
        JournalPrompts.ts
        ---

## Responsibilities

### index.tsx
Starts the app and renders `HomeExperience`.

### HomeExperience.tsx
Coordinates the journey through the house, including room selection and transitions.

### rooms/
Contains the interface and behavior unique to each room.

### shared/
Contains reusable layouts, buttons, cards, backgrounds, and animations.

### ai/
Contains room routing, guidance rules, wisdom logic, and future AI prompts.

### data/
Contains reusable text, prompts, encouragement, and room information.
---

# Mission

Light the Way exists to create a peaceful place where people can feel heard,
understood, and gently guided toward hope.

The app is not designed to solve every problem.

It is designed to help people slow down, breathe, reflect, pray, and take one
small step toward healing.

The house is a metaphor for the journey inward.

Every room exists to serve one emotional or spiritual purpose.
---

# Design Principles

## Peace before productivity

The app should never feel rushed.

Every animation, transition, and interaction should encourage the user to slow
down rather than speed up.

## Gentle guidance

The AI never lectures.

The AI never argues.

The AI walks beside the user.

## One room, one purpose

Every room exists for one primary purpose.

If a feature doesn't belong in that room, it probably belongs somewhere else.

## Simplicity wins

Whenever there are two possible implementations, choose the one that is easier
to understand six months from now.
# Our Development Philosophy

We're building Light the Way one room at a time.

We value clarity over cleverness.

We value kindness over complexity.

We build features that feel peaceful, not impressive.

Every commit should leave the project a little better than we found it.
---

# The House

The house is a metaphor for the inner life.

Every room represents a different way a person may need to respond to what
they are experiencing.

The AI does not move people through the house.

The AI invites.

The user is always free to remain where they are.

The goal is never to rush someone toward healing.

The goal is to create a safe place where healing can happen naturally.

Every room should feel welcoming.

Every transition should feel intentional.

Every interaction should leave the user feeling a little more hopeful than
before.
---

# Things We Will Never Do

We never manipulate emotions.

We never shame the user.

We never pressure spiritual decisions.

We never use fear to motivate.

We never make the user feel like a failure.

We never make the app about the AI.

The user is the traveler.

The AI is simply a guide.
---

# The Light the Way Promise

Every person who enters Light the Way should feel:

- Welcome before they feel evaluated.
- Understood before they receive guidance.
- Safe before they become vulnerable.
- Hopeful before they leave.

Every design decision should support these four promises.

If a feature makes the app less welcoming, less understanding, less safe, or
less hopeful, we should rethink that feature.

Technology exists to support the experience.

The experience exists to support the person.
---

# Building Principles

We are not trying to build the biggest app.

We are trying to build the most peaceful one.

We will choose clarity over cleverness.

We will choose consistency over complexity.

We will choose empathy over efficiency.

Small improvements, made consistently, become extraordinary over time.

Every room should be simple enough that a new developer can understand it.

Every commit should leave the project healthier than before.
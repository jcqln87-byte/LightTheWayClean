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
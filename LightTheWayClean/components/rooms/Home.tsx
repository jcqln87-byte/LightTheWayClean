import LivingRoom from "./LivingRoom";
import LivingRoomArrival from "./LivingRoomArrival";
import Entryway from "./Entryway";
import RoomScene from "./RoomScene";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Easing,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import BreathingCircle from "../Sunroom/BreathingCircle";

import FrontPorch from "./FrontPorch";

const { width, height } = Dimensions.get("window");

const porchImage = require("../../assets/images/Front_Porch_01.jpeg");
const entrywayImage = require("../../assets/images/entryway.jpeg");
const mainRoomImage = require("../../assets/images/mainroom.jpeg");
const sunroomImage = require("../../assets/images/sunroom.jpeg");
const kitchenImage = require("../../assets/images/kitchen.jpeg");
const bedroomImage = require("../../assets/images/bedroom.jpeg");
const bathroomImage = require("../../assets/images/bathroom.jpeg");
const sageStickyNote = require("../../assets/images/paper/sage-sticky-note.png");

const cursiveFont = Platform.select({
  ios: "Snell Roundhand",
  android: "cursive",
  default: "cursive",
});

const sageText = "#F1F6ED";

// Temporary feature flag while the new Living Room arrival is prototyped.
const USE_NEW_LIVING_ROOM_ARRIVAL = true;

// Temporary framework setting.
// Later this will come from My House → My Encouragement.
const christianEncouragementEnabled = false;

type Room = "mainroom" | "sunroom" | "kitchen" | "bedroom" | "bathroom";

type Guidance = {
  room: Room;
  acknowledgement: string;
  transition: string;
};

type Suggestion = {
  text: string;
  lines: string[];
};

type LivingRoomIntent = "menu" | "advice" | "unpack" | "celebration";

type LivingRoomStage =
  | "arrival"
  | "menu"
  | "advice"
  | "adviceResponse"
  | "celebration"
  | "unpackScope"
  | "unpackWriting"
  | "unpackSorting"
  | "unpackPlan";

type UnpackScope = "mind" | "day" | "week";

type SunroomActivity =
  | "journal"
  | "meditation"
  | "gratitude"
  | "morningReset"
  | "breathe"
  | "encouragement"
  | "prayer"
  | "scripture";

type SunroomStage = "arrival" | "menu" | "activity" | "closing";

type KitchenActivity =
  | "cook"
  | "ingredients"
  | "grocery"
  | "mealPrep"
  | "goals"
  | "support"
  | "easyMeals"
  | "substitution";

type KitchenStage = "arrival" | "menu" | "activity";

type KitchenCookStep = "preference" | "dietary" | "result";

type KitchenMealPreference =
  "quick" | "healthy" | "comfort" | "snack";

type KitchenTimeOption = "ten" | "twenty" | "thirtyPlus";

type KitchenEnergyOption = "effortless" | "little" | "ready";

type KitchenDietaryOption =
  | "highProtein"
  | "vegetarian"
  | "vegan"
  | "glutenFree"
  | "dairyFree"
  | "budget"
  | "kidFriendly"
  | "none";

type KitchenMealIdea = {
  title: string;
  whyItFits: string;
  estimatedTime: string;
  ingredients: string[];
  steps: string[];
  easySwap: string;
};

type KitchenMealIdeas = {
  acknowledgement: string;
  ideas: KitchenMealIdea[];
  closingNote: string;
};

type JournalBeginMode = "cover" | "choose" | "free" | "reflection" | "help";

type WisdomSafetyLevel = "standard" | "supportive" | "urgent";

type UnpackPlan = {
  acknowledgement: string;
  reflection: string;
  carry: string[];
  canWait: string[];
  firstStep: string;
  reasoning: string;
  connectedThemes: string[];
  supportiveNote?: string;
  suggestedRoom?: Room;
  safetyLevel: WisdomSafetyLevel;
};

async function requestAIUnpackPlan(
  message: string,
  scope: UnpackScope,
): Promise<UnpackPlan> {
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Supabase connection values are missing.");
  }

  const response = await fetch(`${supabaseUrl}/functions/v1/unpack`, {
    method: "POST",
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message, scope }),
  });

  const data = await response.json();

  if (!response.ok || !data?.plan) {
    throw new Error(data?.error ?? "Unpack could not reach its guide.");
  }

  return {
    ...data.plan,
    supportiveNote: data.plan.supportiveNote ?? undefined,
    suggestedRoom: data.plan.suggestedRoom ?? undefined,
  } as UnpackPlan;
}

async function requestAIKitchenMeals(
  preference: KitchenMealPreference,
  time: KitchenTimeOption,
  energy: KitchenEnergyOption,
  dietaryOptions: KitchenDietaryOption[],
  customNote: string,
  avoidTitles: string[] = [],
): Promise<KitchenMealIdeas> {
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Supabase connection values are missing.");
  }

  const variationNote = avoidTitles.length
    ? `Please give three different ideas. Do not repeat these meals already shown: ${avoidTitles.join(", ")}.`
    : "";
  const completeCustomNote = [customNote.trim(), variationNote]
    .filter(Boolean)
    .join("\n");

  const response = await fetch(`${supabaseUrl}/functions/v1/kitchen-meals`, {
    method: "POST",
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      preference,
      time,
      energy,
      dietaryOptions,
      customNote: completeCustomNote,
    }),
  });

  const data = await response.json();

  if (!response.ok || !data?.mealIdeas) {
    throw new Error(data?.error ?? "The Kitchen could not finish those ideas.");
  }

  return data.mealIdeas as KitchenMealIdeas;
}

const suggestions: Suggestion[] = [
  { text: "Something’s on my mind", lines: ["Something’s", "on my mind"] },
  { text: "I need a quiet moment", lines: ["I need a", "quiet moment"] },
  {
    text: "Help me nourish my body",
    lines: ["Help me", "nourish", "my body"],
  },
  {
    text: "Help me slow down and rest",
    lines: ["Help me slow", "down and rest"],
  },
  { text: "Self-care", lines: ["Self-care"] },
  { text: "I need to unpack", lines: ["I need to", "unpack"] },
];

function getRoomImage(room: Room) {
  switch (room) {
    case "sunroom":
      return sunroomImage;
    case "kitchen":
      return kitchenImage;
    case "bedroom":
      return bedroomImage;
    case "bathroom":
      return bathroomImage;
    case "mainroom":
    default:
      return mainRoomImage;
  }
}

function chooseLine(options: string[]) {
  return options[Math.floor(Math.random() * options.length)];
}

function understandNeed(message: string): Guidance {
  const text = message.trim().toLowerCase();
  const containsAny = (phrases: string[]) =>
    phrases.some((phrase) => text.includes(phrase));

  if (
    containsAny([
      "cook",
      "cooking",
      "dinner",
      "lunch",
      "breakfast",
      "recipe",
      "recipes",
      "food",
      "meal",
      "meals",
      "hungry",
      "crockpot",
      "slow cooker",
      "healthy recipe",
      "healthy meal",
      "vegetable",
      "vegetables",
      "fruit",
      "nutrition",
      "nourish",
      "nourishing",
      "diet",
      "water",
      "hydration",
      "drink more water",
    ])
  ) {
    return {
      room: "kitchen",
      acknowledgement: chooseLine([
        "Let’s make nourishing yourself feel a little easier.",
        "Food doesn’t have to feel complicated right now.",
        "Let’s find something simple and nourishing together.",
      ]),
      transition: chooseLine([
        "I think the kitchen is just the place.",
        "Let’s head into the kitchen.",
        "Come on—let’s see what we can find in the kitchen.",
      ]),
    };
  }

  if (
    containsAny([
      "sleep",
      "sleeping",
      "tired",
      "exhausted",
      "bedtime",
      "bed time",
      "insomnia",
      "can't sleep",
      "cannot sleep",
      "fall asleep",
      "white noise",
      "night routine",
      "sleep routine",
      "rest tonight",
      "help me slow down and rest",
      "wind down",
      "winding down",
      "clear my mind before bed",
    ])
  ) {
    return {
      room: "bedroom",
      acknowledgement: chooseLine([
        "It sounds like your mind and body could use some rest.",
        "Let’s help your mind begin to settle.",
        "Tonight can feel a little gentler.",
      ]),
      transition: chooseLine([
        "Let’s get comfortable in the bedroom.",
        "Come on—let’s get you ready for rest.",
        "Let’s make our way somewhere quiet and comfortable.",
      ]),
    };
  }

  if (
    containsAny([
      "self care",
      "self-care",
      "i need self care",
      "need self care",
      "skin",
      "skincare",
      "skin care",
      "hair",
      "haircare",
      "hair care",
      "face mask",
      "hair mask",
      "vitamin",
      "vitamins",
      "beauty",
      "bath",
      "shower",
      "breakout",
      "acne",
      "routine for my face",
      "take care of myself",
      "pamper",
    ])
  ) {
    return {
      room: "bathroom",
      acknowledgement: chooseLine([
        "A little care for yourself sounds important right now.",
        "You deserve a little care too.",
        "Let’s take a few moments just for you.",
      ]),
      transition: chooseLine([
        "Let’s step into the bathroom.",
        "Come on—let’s take care of you.",
        "The bathroom is ready whenever you are.",
      ]),
    };
  }

  if (
    containsAny([
      "quiet",
      "quiet moment",
      "breathe",
      "breathing",
      "reflect",
      "reflection",
      "read",
      "reading",
      "book",
      "plan my day",
      "plan the day",
      "morning routine",
      "escape",
      "escape for a minute",
      "calm",
      "meditate",
      "meditation",
      "peace",
      "peaceful",
      "grateful",
      "gratitude",
      "journal",
      "journaling",
      "slow down",
      "clear my head",
      "fresh air",
    ])
  ) {
    return {
      room: "sunroom",
      acknowledgement: chooseLine([
        "A quiet moment might give you a little room to breathe.",
        "It sounds like you’re looking for a little peace.",
        "Let’s slow everything down for a moment.",
      ]),
      transition: chooseLine([
        "Let’s find some light in the sunroom.",
        "The sunroom is waiting.",
        "Come enjoy a little quiet with me.",
      ]),
    };
  }

  if (
    containsAny([
      "celebrate",
      "celebrating",
      "good news",
      "excited",
      "proud",
      "promotion",
      "engaged",
      "engagement",
      "birthday",
      "accomplished",
      "achievement",
      "happy",
      "wonderful news",
    ])
  ) {
    return {
      room: "mainroom",
      acknowledgement: chooseLine([
        "That deserves to be shared and celebrated. I’m glad you told me.",
        "That’s wonderful—I’m really glad you shared it with me.",
        "Let’s give this happy moment the attention it deserves.",
      ]),
      transition: chooseLine([
        "Let’s sit together in the living room.",
        "Come celebrate for a moment in the living room.",
        "Let’s make a little room for this good news.",
      ]),
    };
  }

  return {
    room: "mainroom",
    acknowledgement: chooseLine([
      "Thank you for telling me. We can figure this out together.",
      "I’m really glad you told me.",
      "You don’t have to sort through this all by yourself.",
    ]),
    transition: chooseLine([
      "Let’s sit down in the living room.",
      "Come sit with me for a moment.",
      "Let’s take this one piece at a time in the living room.",
    ]),
  };
}

function splitUnpackItems(message: string) {
  return Array.from(
    new Set(
      message
        .replace(/[•●▪◦]/g, "\n")
        .split(/\n+|(?<=[.!?])\s+|;\s*|,\s+(?=[A-Z0-9])/)
        .map((item) => item.trim())
        .filter((item) => item.length > 1),
    ),
  );
}

function includesAny(text: string, phrases: string[]) {
  return phrases.some((phrase) => text.includes(phrase));
}

function rewriteWithWisdom(item: string) {
  const lower = item.toLowerCase();

  if (
    includesAny(lower, [
      "haven't eaten",
      "have not eaten",
      "forgot to eat",
      "hungry",
    ])
  ) {
    return "Eat something simple and nourishing before asking more of yourself.";
  }

  if (includesAny(lower, ["water", "dehydrated", "drink more water"])) {
    return "Pause for a glass of water before carrying the rest of the day.";
  }

  if (
    includesAny(lower, [
      "tired",
      "exhausted",
      "didn't sleep",
      "did not sleep",
      "can't sleep",
    ])
  ) {
    return "Make a little room for rest; an exhausted mind should not have to solve everything at once.";
  }

  if (includesAny(lower, ["laundry", "clothes to wash"])) {
    return "One load of laundry is enough for today.";
  }

  if (includesAny(lower, ["groceries", "grocery store", "need food"])) {
    return "Pick up the groceries that will make the next few meals easier.";
  }

  if (includesAny(lower, ["dishes", "kitchen is a mess"])) {
    return "Clear only what you need for the next meal; the whole kitchen can wait.";
  }

  if (includesAny(lower, ["clean the house", "house is a mess", "cleaning"])) {
    return "Choose one small area to reset instead of trying to clean everything.";
  }

  if (includesAny(lower, ["email", "emails", "inbox"])) {
    return "Answer the one message that matters most; the rest can wait.";
  }

  if (includesAny(lower, ["bill", "rent", "payment", "overdue"])) {
    return "Look first at what is due soonest, then decide what can wait.";
  }

  if (
    includesAny(lower, [
      "drink less",
      "not drink",
      "don't want to drink",
      "do not want to drink",
    ])
  ) {
    return "Make a gentle plan for the next hour instead of asking yourself to solve the whole night.";
  }

  if (
    includesAny(lower, [
      "quit vaping",
      "stop vaping",
      "quit smoking",
      "stop smoking",
    ])
  ) {
    return "Choose one steady next step for the next hour and keep support close.";
  }

  return item
    .replace(/^i need to /i, "")
    .replace(/^i have to /i, "")
    .replace(/^i should /i, "")
    .replace(/^[a-z]/, (character) => character.toUpperCase())
    .replace(/[.!?]+$/, "");
}

function buildWisdomPlan(message: string, scope: UnpackScope): UnpackPlan {
  const items = splitUnpackItems(message);
  const fullText = message.toLowerCase();

  const urgentSafetyPhrases = [
    "i want to die",
    "kill myself",
    "end my life",
    "overdose",
    "can't keep myself safe",
    "cannot keep myself safe",
    "hurt myself",
    "someone is hurting me",
    "immediate danger",
  ];

  const habitChangePhrases = [
    "drink less",
    "cut back on drinking",
    "don't want to drink",
    "do not want to drink",
    "trying not to drink",
    "drank again",
    "slipped again",
    "relapsed",
    "quit vaping",
    "stop vaping",
    "quit smoking",
    "stop smoking",
    "change this habit",
    "break this habit",
  ];

  const bodyWords = [
    "hungry",
    "haven't eaten",
    "have not eaten",
    "forgot to eat",
    "water",
    "dehydrated",
    "sleep",
    "tired",
    "exhausted",
    "medicine",
    "medication",
    "pain",
    "sick",
    "headache",
  ];

  const urgentWords = [
    "today",
    "tonight",
    "due",
    "deadline",
    "appointment",
    "meeting",
    "pick up",
    "pickup",
    "rent",
    "bill",
    "late",
    "overdue",
    "tomorrow",
  ];

  const emotionWords = [
    "anxious",
    "anxiety",
    "sad",
    "angry",
    "guilty",
    "ashamed",
    "overwhelmed",
    "scared",
    "afraid",
    "worried",
    "lonely",
    "hurt",
    "grief",
    "stressed",
    "stress",
    "failing",
    "hopeless",
  ];

  const taskWords = [
    "need to",
    "have to",
    "should",
    "call",
    "email",
    "text",
    "clean",
    "laundry",
    "dishes",
    "groceries",
    "shop",
    "buy",
    "pay",
    "schedule",
    "finish",
    "start",
    "organize",
    "make",
    "send",
    "book",
    "return",
    "fix",
    "drive",
    "pack",
  ];

  const urgentSafety = includesAny(fullText, urgentSafetyPhrases);
  const habitChange = includesAny(fullText, habitChangePhrases);
  const hasBodyNeed = includesAny(fullText, bodyWords);
  const hasEmotion = includesAny(fullText, emotionWords);

  if (urgentSafety) {
    return {
      acknowledgement:
        "I’m really glad you said this out loud. You deserve immediate support from someone who can be with you directly.",
      reflection:
        "Your safety matters more than organizing the rest right now. This is a moment for immediate human support.",
      carry: [
        "Move toward a safer place or another person if you can.",
        "Contact emergency help or a trusted person who can stay with you now.",
        "Put distance between you and anything you could use to hurt yourself.",
      ],
      canWait: items.slice(0, 4),
      firstStep:
        "Reach another person now and tell them clearly that you need immediate support.",
      reasoning:
        "The rest of the list can wait. Keeping you safe is the only priority in this moment.",
      connectedThemes: ["Immediate safety", "Human support"],
      supportiveNote:
        "You do not have to carry this moment alone, and you deserve help from someone who can be with you directly.",
      safetyLevel: "urgent",
    };
  }

  const scored = items.map((item, index) => {
    const lower = item.toLowerCase();
    const isBody = includesAny(lower, bodyWords);
    const isUrgent = includesAny(lower, urgentWords);
    const isEmotion = includesAny(lower, emotionWords);
    const isHabit = includesAny(lower, habitChangePhrases);
    const isTask =
      includesAny(lower, taskWords) ||
      (!isEmotion && item.split(" ").length <= 10);

    let score = 20;
    if (isBody) score += 110;
    if (isUrgent) score += 80;
    if (isHabit) score += 55;
    if (isTask) score += 35;
    if (isEmotion) score -= 20;
    if (scope === "day" && lower.includes("today")) score += 25;
    if (
      scope === "week" &&
      includesAny(lower, ["this week", "tomorrow", "friday", "monday"])
    ) {
      score += 20;
    }

    return {
      item,
      index,
      score,
      isBody,
      isUrgent,
      isEmotion,
      isHabit,
      isTask,
    };
  });

  const themes: string[] = [];

  if (
    includesAny(fullText, [
      "groceries",
      "grocery",
      "hungry",
      "haven't eaten",
      "meal",
      "dinner",
    ])
  ) {
    themes.push("Nourishment");
  }

  if (
    includesAny(fullText, [
      "vacation",
      "trip",
      "pack",
      "clean the car",
      "travel",
    ])
  ) {
    themes.push("Travel preparation");
  }

  if (
    includesAny(fullText, ["laundry", "dishes", "clean", "house is a mess"])
  ) {
    themes.push("Home care");
  }

  if (
    includesAny(fullText, ["work", "email", "meeting", "client", "deadline"])
  ) {
    themes.push("Work");
  }

  if (habitChange) themes.push("A change that matters to you");
  if (hasEmotion) themes.push("Emotional weight");

  const concrete = scored
    .filter(
      (entry) =>
        entry.isTask || entry.isBody || entry.isUrgent || entry.isHabit,
    )
    .filter((entry) => !entry.isEmotion || entry.isBody || entry.isHabit)
    .sort((a, b) => b.score - a.score || a.index - b.index);

  const carryLimit = scope === "week" ? 5 : 3;
  const carrySource = concrete.slice(0, carryLimit);
  const carry = carrySource.map((entry) => rewriteWithWisdom(entry.item));
  const chosenOriginals = new Set(carrySource.map((entry) => entry.item));

  const canWait = items
    .filter((item) => !chosenOriginals.has(item))
    .filter((item) => !includesAny(item.toLowerCase(), urgentSafetyPhrases))
    .slice(0, 6)
    .map((item) => rewriteWithWisdom(item));

  let acknowledgement =
    "You’ve been carrying several different things. Let’s make a little room around them together.";
  let reflection =
    "There are a few different things asking for your attention. They do not all need to be carried at once.";
  let reasoning =
    "I chose the steps that seem most likely to create breathing room without asking too much of you.";

  if (habitChange) {
    acknowledgement =
      "The change you’re trying to make matters. We can look at this moment without shame and without asking you to solve everything at once.";
    reflection =
      "Change is rarely only about willpower. Stress, hunger, exhaustion, loneliness, and routine can all make a hard moment feel heavier.";
    reasoning =
      "I put care and a plan for the next hour first, because a steady moment is more useful than asking you to be perfect.";
  } else if (hasBodyNeed && hasEmotion) {
    reflection =
      "Your mind is carrying a lot, and your body may need care before we ask it to solve everything else.";
    reasoning =
      "I put the body first because hunger, exhaustion, pain, or dehydration can make every other burden feel larger.";
  } else if (hasBodyNeed) {
    reflection =
      "Before we ask your mind to carry the rest, your body may need a little care first.";
    reasoning =
      "I chose the foundational needs first because they can make the rest of the day feel more manageable.";
  } else if (hasEmotion) {
    reflection =
      "Some of what you shared is not a task to complete. It may need patience and care alongside the things that require action.";
    reasoning =
      "I kept the emotional weight out of the checklist and chose only a few practical steps that may create relief.";
  } else if (scope === "week") {
    reflection =
      "This week does not need to be solved all at once. We can spread the weight across the days ahead.";
    reasoning =
      "I chose the items that are time-sensitive or likely to make the rest of the week easier.";
  } else if (scope === "day") {
    reflection =
      "A few things belong to today. The rest can stay out of the way until you are ready for it.";
    reasoning =
      "I chose what seems most time-sensitive and what may create the most relief today.";
  } else if (scope === "mind") {
    reflection =
      "Your thoughts are holding more than one kind of weight. Let’s make room around what feels heaviest first.";
    reasoning =
      "I chose a small number of steps so clarity can come before pressure.";
  }

  const safeCarry =
    carry.length > 0
      ? carry
      : ["Name the one thing that feels heaviest, and begin there gently."];

  let suggestedRoom: Room | undefined;

  if (
    includesAny(fullText, [
      "hungry",
      "haven't eaten",
      "groceries",
      "meal",
      "food",
    ])
  ) {
    suggestedRoom = "kitchen";
  } else if (includesAny(fullText, ["tired", "exhausted", "sleep", "rest"])) {
    suggestedRoom = "bedroom";
  } else if (
    includesAny(fullText, ["quiet", "breathe", "journal", "reflect", "anxious"])
  ) {
    suggestedRoom = "sunroom";
  }

  return {
    acknowledgement,
    reflection,
    carry: safeCarry,
    canWait,
    firstStep: safeCarry[0],
    reasoning,
    connectedThemes: themes.slice(0, 4),
    supportiveNote: habitChange
      ? "You do not have to make a lifelong promise in this moment. Let’s only decide what would help the next hour feel steadier."
      : undefined,
    suggestedRoom,
    safetyLevel: habitChange ? "supportive" : "standard",
  };
}

// Entryway V1 complete.
// "Something else…" continues naturally into the Living Room.
// Returning replays the original Entryway controls entrance for a consistent reset.
// Treat the Entryway as locked unless fixing a confirmed bug.
export default function Home() {
  const [porchFinished, setPorchFinished] = useState(false);
  const [roomReached, setRoomReached] = useState(false);
  const [roomTransitionActive, setRoomTransitionActive] = useState(false);
  const [roomIntroActive, setRoomIntroActive] = useState(false);
  const [roomIntroSkipEnabled, setRoomIntroSkipEnabled] = useState(false);
  const [entrywayReady, setEntrywayReady] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedEntryThought, setSelectedEntryThought] = useState(
    "Something’s on my mind",
  );
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState<
    number | null
  >(null);
  const [guidance, setGuidance] = useState<Guidance | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room>("mainroom");
  const [isResponding, setIsResponding] = useState(false);
  const [livingRoomIntent, setLivingRoomIntent] =
    useState<LivingRoomIntent>("menu");
  const livingRoomIntentRef = useRef<LivingRoomIntent>("menu");

  const selectLivingRoomIntent = (intent: LivingRoomIntent) => {
    livingRoomIntentRef.current = intent;
    setLivingRoomIntent(intent);
  };

  // Living Room — opens the experience that matches why the guest came
  const [livingRoomStage, setLivingRoomStage] =
    useState<LivingRoomStage>("arrival");
  const [mainRoomMessage, setMainRoomMessage] = useState("");
  const [adviceMessage, setAdviceMessage] = useState("");
  const [adviceReflection, setAdviceReflection] = useState("");
  const [unpackScope, setUnpackScope] = useState<UnpackScope | null>(null);
  const [unpackPlan, setUnpackPlan] = useState<UnpackPlan | null>(null);

  // Sunroom — quiet framework
  const [sunroomStage, setSunroomStage] = useState<SunroomStage>("arrival");
  const [sunroomActivity, setSunroomActivity] =
    useState<SunroomActivity | null>(null);
  const [sunroomJournal, setSunroomJournal] = useState("");
  const [sunroomReflection, setSunroomReflection] = useState("");
  const [journalBeginMode, setJournalBeginMode] =
    useState<JournalBeginMode>("cover");
  const [journalPrompt, setJournalPrompt] = useState("");
  const [gratitudeOne, setGratitudeOne] = useState("");
  const [gratitudeTwo, setGratitudeTwo] = useState("");
  const [gratitudeThree, setGratitudeThree] = useState("");

  const [breathingPhase, setBreathingPhase] = useState<
    "ready" | "inhale" | "hold" | "exhale" | "complete"
  >("ready");
  const [breathingActive, setBreathingActive] = useState(false);
  const [meditationIndex, setMeditationIndex] = useState(0);
  const [meditationActive, setMeditationActive] = useState(false);
  const [morningFeeling, setMorningFeeling] = useState("");
  const [morningPriority, setMorningPriority] = useState("");
  const [morningRelease, setMorningRelease] = useState("");
  const [morningKindness, setMorningKindness] = useState("");

  // Kitchen — practical nourishment framework
  const [kitchenStage, setKitchenStage] = useState<KitchenStage>("arrival");
  const [kitchenActivity, setKitchenActivity] =
    useState<KitchenActivity | null>(null);
  const [kitchenCookStep, setKitchenCookStep] =
    useState<KitchenCookStep>("preference");
  const [kitchenMealPreference, setKitchenMealPreference] =
    useState<KitchenMealPreference | null>(null);
  const [kitchenDietaryOptions, setKitchenDietaryOptions] = useState<
    KitchenDietaryOption[]
  >([]);
  const [kitchenTimeOption, setKitchenTimeOption] =
    useState<KitchenTimeOption | null>(null);
  const [kitchenEnergyOption, setKitchenEnergyOption] =
    useState<KitchenEnergyOption | null>(null);
  const [kitchenCustomNote, setKitchenCustomNote] = useState("");
  const [kitchenMealIdeas, setKitchenMealIdeas] =
    useState<KitchenMealIdeas | null>(null);
  const [kitchenExpandedMealIndex, setKitchenExpandedMealIndex] = useState<
    number | null
  >(null);
  const [kitchenSeenMealTitles, setKitchenSeenMealTitles] = useState<string[]>(
    [],
  );
  const [kitchenMealsLoading, setKitchenMealsLoading] = useState(false);
  const [kitchenMealsError, setKitchenMealsError] = useState("");

  const isEntering = useRef(false);
  const porchArrivalFinished = useRef(false);
  const entrywayIntroActive = useRef(false);
  const entrywayIntroAnimation = useRef<Animated.CompositeAnimation | null>(
    null,
  );
  const isMovingToRoom = useRef(false);
  const roomTransitionFinished = useRef(false);
  const pendingRoom = useRef<Room>("mainroom");
  const isPreparingRoom = useRef(false);
  const roomIntroAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const roomIntroSkipTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const appOpacity = useRef(new Animated.Value(0)).current;
  const porchScale = useRef(new Animated.Value(1)).current;
  const porchTranslateX = useRef(new Animated.Value(0)).current;
  const porchTranslateY = useRef(new Animated.Value(0)).current;
  const porchOpacity = useRef(new Animated.Value(1)).current;

  const entrywayOpacity = useRef(new Animated.Value(0)).current;
  const entrywayScale = useRef(new Animated.Value(1)).current;
  const entrywayTranslateX = useRef(new Animated.Value(0)).current;
  const entrywayTranslateY = useRef(new Animated.Value(0)).current;

  const roomOpacity = useRef(new Animated.Value(0)).current;
  const roomScale = useRef(new Animated.Value(1)).current;
  const roomTranslateX = useRef(new Animated.Value(0)).current;
  const roomTranslateY = useRef(new Animated.Value(0)).current;

  const helloOpacity = useRef(new Animated.Value(0)).current;
  const invitationOpacity = useRef(new Animated.Value(0)).current;
  const welcomeOpacity = useRef(new Animated.Value(0)).current;
  const breatheOpacity = useRef(new Animated.Value(0)).current;
  const questionOpacity = useRef(new Animated.Value(0)).current;
  const headingOpacity = useRef(new Animated.Value(0)).current;
  const inputOpacity = useRef(new Animated.Value(0)).current;
  const responseOpacity = useRef(new Animated.Value(0)).current;

  const mainRoomArrivalOpacity = useRef(new Animated.Value(0)).current;
  const mainRoomResponseOpacity = useRef(new Animated.Value(0)).current;
  const mainRoomMenuOpacity = useRef(new Animated.Value(0)).current;
  const unpackOpacity = useRef(new Animated.Value(0)).current;

  const sunroomArrivalOpacity = useRef(new Animated.Value(0)).current;
  const sunroomContentOpacity = useRef(new Animated.Value(0)).current;
  const journalOpenScale = useRef(new Animated.Value(0.975)).current;
  const journalOpenOpacity = useRef(new Animated.Value(0)).current;
  const breathingCircleScale = useRef(new Animated.Value(0.72)).current;
  const breathingCircleOpacity = useRef(new Animated.Value(0.72)).current;
  const breathingRunning = useRef(false);
  const meditationTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const kitchenArrivalOpacity = useRef(new Animated.Value(0)).current;
  const kitchenContentOpacity = useRef(new Animated.Value(0)).current;
  const kitchenCardAnimations = useRef(
    Array.from({ length: 4 }, () => new Animated.Value(0)),
  ).current;

  const suggestionAnimations = useRef(
    suggestions.map(() => new Animated.Value(0)),
  ).current;
  const suggestionSelection = useRef(new Animated.Value(0)).current;
  const selectedNoteExit = useRef(new Animated.Value(0)).current;
  const selectedSuggestionRef = useRef<number | null>(null);

  useEffect(() => {
    Animated.sequence([
      Animated.timing(appOpacity, {
        toValue: 1,
        duration: 1600,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.delay(350),
      Animated.timing(helloOpacity, {
        toValue: 1,
        duration: 1000,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.delay(1400),
      Animated.timing(helloOpacity, {
        toValue: 0,
        duration: 750,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.delay(250),
      Animated.timing(invitationOpacity, {
        toValue: 1,
        duration: 1000,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, [appOpacity, helloOpacity, invitationOpacity]);

  const animateEntrywayControlsIn = () => {
    entrywayIntroActive.current = false;
    entrywayIntroAnimation.current = null;

    suggestionAnimations.forEach((animation) => animation.setValue(0));
    questionOpacity.setValue(0);
    headingOpacity.setValue(0);
    inputOpacity.setValue(1);

    Animated.sequence([
      Animated.timing(questionOpacity, {
        toValue: 1,
        duration: 820,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.delay(380),
      Animated.timing(headingOpacity, {
        toValue: 1,
        duration: 680,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.delay(260),
      Animated.stagger(
        320,
        suggestionAnimations.map((animation) =>
          Animated.timing(animation, {
            toValue: 1,
            duration: 980,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ),
      ),
    ]).start(() => setEntrywayReady(true));
  };

  const beginEntrywayExperience = () => {
    welcomeOpacity.setValue(0);
    breatheOpacity.setValue(0);
    entrywayIntroActive.current = true;

    entrywayIntroAnimation.current = Animated.sequence([
      Animated.delay(300),
      Animated.timing(welcomeOpacity, {
        toValue: 1,
        duration: 900,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.delay(1100),
      Animated.timing(welcomeOpacity, {
        toValue: 0,
        duration: 650,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.delay(220),
      Animated.timing(breatheOpacity, {
        toValue: 1,
        duration: 850,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.delay(1100),
      Animated.timing(breatheOpacity, {
        toValue: 0,
        duration: 650,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.delay(220),
    ]);

    entrywayIntroAnimation.current.start(({ finished }) => {
      if (finished) animateEntrywayControlsIn();
    });
  };

  const skipEntrywayIntro = () => {
    if (!entrywayIntroActive.current || entrywayReady || roomReached) return;

    entrywayIntroActive.current = false;
    entrywayIntroAnimation.current?.stop();
    entrywayIntroAnimation.current = null;

    welcomeOpacity.stopAnimation();
    breatheOpacity.stopAnimation();

    Animated.parallel([
      Animated.timing(welcomeOpacity, {
        toValue: 0,
        duration: 180,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(breatheOpacity, {
        toValue: 0,
        duration: 180,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start(animateEntrywayControlsIn);
  };

  const beginMainRoomExperience = () => {
    mainRoomArrivalOpacity.setValue(0);
    mainRoomResponseOpacity.setValue(0);
    mainRoomMenuOpacity.setValue(0);
    unpackOpacity.setValue(0);

    setMainRoomMessage("");
    setAdviceReflection("");
    setUnpackScope(null);
    setUnpackPlan(null);

    const currentIntent = livingRoomIntentRef.current;

    if (currentIntent === "unpack") {
      setLivingRoomStage("unpackScope");
      Animated.sequence([
        Animated.delay(140),
        Animated.timing(unpackOpacity, {
          toValue: 1,
          duration: 1150,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
      return;
    }

    setLivingRoomStage("arrival");

    Animated.sequence([
      Animated.delay(220),
      Animated.timing(mainRoomArrivalOpacity, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.delay(700),
      Animated.timing(mainRoomArrivalOpacity, {
        toValue: 0,
        duration: 350,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.delay(80),
    ]).start(() => {
      if (currentIntent === "advice") {
        setLivingRoomStage("advice");
        mainRoomResponseOpacity.setValue(0);
        Animated.timing(mainRoomResponseOpacity, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }).start();
        return;
      }

      if (currentIntent === "celebration") {
        setLivingRoomStage("celebration");
        mainRoomResponseOpacity.setValue(0);
        Animated.timing(mainRoomResponseOpacity, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }).start();
        return;
      }

      setLivingRoomStage("menu");
      mainRoomMenuOpacity.setValue(0);
      Animated.timing(mainRoomMenuOpacity, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    });
  };

  const showLivingRoomMenu = () => {
    Keyboard.dismiss();
    selectLivingRoomIntent("menu");
    setAdviceReflection("");

    Animated.parallel([
      Animated.timing(mainRoomResponseOpacity, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
      }),
      Animated.timing(unpackOpacity, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setLivingRoomStage("menu");
      mainRoomMenuOpacity.setValue(0);
      Animated.timing(mainRoomMenuOpacity, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    });
  };

  const openUnpack = () => {
    selectLivingRoomIntent("unpack");

    Animated.timing(mainRoomMenuOpacity, {
      toValue: 0,
      duration: 420,
      useNativeDriver: true,
    }).start(() => {
      setLivingRoomStage("unpackScope");
      unpackOpacity.setValue(0);
      Animated.sequence([
        Animated.delay(110),
        Animated.timing(unpackOpacity, {
          toValue: 1,
          duration: 1100,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const chooseUnpackScope = (scope: UnpackScope) => {
    setUnpackScope(scope);
    setMainRoomMessage("");
    setUnpackPlan(null);

    Animated.timing(unpackOpacity, {
      toValue: 0,
      duration: 300,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      setLivingRoomStage("unpackWriting");
      unpackOpacity.setValue(0);
      Animated.sequence([
        Animated.delay(110),
        Animated.timing(unpackOpacity, {
          toValue: 1,
          duration: 1100,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const openAdvice = () => {
    selectLivingRoomIntent("advice");
    setAdviceReflection("");

    Animated.timing(mainRoomMenuOpacity, {
      toValue: 0,
      duration: 350,
      useNativeDriver: true,
    }).start(() => {
      setLivingRoomStage("advice");
      mainRoomResponseOpacity.setValue(0);
      Animated.timing(mainRoomResponseOpacity, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    });
  };

  const respondToAdvice = () => {
    const cleaned = adviceMessage.trim();
    if (!cleaned) return;

    Keyboard.dismiss();

    const lower = cleaned.toLowerCase();
    let response =
      "That sounds like a lot to hold at once. Let’s begin with the part that feels most important to you right now.";

    if (
      lower.includes("guilty") ||
      lower.includes("failure") ||
      lower.includes("failing")
    ) {
      response =
        "It sounds like you may be carrying the situation and the way you’re judging yourself for it. We can look at what happened without turning it into a verdict about who you are.";
    } else if (
      lower.includes("text") ||
      lower.includes("message") ||
      lower.includes("call")
    ) {
      response =
        "Before deciding what to say, it may help to name what you hope the conversation will make clearer. We can keep the first step simple.";
    } else if (
      lower.includes("work") ||
      lower.includes("boss") ||
      lower.includes("job")
    ) {
      response =
        "Work can follow us home long after the day ends. Let’s separate what needs a practical next step from what does not deserve the rest of your evening.";
    } else if (
      lower.includes("relationship") ||
      lower.includes("marriage") ||
      lower.includes("boyfriend") ||
      lower.includes("girlfriend")
    ) {
      response =
        "There may be more than one truth here: what happened, how it made you feel, and what you need next. We can take those one at a time.";
    }

    setAdviceReflection(response);
    setLivingRoomStage("adviceResponse");
  };

  const createUnpackPlan = () => {
    if (!mainRoomMessage.trim() || !unpackScope) return;

    Keyboard.dismiss();

    const message = mainRoomMessage.trim();
    const scope = unpackScope;
    const planRequest = requestAIUnpackPlan(message, scope).catch((error) => {
      console.warn("Using the on-device Unpack fallback:", error);
      return buildWisdomPlan(message, scope);
    });

    Animated.timing(unpackOpacity, {
      toValue: 0,
      duration: 300,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      setLivingRoomStage("unpackSorting");
      unpackOpacity.setValue(0);

      Animated.sequence([
        Animated.delay(110),
        Animated.timing(unpackOpacity, {
          toValue: 1,
          duration: 1100,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();

      const sortingStartedAt = Date.now();

      planRequest.then((plan) => {
        const minimumSortingTime = 1850;
        const remainingTime = Math.max(
          minimumSortingTime - (Date.now() - sortingStartedAt),
          0,
        );

        setTimeout(() => {
          Animated.timing(unpackOpacity, {
            toValue: 0,
            duration: 360,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }).start(() => {
            setUnpackPlan(plan);
            setLivingRoomStage("unpackPlan");
            unpackOpacity.setValue(0);

            Animated.sequence([
              Animated.delay(120),
              Animated.timing(unpackOpacity, {
                toValue: 1,
                duration: 1150,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
              }),
            ]).start();
          });
        }, remainingTime);
      });
    });
  };

  const returnToUnpackScope = () => {
    Keyboard.dismiss();

    Animated.timing(unpackOpacity, {
      toValue: 0,
      duration: 300,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      setLivingRoomStage("unpackScope");
      unpackOpacity.setValue(0);
      Animated.sequence([
        Animated.delay(110),
        Animated.timing(unpackOpacity, {
          toValue: 1,
          duration: 1100,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const returnToLivingRoomMenu = () => {
    Keyboard.dismiss();

    Animated.timing(unpackOpacity, {
      toValue: 0,
      duration: 300,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      setLivingRoomStage("menu");
      setUnpackScope(null);
      setMainRoomMessage("");
      setUnpackPlan(null);
      mainRoomMenuOpacity.setValue(0);
      Animated.sequence([
        Animated.delay(100),
        Animated.timing(mainRoomMenuOpacity, {
          toValue: 1,
          duration: 760,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const resetSunroomExperience = () => {
    setSunroomStage("arrival");
    setSunroomActivity(null);
    setSunroomJournal("");
    setSunroomReflection("");
    setJournalBeginMode("cover");
    setJournalPrompt("");
    setGratitudeOne("");
    setGratitudeTwo("");
    setGratitudeThree("");
    setBreathingPhase("ready");
    setBreathingActive(false);
    breathingRunning.current = false;
    breathingCircleScale.stopAnimation();
    breathingCircleScale.setValue(0.72);
    breathingCircleOpacity.setValue(0.72);

    setMeditationIndex(0);
    setMeditationActive(false);
    if (meditationTimer.current) {
      clearInterval(meditationTimer.current);
      meditationTimer.current = null;
    }

    setMorningFeeling("");
    setMorningPriority("");
    setMorningRelease("");
    setMorningKindness("");

    journalOpenScale.setValue(0.975);
    journalOpenOpacity.setValue(0);
    sunroomArrivalOpacity.setValue(0);
    sunroomContentOpacity.setValue(0);
  };

  const beginSunroomExperience = () => {
    resetSunroomExperience();

    Animated.sequence([
      Animated.delay(220),
      Animated.timing(sunroomArrivalOpacity, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.delay(850),
      Animated.timing(sunroomArrivalOpacity, {
        toValue: 0,
        duration: 350,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.delay(80),
    ]).start(() => {
      setSunroomStage("menu");
      sunroomContentOpacity.setValue(0);
      Animated.timing(sunroomContentOpacity, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    });
  };

  const meditationLines = [
    "Find a comfortable place.",
    "Let your shoulders soften.",
    "There is nowhere else you need to be right now.",
    "Notice the breath already moving through you.",
    "You do not have to force the mind to become quiet.",
    "When a thought arrives, let it pass without following it.",
    "For this moment, simply stay here.",
  ];

  const openJournalCover = () => {
    setJournalBeginMode("choose");
    journalOpenScale.setValue(0.965);
    journalOpenOpacity.setValue(0);

    Animated.parallel([
      Animated.timing(journalOpenScale, {
        toValue: 1,
        duration: 340,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(journalOpenOpacity, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  };

  const runBreathingCycle = () => {
    if (!breathingRunning.current) return;

    setBreathingPhase("inhale");
    Animated.timing(breathingCircleScale, {
      toValue: 1.18,
      duration: 4000,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished || !breathingRunning.current) return;

      setBreathingPhase("hold");
      Animated.delay(2000).start(() => {
        if (!breathingRunning.current) return;

        setBreathingPhase("exhale");
        Animated.timing(breathingCircleScale, {
          toValue: 0.72,
          duration: 6000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }).start(({ finished: exhaleFinished }) => {
          if (!exhaleFinished || !breathingRunning.current) return;
          runBreathingCycle();
        });
      });
    });
  };

  const startBreathing = () => {
    breathingRunning.current = true;
    setBreathingActive(true);
    setBreathingPhase("inhale");
    breathingCircleScale.setValue(0.72);

    Animated.timing(breathingCircleOpacity, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    runBreathingCycle();
  };

  const stopBreathing = () => {
    breathingRunning.current = false;
    breathingCircleScale.stopAnimation();
    setBreathingActive(false);
    setBreathingPhase("complete");
  };

  const startMeditation = () => {
    if (meditationTimer.current) {
      clearInterval(meditationTimer.current);
    }

    setMeditationIndex(0);
    setMeditationActive(true);

    meditationTimer.current = setInterval(() => {
      setMeditationIndex((current) => {
        if (current >= meditationLines.length - 1) {
          if (meditationTimer.current) {
            clearInterval(meditationTimer.current);
            meditationTimer.current = null;
          }
          setMeditationActive(false);
          return current;
        }

        return current + 1;
      });
    }, 4300);
  };

  const stopSunroomTimers = () => {
    breathingRunning.current = false;
    breathingCircleScale.stopAnimation();
    setBreathingActive(false);

    if (meditationTimer.current) {
      clearInterval(meditationTimer.current);
      meditationTimer.current = null;
    }
    setMeditationActive(false);
  };

  const openSunroomActivity = (activity: SunroomActivity) => {
    setSunroomActivity(activity);
    setSunroomReflection("");

    Animated.timing(sunroomContentOpacity, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setSunroomStage("activity");
      sunroomContentOpacity.setValue(0);
      Animated.timing(sunroomContentOpacity, {
        toValue: 1,
        duration: 520,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start(() => {
        if (activity === "breathe") {
          setBreathingPhase("ready");
        }

        if (activity === "meditation") {
          setMeditationIndex(0);
          setMeditationActive(false);
        }
      });
    });
  };

  const returnToSunroomMenu = () => {
    Keyboard.dismiss();
    stopSunroomTimers();
    setSunroomStage("menu");
    setSunroomActivity(null);
    setSunroomReflection("");
    sunroomContentOpacity.setValue(1);
  };

  const closeSunroomMoment = (message: string) => {
    Keyboard.dismiss();
    stopSunroomTimers();
    setSunroomReflection(message);

    Animated.timing(sunroomContentOpacity, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setSunroomStage("closing");
      sunroomContentOpacity.setValue(0);
      Animated.timing(sunroomContentOpacity, {
        toValue: 1,
        duration: 520,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    });
  };

  const journalPrompts = [
    "What has your heart been trying to tell you lately?",
    "When have you felt most like yourself recently?",
    "What has been taking up more space in your mind than you would like?",
  ];

  const beginJournalPage = (
    mode: Exclude<JournalBeginMode, "choose">,
    prompt = "",
  ) => {
    setJournalBeginMode(mode);
    journalOpenOpacity.setValue(1);
    journalOpenScale.setValue(1);
    setJournalPrompt(prompt);
    setSunroomJournal("");
    setSunroomReflection("");
  };

  const closeJournalWithoutSaving = () => {
    Keyboard.dismiss();
    setJournalBeginMode("cover");
    setJournalPrompt("");
    setSunroomJournal("");
    setSunroomReflection("");
    returnToSunroomMenu();
  };

  const reflectOnJournal = () => {
    const written = sunroomJournal.trim();
    if (!written) return;

    const lower = written.toLowerCase();

    let reflection =
      "There may be more than one feeling here, and they do not all need an answer at once. Which part of what you wrote feels most important to understand?";

    if (
      lower.includes("anxious") ||
      lower.includes("worried") ||
      lower.includes("scared") ||
      lower.includes("what if")
    ) {
      reflection =
        "Some of what you wrote sounds like fear about what might happen, not only what has happened. What do you know for certain right now?";
    } else if (
      lower.includes("my fault") ||
      lower.includes("failure") ||
      lower.includes("failed") ||
      lower.includes("messed up")
    ) {
      reflection =
        "There may be a difference between what happened and how harshly you are judging yourself for it. What would the story sound like if you described only what happened?";
    } else if (
      lower.includes("overwhelmed") ||
      lower.includes("too much") ||
      lower.includes("everything")
    ) {
      reflection =
        "Several things may be tangled together here. Which one would give you the most breathing room if it became a little lighter?";
    } else if (
      lower.includes("husband") ||
      lower.includes("wife") ||
      lower.includes("partner") ||
      lower.includes("friend") ||
      lower.includes("daughter") ||
      lower.includes("son")
    ) {
      reflection =
        "There seems to be both what happened and what you needed from the other person. Which of those feels more important to name first?";
    }

    setSunroomReflection(reflection);
  };

  const kitchenActivities: Array<{
    id: KitchenActivity;
    icon: string;
    title: string;
    description: string;
    prompt: string;
  }> = [
    {
      id: "cook",
      icon: "🍳",
      title: "Help me decide what to cook",
      description: "Meals that fit your day.",
      prompt: "Tell me what kind of meal would feel manageable today.",
    },
    {
      id: "ingredients",
      icon: "🥕",
      title: "Cook with what I have",
      description: "Use what’s already in your kitchen.",
      prompt: "List what you have on hand, even if it feels random.",
    },
    {
      id: "support",
      icon: "🌿",
      title: "Find the best foods for my health",
      description: "Support your health with food.",
      prompt: "What would you like food to help support today?",
    },
    {
      id: "grocery",
      icon: "🛒",
      title: "Plan ahead",
      description: "Meal plans and grocery lists.",
      prompt: "What would make the days ahead feel easier?",
    },
  ];

  const resetKitchenExperience = () => {
    setKitchenStage("arrival");
    setKitchenActivity(null);
    setKitchenCookStep("preference");
    setKitchenMealPreference(null);
    setKitchenDietaryOptions([]);
    setKitchenTimeOption(null);
    setKitchenEnergyOption(null);
    setKitchenCustomNote("");
    setKitchenMealIdeas(null);
    setKitchenMealsLoading(false);
    setKitchenMealsError("");
    kitchenArrivalOpacity.setValue(0);
    kitchenContentOpacity.setValue(0);
    kitchenCardAnimations.forEach((animation) => animation.setValue(0));
  };

  const animateKitchenCardsIn = () => {
    kitchenCardAnimations.forEach((animation) => animation.setValue(0));

    Animated.stagger(
      120,
      kitchenCardAnimations.map((animation) =>
        Animated.timing(animation, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ),
    ).start();
  };

  const beginKitchenExperience = () => {
    resetKitchenExperience();

    Animated.sequence([
      Animated.delay(220),
      Animated.timing(kitchenArrivalOpacity, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.delay(850),
      Animated.timing(kitchenArrivalOpacity, {
        toValue: 0,
        duration: 350,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.delay(80),
    ]).start(() => {
      setKitchenStage("menu");
      kitchenContentOpacity.setValue(0);
      Animated.timing(kitchenContentOpacity, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start(animateKitchenCardsIn);
    });
  };

  const openKitchenActivity = (activity: KitchenActivity) => {
    setKitchenCookStep("preference");
    setKitchenMealPreference(null);
    setKitchenDietaryOptions([]);
    setKitchenTimeOption(null);
    setKitchenEnergyOption(null);
    setKitchenCustomNote("");
    setKitchenMealIdeas(null);
    setKitchenMealsLoading(false);
    setKitchenMealsError("");

    Animated.timing(kitchenContentOpacity, {
      toValue: 0,
      duration: 260,
      useNativeDriver: true,
    }).start(() => {
      setKitchenActivity(activity);
      setKitchenStage("activity");
      kitchenContentOpacity.setValue(0);
      Animated.timing(kitchenContentOpacity, {
        toValue: 1,
        duration: 480,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    });
  };

  const toggleKitchenDietaryOption = (option: KitchenDietaryOption) => {
    if (option === "none") {
      setKitchenDietaryOptions(["none"]);
      return;
    }

    setKitchenDietaryOptions((current) => {
      const withoutNone = current.filter((item) => item !== "none");
      return withoutNone.includes(option)
        ? withoutNone.filter((item) => item !== option)
        : [...withoutNone, option];
    });
  };

  const findKitchenMeals = async (requestMore = false) => {
    if (
      !kitchenMealPreference ||
      !kitchenTimeOption ||
      !kitchenEnergyOption ||
      kitchenMealsLoading
    ) {
      return;
    }

    const currentTitles = kitchenMealIdeas?.ideas.map((idea) => idea.title) ?? [];
    const titlesToAvoid = requestMore
      ? Array.from(new Set([...kitchenSeenMealTitles, ...currentTitles]))
      : [];

    Keyboard.dismiss();
    setKitchenMealsError("");
    setKitchenMealIdeas(null);
    setKitchenExpandedMealIndex(null);
    if (!requestMore) {
      setKitchenSeenMealTitles([]);
    }
    setKitchenMealsLoading(true);
    setKitchenCookStep("result");

    try {
      const mealIdeas = await requestAIKitchenMeals(
        kitchenMealPreference,
        kitchenTimeOption,
        kitchenEnergyOption,
        kitchenDietaryOptions,
        kitchenCustomNote,
        titlesToAvoid,
      );
      setKitchenMealIdeas(mealIdeas);
      setKitchenExpandedMealIndex(0);
      setKitchenSeenMealTitles((current) => {
        const earlierTitles = requestMore ? current : [];
        return Array.from(
          new Set([
            ...earlierTitles,
            ...titlesToAvoid,
            ...mealIdeas.ideas.map((idea) => idea.title),
          ]),
        );
      });
    } catch (error) {
      console.error("Kitchen meal request failed:", error);
      setKitchenMealsError(
        error instanceof Error
          ? error.message
          : "The Kitchen needs a moment before trying again.",
      );
    } finally {
      setKitchenMealsLoading(false);
    }
  };

  const findKitchenInventoryMeals = async (requestMore = false) => {
    const ingredients = kitchenCustomNote.trim();

    if (!ingredients || kitchenMealsLoading) {
      if (!ingredients) {
        setKitchenMealsError(
          "Add a few things you have on hand, even if the list feels random.",
        );
      }
      return;
    }

    const currentTitles = kitchenMealIdeas?.ideas.map((idea) => idea.title) ?? [];
    const titlesToAvoid = requestMore
      ? Array.from(new Set([...kitchenSeenMealTitles, ...currentTitles]))
      : [];
    const inventoryNote = [
      `The guest wants to cook primarily with these ingredients already on hand: ${ingredients}.`,
      "Treat that ingredient list as the priority. Never imply they have an unlisted ingredient. Clearly label any extra ingredient as optional, keep extras minimal, and allow common basics such as salt, pepper, oil, and water.",
      "Give three genuinely different, practical possibilities with clear steps and easy swaps. Match any time, energy, allergy, dislike, or dietary information written in the guest's list.",
    ].join("\n");

    Keyboard.dismiss();
    setKitchenMealsError("");
    setKitchenMealIdeas(null);
    setKitchenExpandedMealIndex(null);
    if (!requestMore) setKitchenSeenMealTitles([]);
    setKitchenMealsLoading(true);

    try {
      const mealIdeas = await requestAIKitchenMeals(
        kitchenMealPreference ?? "quick",
        kitchenTimeOption ?? "twenty",
        kitchenEnergyOption ?? "little",
        kitchenDietaryOptions,
        inventoryNote,
        titlesToAvoid,
      );
      setKitchenMealIdeas(mealIdeas);
      setKitchenExpandedMealIndex(0);
      setKitchenSeenMealTitles((current) =>
        Array.from(
          new Set([
            ...(requestMore ? current : []),
            ...titlesToAvoid,
            ...mealIdeas.ideas.map((idea) => idea.title),
          ]),
        ),
      );
    } catch (error) {
      console.error("Kitchen inventory request failed:", error);
      setKitchenMealsError(
        error instanceof Error
          ? error.message
          : "The Kitchen needs a moment before trying again.",
      );
    } finally {
      setKitchenMealsLoading(false);
    }
  };

  const returnToKitchenMenu = () => {
    Keyboard.dismiss();
    setKitchenActivity(null);
    setKitchenCookStep("preference");
    setKitchenMealPreference(null);
    setKitchenDietaryOptions([]);
    setKitchenTimeOption(null);
    setKitchenEnergyOption(null);
    setKitchenCustomNote("");
    setKitchenMealIdeas(null);
    setKitchenExpandedMealIndex(null);
    setKitchenSeenMealTitles([]);
    setKitchenMealsLoading(false);
    setKitchenMealsError("");
    setKitchenStage("menu");
    kitchenContentOpacity.setValue(1);
    animateKitchenCardsIn();
  };

  const openSuggestedRoom = (room: Room) => {
    Keyboard.dismiss();

    if (room === "mainroom") {
      returnToLivingRoomMenu();
      return;
    }

    Animated.parallel([
      Animated.timing(unpackOpacity, {
        toValue: 0,
        duration: 520,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(roomOpacity, {
        toValue: 0,
        duration: 520,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setSelectedRoom(room);
      pendingRoom.current = room;
      roomOpacity.setValue(0);
      roomScale.setValue(1.01);

      Animated.parallel([
        Animated.timing(roomOpacity, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(roomScale, {
          toValue: 1.035,
          duration: 900,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start(() => {
        if (room === "sunroom") beginSunroomExperience();
        if (room === "kitchen") beginKitchenExperience();
      });
    });
  };

  const finishRoomTransition = (room: Room) => {
    if (roomTransitionFinished.current) return;

    roomTransitionFinished.current = true;
    isMovingToRoom.current = false;
    setRoomReached(true);
    setRoomTransitionActive(false);

    if (room === "mainroom") {
      setTimeout(beginMainRoomExperience, 120);
    }

    if (room === "sunroom") {
      setTimeout(beginSunroomExperience, 120);
    }

    if (room === "kitchen") {
      setTimeout(beginKitchenExperience, 120);
    }
  };

  const beginRoomIntroSkipWindow = () => {
    if (roomIntroSkipTimer.current) {
      clearTimeout(roomIntroSkipTimer.current);
    }

    setRoomIntroSkipEnabled(false);
    roomIntroSkipTimer.current = setTimeout(() => {
      setRoomIntroSkipEnabled(true);
      roomIntroSkipTimer.current = null;
    }, 320);
  };

  const skipRoomIntro = () => {
    if (!isPreparingRoom.current) return;

    isPreparingRoom.current = false;
    setRoomIntroActive(false);
    setRoomIntroSkipEnabled(false);
    if (roomIntroSkipTimer.current) {
      clearTimeout(roomIntroSkipTimer.current);
      roomIntroSkipTimer.current = null;
    }
    roomIntroAnimation.current?.stop();
    roomIntroAnimation.current = null;

    questionOpacity.stopAnimation();
    headingOpacity.stopAnimation();
    inputOpacity.stopAnimation();
    responseOpacity.stopAnimation();
    suggestionSelection.stopAnimation();
    suggestionAnimations.forEach((animation) => animation.stopAnimation());

    questionOpacity.setValue(0);
    headingOpacity.setValue(0);
    inputOpacity.setValue(0);
    responseOpacity.setValue(0);
    suggestionSelection.setValue(0);
    suggestionAnimations.forEach((animation) => animation.setValue(0));

    Animated.delay(180).start(() => moveToSelectedRoom(pendingRoom.current));
  };

  const skipRoomTransition = () => {
    if (!isMovingToRoom.current || roomTransitionFinished.current) return;

    const room = pendingRoom.current;

    entrywayScale.stopAnimation();
    entrywayTranslateX.stopAnimation();
    entrywayTranslateY.stopAnimation();
    entrywayOpacity.stopAnimation();
    roomOpacity.stopAnimation();
    roomScale.stopAnimation();
    roomTranslateX.stopAnimation();
    roomTranslateY.stopAnimation();
    responseOpacity.stopAnimation();
    responseOpacity.setValue(0);

    Animated.parallel([
      Animated.timing(entrywayOpacity, {
        toValue: 0,
        duration: 450,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(roomOpacity, {
        toValue: 1,
        duration: 450,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(roomScale, {
        toValue: 1.035,
        duration: 450,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) finishRoomTransition(room);
    });
  };

  const moveToSelectedRoom = (room: Room) => {
    pendingRoom.current = room;
    isPreparingRoom.current = false;
    setRoomIntroActive(false);
    setRoomIntroSkipEnabled(false);

    if (roomIntroSkipTimer.current) {
      clearTimeout(roomIntroSkipTimer.current);
      roomIntroSkipTimer.current = null;
    }

    roomIntroAnimation.current = null;
    isMovingToRoom.current = true;
    roomTransitionFinished.current = false;
    setRoomTransitionActive(true);

    Animated.parallel([
      Animated.timing(selectedNoteExit, {
        toValue: 1,
        duration: 4800,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
        useNativeDriver: true,
      }),

      Animated.timing(entrywayScale, {
        toValue: 1.58,
        duration: 5600,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),

      Animated.timing(entrywayTranslateX, {
        toValue: 52,
        duration: 5600,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),

      Animated.timing(entrywayTranslateY, {
        toValue: 92,
        duration: 5600,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),

      Animated.sequence([
        Animated.delay(3000),
        Animated.parallel([
          Animated.timing(entrywayOpacity, {
            toValue: 0,
            duration: 2600,
            easing: Easing.inOut(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(roomOpacity, {
            toValue: 1,
            duration: 2600,
            easing: Easing.inOut(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]).start(({ finished }) => {
      if (finished) {
        setSelectedSuggestionIndex(null);
        selectedSuggestionRef.current = null;
        suggestionSelection.setValue(0);
        finishRoomTransition(room);
      }
    });
  };

  const openLivingRoomConversation = (index: number) => {
    if (isResponding) return;

    setIsResponding(true);
    setSelectedEntryThought("");
    setSelectedSuggestionIndex(index);
    selectedSuggestionRef.current = index;
    suggestionSelection.setValue(0);
    selectedNoteExit.setValue(0);

    selectLivingRoomIntent("advice");
    setAdviceMessage("");
    setGuidance({
      room: "mainroom",
      acknowledgement: "I’m here with you.",
      transition: "What’s on your mind?",
    });
    setSelectedRoom("mainroom");
    pendingRoom.current = "mainroom";
    isPreparingRoom.current = true;
    setRoomIntroActive(true);
    beginRoomIntroSkipWindow();

    roomIntroAnimation.current = Animated.sequence([
      Animated.timing(suggestionSelection, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.delay(180),
      Animated.parallel([
        ...suggestionAnimations.map((animation, suggestionIndex) =>
          suggestionIndex === index
            ? Animated.delay(0)
            : Animated.timing(animation, {
                toValue: 0,
                duration: 1100,
                easing: Easing.inOut(Easing.ease),
                useNativeDriver: true,
              }),
        ),
        Animated.timing(headingOpacity, {
          toValue: 0,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(questionOpacity, {
          toValue: 0,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(inputOpacity, {
          toValue: 0,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(700),
    ]);

    roomIntroAnimation.current.start(({ finished }) => {
      if (finished) moveToSelectedRoom("mainroom");
    });
  };

  const chooseSuggestion = (suggestionText: string, index: number) => {
    if (isResponding) return;

    setSelectedSuggestionIndex(index);
    selectedSuggestionRef.current = index;
    suggestionSelection.setValue(0);
    selectedNoteExit.setValue(0);

    Animated.timing(suggestionSelection, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => submitMessage(suggestionText, true));
  };

  const submitMessage = (messageOverride?: string, fromSuggestion = false) => {
    const cleanedMessage = (messageOverride ?? message).trim();
    if (!cleanedMessage || isResponding) return;

    Keyboard.dismiss();
    setIsResponding(true);

    const normalizedMessage = cleanedMessage.toLowerCase();
    const isDirectUnpack =
      normalizedMessage === "take me straight to unpack." ||
      normalizedMessage === "i need to unpack";
    const isAdvice = normalizedMessage === "i need advice about something.";
    const isCelebration =
      normalizedMessage === "i have something to celebrate.";

    const understood = understandNeed(cleanedMessage);

    let nextIntent: LivingRoomIntent = "menu";

    if (isDirectUnpack) {
      nextIntent = "unpack";
    } else if (isAdvice) {
      nextIntent = "advice";
    } else if (isCelebration) {
      nextIntent = "celebration";
    } else if (understood.room === "mainroom") {
      nextIntent = "advice";
    }

    const result: Guidance = isDirectUnpack
      ? {
          room: "mainroom",
          acknowledgement:
            "Absolutely. Let’s make a little room around everything you’re carrying.",
          transition: "We’ll head straight to Unpack.",
        }
      : isAdvice
        ? {
            room: "mainroom",
            acknowledgement: "Of course. We can take it one piece at a time.",
            transition: "Let’s find a quiet place to talk it through.",
          }
        : understood;

    selectLivingRoomIntent(nextIntent);

    if (nextIntent === "advice") {
      setAdviceMessage(isAdvice ? "" : cleanedMessage);
    } else {
      setAdviceMessage("");
    }

    if (result.room === "mainroom") {
      setSelectedEntryThought(cleanedMessage);
    }

    setGuidance(result);
    setSelectedRoom(result.room);
    pendingRoom.current = result.room;
    isPreparingRoom.current = true;
    setRoomIntroActive(true);
    beginRoomIntroSkipWindow();

    if (fromSuggestion) {
      Keyboard.dismiss();
      setMessage("");

      const chosenIndex = selectedSuggestionRef.current;

      roomIntroAnimation.current = Animated.sequence([
        Animated.parallel([
          Animated.timing(questionOpacity, {
            toValue: 0,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(headingOpacity, {
            toValue: 0,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(inputOpacity, {
            toValue: 0,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          ...suggestionAnimations.map((animation, suggestionIndex) =>
            suggestionIndex === chosenIndex
              ? Animated.delay(0)
              : Animated.timing(animation, {
                  toValue: 0,
                  duration: 1100,
                  easing: Easing.inOut(Easing.ease),
                  useNativeDriver: true,
                }),
          ),
        ]),
        Animated.delay(700),
      ]);

      roomIntroAnimation.current.start(({ finished }) => {
        if (finished) moveToSelectedRoom(result.room);
      });
      return;
    }

    roomIntroAnimation.current = Animated.sequence([
      Animated.parallel([
        Animated.timing(questionOpacity, {
          toValue: 0,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.timing(inputOpacity, {
          toValue: 0,
          duration: 450,
          useNativeDriver: true,
        }),
        ...suggestionAnimations.map((animation) =>
          Animated.timing(animation, {
            toValue: 0,
            duration: 350,
            useNativeDriver: true,
          }),
        ),
      ]),
      Animated.delay(175),
      Animated.timing(responseOpacity, {
        toValue: 1,
        duration: 850,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.delay(1800),
      Animated.timing(responseOpacity, {
        toValue: 0,
        duration: 550,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.delay(720),
    ]);

    roomIntroAnimation.current.start(({ finished }) => {
      if (finished) moveToSelectedRoom(result.room);
    });
  };

  const returnToEntryway = () => {
    Keyboard.dismiss();
    stopSunroomTimers();

    isMovingToRoom.current = false;
    roomTransitionFinished.current = false;
    isPreparingRoom.current = false;
    setRoomIntroActive(false);
    setRoomIntroSkipEnabled(false);
    if (roomIntroSkipTimer.current) {
      clearTimeout(roomIntroSkipTimer.current);
      roomIntroSkipTimer.current = null;
    }
    roomIntroAnimation.current?.stop();
    roomIntroAnimation.current = null;
    pendingRoom.current = "mainroom";

    setRoomTransitionActive(false);
    setRoomReached(false);
    setSelectedRoom("mainroom");
    setGuidance(null);
    setIsResponding(false);
    setSelectedSuggestionIndex(null);
    selectedSuggestionRef.current = null;
    selectLivingRoomIntent("menu");
    setLivingRoomStage("arrival");
    setAdviceMessage("");
    setAdviceReflection("");
    setMainRoomMessage("");
    setUnpackScope(null);
    setUnpackPlan(null);
    setEntrywayReady(false);
    entrywayIntroActive.current = false;
    entrywayIntroAnimation.current?.stop();
    entrywayIntroAnimation.current = null;

    entrywayScale.setValue(1);
    entrywayTranslateX.setValue(0);
    entrywayTranslateY.setValue(0);
    entrywayOpacity.setValue(0);

    roomOpacity.setValue(0);
    roomScale.setValue(1);
    roomTranslateX.setValue(0);
    roomTranslateY.setValue(0);

    suggestionSelection.setValue(0);
    selectedNoteExit.setValue(0);
    suggestionAnimations.forEach((animation) => {
      animation.stopAnimation();
      animation.setValue(0);
    });

    questionOpacity.setValue(0);
    headingOpacity.setValue(0);
    inputOpacity.setValue(1);
    responseOpacity.setValue(0);
    mainRoomArrivalOpacity.setValue(0);
    mainRoomResponseOpacity.setValue(0);
    mainRoomMenuOpacity.setValue(0);
    unpackOpacity.setValue(0);

    Animated.timing(entrywayOpacity, {
      toValue: 1,
      duration: 650,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      Animated.delay(120).start(animateEntrywayControlsIn);
    });
  };

  const finishPorchArrival = () => {
    if (porchArrivalFinished.current) return;

    porchArrivalFinished.current = true;
    setPorchFinished(true);
    beginEntrywayExperience();
  };

  const skipPorchArrival = () => {
    if (!isEntering.current || porchFinished || porchArrivalFinished.current)
      return;

    invitationOpacity.stopAnimation();
    porchScale.stopAnimation();
    porchTranslateX.stopAnimation();
    porchTranslateY.stopAnimation();
    porchOpacity.stopAnimation();
    entrywayOpacity.stopAnimation();

    Animated.parallel([
      Animated.timing(invitationOpacity, {
        toValue: 0,
        duration: 180,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(porchScale, {
        toValue: 2.45,
        duration: 900,
        easing: Easing.out(Easing.sin),
        useNativeDriver: true,
      }),
      Animated.timing(porchTranslateX, {
        toValue: -155,
        duration: 900,
        easing: Easing.out(Easing.sin),
        useNativeDriver: true,
      }),
      Animated.timing(porchTranslateY, {
        toValue: 155,
        duration: 900,
        easing: Easing.out(Easing.sin),
        useNativeDriver: true,
      }),
      Animated.timing(porchOpacity, {
        toValue: 0,
        duration: 900,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(entrywayOpacity, {
        toValue: 1,
        duration: 900,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) finishPorchArrival();
    });
  };

  const enterHouse = () => {
    if (isEntering.current || porchFinished) return;
    isEntering.current = true;

    Animated.sequence([
      Animated.timing(invitationOpacity, {
        toValue: 0,
        duration: 500,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(porchScale, {
          toValue: 2.45,
          duration: 6500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(porchTranslateX, {
          toValue: -155,
          duration: 6500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(porchTranslateY, {
          toValue: 155,
          duration: 6500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(100),
      Animated.parallel([
        Animated.timing(porchOpacity, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(entrywayOpacity, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ]).start(({ finished }) => {
      if (finished) finishPorchArrival();
    });
  };

  return (
    <View
      style={styles.touchScreen}
      onTouchEnd={() => {
        if (
          porchFinished &&
          !entrywayReady &&
          !roomReached &&
          entrywayIntroActive.current
        ) {
          skipEntrywayIntro();
          return;
        }

        if (isMovingToRoom.current) {
          skipRoomTransition();
          return;
        }

        if (porchFinished || roomReached) return;

        if (isEntering.current) {
          skipPorchArrival();
        } else {
          enterHouse();
        }
      }}
    >
      <Animated.View style={[styles.container, { opacity: appOpacity }]}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.roomCameraLayer,
            {
              transform: [
                { translateX: roomTranslateX },
                { translateY: roomTranslateY },
              ],
            },
          ]}
        >
          <RoomScene
            roomOpacity={roomOpacity}
            roomScale={roomScale}
            roomImage={getRoomImage(selectedRoom)}
          />
        </Animated.View>

        <Entryway
          entrywayOpacity={entrywayOpacity}
          entrywayTranslateX={entrywayTranslateX}
          entrywayTranslateY={entrywayTranslateY}
          entrywayScale={entrywayScale}
          entrywayImage={entrywayImage}
        />

        <FrontPorch
          porchFinished={porchFinished}
          porchOpacity={porchOpacity}
          porchTranslateX={porchTranslateX}
          porchTranslateY={porchTranslateY}
          porchScale={porchScale}
          helloOpacity={helloOpacity}
          invitationOpacity={invitationOpacity}
        />

        {porchFinished &&
          !entrywayReady &&
          !roomReached &&
          !roomTransitionActive && (
            <View pointerEvents="none" style={styles.wordsContainer}>
              <Animated.Text
                style={[styles.entrywayText, { opacity: welcomeOpacity }]}
              >
                come on in.
              </Animated.Text>

              <Animated.Text
                style={[styles.entrywaySubText, { opacity: breatheOpacity }]}
              >
                I’m glad you’re here.
              </Animated.Text>
            </View>
          )}

        {porchFinished && !roomReached && (
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.conversationLayer}
            pointerEvents="box-none"
          >
            <Animated.Text
              pointerEvents="none"
              style={[styles.questionText, { opacity: questionOpacity }]}
            >
              how can I be here for you today?
            </Animated.Text>

            <Animated.View style={styles.entrywayPanel}>
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.panelContent}
              >
                <Animated.Text
                  style={[
                    styles.suggestionHeading,
                    { opacity: headingOpacity },
                  ]}
                >
                  choose the note that feels like you
                </Animated.Text>

                <View style={styles.suggestionGrid}>
                  {suggestions.map((suggestion, index) => {
                    const flutterDirection = index % 2 === 0 ? -1 : 1;
                    const selectionOpacity =
                      selectedSuggestionIndex === null ||
                      selectedSuggestionIndex === index
                        ? 1
                        : suggestionSelection.interpolate({
                            inputRange: [0, 1],
                            outputRange: [1, 0.38],
                          });
                    const selectedExitOpacity =
                      selectedSuggestionIndex === index
                        ? selectedNoteExit.interpolate({
                            inputRange: [0, 1],
                            outputRange: [1, 0],
                          })
                        : 1;

                    const animatedStyle = {
                      opacity: Animated.multiply(
                        Animated.multiply(
                          suggestionAnimations[index],
                          selectionOpacity,
                        ),
                        selectedExitOpacity,
                      ),
                      transform: [
                        {
                          translateY: suggestionAnimations[index].interpolate({
                            inputRange: [0, 1],
                            outputRange: [22, 0],
                          }),
                        },
                        {
                          translateX: suggestionAnimations[index].interpolate({
                            inputRange: [0, 1],
                            outputRange: [flutterDirection * 2, 0],
                          }),
                        },
                        {
                          rotate: suggestionAnimations[index].interpolate({
                            inputRange: [0, 1],
                            outputRange: [
                              `${flutterDirection * 0.18}deg`,
                              "0deg",
                            ],
                          }),
                        },
                        {
                          scale: suggestionAnimations[index].interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.975, 1],
                          }),
                        },
                        {
                          translateY:
                            selectedSuggestionIndex === index
                              ? suggestionSelection.interpolate({
                                  inputRange: [0, 1],
                                  outputRange: [0, -7],
                                })
                              : 0,
                        },
                        {
                          scale:
                            selectedSuggestionIndex === index
                              ? suggestionSelection.interpolate({
                                  inputRange: [0, 1],
                                  outputRange: [1, 1.02],
                                })
                              : 1,
                        },
                        {
                          translateY:
                            selectedSuggestionIndex === index
                              ? selectedNoteExit.interpolate({
                                  inputRange: [0, 1],
                                  outputRange: [0, -5],
                                })
                              : 0,
                        },
                        {
                          scale:
                            selectedSuggestionIndex === index
                              ? selectedNoteExit.interpolate({
                                  inputRange: [0, 1],
                                  outputRange: [1, 0.985],
                                })
                              : 1,
                        },
                      ],
                    };

                    return (
                      <Animated.View
                        key={suggestion.text}
                        style={[
                          styles.suggestionCardWrapper,
                          index >= 4 && styles.bottomSuggestionCardWrapper,
                          animatedStyle,
                        ]}
                      >
                        <TouchableOpacity
                          activeOpacity={0.76}
                          onPress={() =>
                            chooseSuggestion(suggestion.text, index)
                          }
                          disabled={isResponding}
                          accessibilityRole="button"
                          accessibilityLabel={suggestion.text}
                          accessibilityHint="Opens the room that matches this need"
                          style={styles.suggestionCard}
                        >
                          <Image
                            source={sageStickyNote}
                            resizeMode="stretch"
                            style={styles.suggestionCardImage}
                          />
                          <View
                            pointerEvents="none"
                            style={styles.suggestionCardTint}
                          />
                          <Text
                            style={styles.suggestionText}
                            allowFontScaling={false}
                          >
                            {suggestion.lines.join("\n")}
                          </Text>
                        </TouchableOpacity>
                      </Animated.View>
                    );
                  })}
                </View>
              </ScrollView>
            </Animated.View>

            {guidance && (
              <Animated.View
                pointerEvents="none"
                style={[styles.responseCard, { opacity: responseOpacity }]}
              >
                <Text style={styles.responseText}>
                  {guidance.acknowledgement}
                </Text>
                <Text style={styles.responseTransition}>
                  {guidance.transition}
                </Text>
              </Animated.View>
            )}
          </KeyboardAvoidingView>
        )}

        {roomReached && selectedRoom === "mainroom" && (
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.mainRoomLayer}
            pointerEvents="box-none"
          >
            {USE_NEW_LIVING_ROOM_ARRIVAL &&
            livingRoomStage !== "menu" &&
            !livingRoomStage.startsWith("unpack") ? (
              <LivingRoomArrival
                entryThought={selectedEntryThought}
                acknowledgement={
                  guidance?.acknowledgement ?? "I’m here with you."
                }
                invitation={
                  selectedEntryThought.trim()
                    ? "What feels heaviest about it right now?"
                    : "What’s on your mind?"
                }
                onReturnToEntryway={returnToEntryway}
              />
            ) : (
              <LivingRoom
                livingRoomStage={livingRoomStage}
                styles={styles}
                mainRoomResponseOpacity={mainRoomResponseOpacity}
                mainRoomMenuOpacity={mainRoomMenuOpacity}
                adviceMessage={adviceMessage}
                adviceReflection={adviceReflection}
                setAdviceMessage={setAdviceMessage}
                respondToAdvice={respondToAdvice}
                onKeepTalking={() => setLivingRoomStage("advice")}
                showLivingRoomMenu={showLivingRoomMenu}
                openUnpack={openUnpack}
                openAdvice={openAdvice}
                unpackOpacity={unpackOpacity}
                chooseUnpackScope={chooseUnpackScope}
                returnToLivingRoomMenu={returnToLivingRoomMenu}
                unpackScope={unpackScope}
                mainRoomMessage={mainRoomMessage}
                setMainRoomMessage={setMainRoomMessage}
                createUnpackPlan={createUnpackPlan}
                returnToUnpackScope={returnToUnpackScope}
                unpackPlan={unpackPlan}
                onOpenSuggestedRoom={openSuggestedRoom}
              />
            )}
          </KeyboardAvoidingView>
        )}

        {roomReached && selectedRoom === "sunroom" && (
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.sunroomLayer}
            pointerEvents="box-none"
          >
            {sunroomStage === "arrival" && (
              <Animated.Text
                pointerEvents="none"
                style={[
                  styles.sunroomArrivalText,
                  { opacity: sunroomArrivalOpacity },
                ]}
              >
                there’s no rush.
              </Animated.Text>
            )}

            {sunroomStage === "menu" && (
              <Animated.View
                style={[
                  styles.sunroomMenuShell,
                  { opacity: sunroomContentOpacity },
                ]}
              >
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.sunroomMenuContent}
                >
                  <Text style={styles.sunroomMenuTitle}>
                    How would you like to spend this quiet moment?
                  </Text>

                  <View style={styles.sunroomGrid}>
                    <TouchableOpacity
                      activeOpacity={0.82}
                      onPress={() => openSunroomActivity("journal")}
                      style={styles.sunroomCard}
                    >
                      <Text style={styles.sunroomCardIcon}>✎</Text>
                      <Text style={styles.sunroomCardTitle}>Journal</Text>
                      <Text style={styles.sunroomCardText}>
                        Put what’s on your heart into words.
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.82}
                      onPress={() => openSunroomActivity("meditation")}
                      style={styles.sunroomCard}
                    >
                      <Text style={styles.sunroomCardIcon}>◌</Text>
                      <Text style={styles.sunroomCardTitle}>
                        Guided Meditation
                      </Text>
                      <Text style={styles.sunroomCardText}>
                        Let your mind settle for a few minutes.
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.82}
                      onPress={() => openSunroomActivity("gratitude")}
                      style={styles.sunroomCard}
                    >
                      <Text style={styles.sunroomCardIcon}>♡</Text>
                      <Text style={styles.sunroomCardTitle}>Gratitude</Text>
                      <Text style={styles.sunroomCardText}>
                        Notice what feels steady or meaningful today.
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.82}
                      onPress={() => openSunroomActivity("morningReset")}
                      style={styles.sunroomCard}
                    >
                      <Text style={styles.sunroomCardIcon}>☀</Text>
                      <Text style={styles.sunroomCardTitle}>
                        Today's Intention
                      </Text>
                      <Text style={styles.sunroomCardText}>
                        Set the tone for the day ahead.
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.82}
                      onPress={() => openSunroomActivity("breathe")}
                      style={styles.sunroomCard}
                    >
                      <Text style={styles.sunroomCardIcon}>≈</Text>
                      <Text style={styles.sunroomCardTitle}>Breathe</Text>
                      <Text style={styles.sunroomCardText}>
                        Take a quiet moment to steady yourself.
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.82}
                      onPress={() => openSunroomActivity("encouragement")}
                      style={styles.sunroomCard}
                    >
                      <Text style={styles.sunroomCardIcon}>✦</Text>
                      <Text style={styles.sunroomCardTitle}>
                        Daily Encouragement
                      </Text>
                      <Text style={styles.sunroomCardText}>
                        Receive a few words for where you are today.
                      </Text>
                    </TouchableOpacity>

                    {christianEncouragementEnabled && (
                      <>
                        <TouchableOpacity
                          activeOpacity={0.82}
                          onPress={() => openSunroomActivity("prayer")}
                          style={styles.sunroomCard}
                        >
                          <Text style={styles.sunroomCardIcon}>🙏</Text>
                          <Text style={styles.sunroomCardTitle}>Prayer</Text>
                          <Text style={styles.sunroomCardText}>
                            Bring what’s on your heart into a quiet moment with
                            God.
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          activeOpacity={0.82}
                          onPress={() => openSunroomActivity("scripture")}
                          style={styles.sunroomCard}
                        >
                          <Text style={styles.sunroomCardIcon}>✧</Text>
                          <Text style={styles.sunroomCardTitle}>
                            Scripture Reflection
                          </Text>
                          <Text style={styles.sunroomCardText}>
                            Spend a few moments with a verse and reflection.
                          </Text>
                        </TouchableOpacity>
                      </>
                    )}
                  </View>
                </ScrollView>
              </Animated.View>
            )}

            {sunroomStage === "activity" && sunroomActivity === "journal" && (
              <Animated.View
                style={[
                  styles.journalScene,
                  { opacity: sunroomContentOpacity },
                ]}
              >
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={returnToSunroomMenu}
                  style={styles.journalBackToSunroom}
                  accessibilityRole="button"
                  accessibilityLabel="Back to the Sunroom"
                >
                  <Text style={styles.journalBackToSunroomText}>
                    ‹ back to the sunroom
                  </Text>
                </TouchableOpacity>

                {journalBeginMode === "cover" ? (
                  <TouchableOpacity
                    activeOpacity={0.92}
                    onPress={openJournalCover}
                    style={styles.journalBookClosed}
                  >
                    <View style={styles.journalBookSpine} />
                    <View style={styles.journalBookPageEdge} />
                    <View style={styles.journalBookHighlight} />
                    <View style={styles.journalBookCoverContent}>
                      <Text style={styles.journalEmbossedLeaf}>❧</Text>
                      <Text style={styles.journalTapHint}>
                        tap the journal to open
                      </Text>
                    </View>
                    <View style={styles.journalRibbonClosed} />
                  </TouchableOpacity>
                ) : journalBeginMode === "choose" ? (
                  <Animated.View
                    style={[
                      styles.journalOpenBook,
                      {
                        opacity: journalOpenOpacity,
                        transform: [{ scale: journalOpenScale }],
                      },
                    ]}
                  >
                    <ScrollView
                      showsVerticalScrollIndicator={false}
                      contentContainerStyle={styles.journalFirstPage}
                    >
                      <Text style={styles.journalInsideLeaf}>❧</Text>
                      <Text style={styles.journalCoverNote}>
                        This journal is yours.
                      </Text>
                      <Text style={styles.journalCoverBody}>
                        There is no right way to fill these pages.
                      </Text>

                      {[
                        [
                          "Blank Page",
                          "Write whatever comes.",
                          () => beginJournalPage("free"),
                        ],
                        [
                          "Today’s Reflection",
                          "One quiet question for today.",
                          () =>
                            beginJournalPage(
                              "reflection",
                              "What has your heart been trying to tell you lately?",
                            ),
                        ],
                        [
                          "Help Me Begin",
                          "Give me a gentle prompt.",
                          () => setJournalBeginMode("help"),
                        ],
                      ].map(([title, detail, action]) => (
                        <View
                          key={String(title)}
                          style={styles.journalPaperDivider}
                        >
                          <TouchableOpacity
                            activeOpacity={0.82}
                            onPress={action as () => void}
                            style={styles.journalPaperDividerInner}
                          >
                            <Text style={styles.journalPaperDividerTitle}>
                              {title as string}
                            </Text>
                            <Text style={styles.journalPaperDividerText}>
                              {detail as string}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      ))}

                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => setJournalBeginMode("cover")}
                        style={styles.journalCloseTextButton}
                      >
                        <Text style={styles.journalCloseText}>
                          close journal
                        </Text>
                      </TouchableOpacity>
                    </ScrollView>
                    <View style={styles.journalRibbonOpen} />
                  </Animated.View>
                ) : journalBeginMode === "help" ? (
                  <Animated.View
                    style={[
                      styles.journalOpenBook,
                      {
                        opacity: sunroomContentOpacity,
                        transform: [{ scale: 1 }],
                      },
                    ]}
                  >
                    <ScrollView
                      showsVerticalScrollIndicator={false}
                      contentContainerStyle={styles.journalPage}
                    >
                      <Text style={styles.journalDate}>
                        {new Date().toLocaleDateString(undefined, {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </Text>
                      <Text style={styles.journalPageHeading}>
                        Choose a gentle place to begin.
                      </Text>
                      {journalPrompts.map((prompt, index) => (
                        <TouchableOpacity
                          key={prompt}
                          activeOpacity={0.82}
                          onPress={() => beginJournalPage("help", prompt)}
                          style={[
                            styles.journalPromptSlip,
                            index === 1 && styles.journalPromptSlipTiltRight,
                          ]}
                        >
                          <Text style={styles.journalPromptSlipText}>
                            {prompt}
                          </Text>
                        </TouchableOpacity>
                      ))}
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => setJournalBeginMode("choose")}
                        style={styles.journalCloseTextButton}
                      >
                        <Text style={styles.journalCloseText}>
                          back to the first page
                        </Text>
                      </TouchableOpacity>
                    </ScrollView>
                    <View style={styles.journalRibbonOpen} />
                  </Animated.View>
                ) : (
                  <Animated.View
                    style={[
                      styles.journalOpenBook,
                      {
                        opacity: sunroomContentOpacity,
                        transform: [{ scale: 1 }],
                      },
                    ]}
                  >
                    <ScrollView
                      showsVerticalScrollIndicator={false}
                      keyboardShouldPersistTaps="handled"
                      contentContainerStyle={styles.journalWritingPage}
                    >
                      <Text style={styles.journalDate}>
                        {new Date().toLocaleDateString(undefined, {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </Text>
                      {journalBeginMode === "free" ? (
                        <View style={styles.journalBlankPageSpacer} />
                      ) : (
                        <Text style={styles.journalPageHeading}>
                          {journalBeginMode === "reflection"
                            ? "Today’s Reflection"
                            : "A place to begin"}
                        </Text>
                      )}
                      {journalPrompt ? (
                        <Text style={styles.journalSelectedPrompt}>
                          {journalPrompt}
                        </Text>
                      ) : null}
                      <View
                        style={[
                          styles.journalWritingSheet,
                          journalBeginMode === "free" &&
                            styles.journalWritingSheetBlank,
                        ]}
                      >
                        <View
                          pointerEvents="none"
                          style={styles.journalLineLayer}
                        >
                          {Array.from({ length: 12 }).map((_, index) => (
                            <View
                              key={`journal-line-${index}`}
                              style={styles.journalRule}
                            />
                          ))}
                        </View>
                        <TextInput
                          value={sunroomJournal}
                          onChangeText={setSunroomJournal}
                          placeholder=""
                          placeholderTextColor="rgba(78, 67, 56, 0.38)"
                          multiline
                          maxLength={5000}
                          textAlignVertical="top"
                          style={styles.journalWritingArea}
                        />
                      </View>
                      {sunroomReflection ? (
                        <View style={styles.journalReflectionNote}>
                          <Text style={styles.journalReflectionNoteTitle}>
                            A gentle reflection
                          </Text>
                          <Text style={styles.journalReflectionNoteText}>
                            {sunroomReflection}
                          </Text>
                        </View>
                      ) : null}

                      {sunroomJournal.trim() ? (
                        <>
                          <Text style={styles.journalContinueQuestion}>
                            What would feel most helpful now?
                          </Text>
                          <View style={styles.journalBookmarkActions}>
                            <TouchableOpacity
                              activeOpacity={0.82}
                              onPress={reflectOnJournal}
                              style={[
                                styles.journalBookmark,
                                styles.journalBookmarkSage,
                              ]}
                            >
                              <Text style={styles.journalActionTitle}>
                                Help me make sense of this
                              </Text>
                              <Text style={styles.journalActionDetail}>
                                A thoughtful reflection and one useful question.
                              </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                              activeOpacity={0.82}
                              onPress={() =>
                                closeSunroomMoment(
                                  "This page can stay here. You can come back to it when you need to.",
                                )
                              }
                              style={[
                                styles.journalBookmark,
                                styles.journalBookmarkCream,
                              ]}
                            >
                              <Text style={styles.journalActionTitle}>
                                Keep this page
                              </Text>
                              <Text style={styles.journalActionDetail}>
                                Leave this writing with the journal.
                              </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                              activeOpacity={0.82}
                              onPress={() => {
                                setSunroomJournal("");
                                setSunroomReflection("");
                                closeSunroomMoment(
                                  "You got it out. The page has been cleared.",
                                );
                              }}
                              style={[
                                styles.journalBookmark,
                                styles.journalBookmarkSoft,
                              ]}
                            >
                              <Text style={styles.journalActionTitle}>
                                Let it go
                              </Text>
                              <Text style={styles.journalActionDetail}>
                                Clear this page after getting it out.
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </>
                      ) : null}
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => setJournalBeginMode("choose")}
                        style={styles.journalCloseTextButton}
                      >
                        <Text style={styles.journalCloseText}>
                          return to the first page
                        </Text>
                      </TouchableOpacity>
                    </ScrollView>
                    <View style={styles.journalRibbonOpen} />
                  </Animated.View>
                )}
              </Animated.View>
            )}

            {sunroomStage === "activity" && sunroomActivity === "gratitude" && (
              <Animated.View
                style={[
                  styles.sunroomActivityShell,
                  { opacity: sunroomContentOpacity },
                ]}
              >
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={styles.sunroomActivityContent}
                >
                  <Text style={styles.sunroomActivityTitle}>Gratitude</Text>
                  <Text style={styles.sunroomActivityPrompt}>
                    Notice whatever is here. One thing is enough.
                  </Text>

                  {[gratitudeOne, gratitudeTwo, gratitudeThree].map(
                    (value, index) => (
                      <TextInput
                        key={`gratitude-${index}`}
                        value={value}
                        onChangeText={
                          index === 0
                            ? setGratitudeOne
                            : index === 1
                              ? setGratitudeTwo
                              : setGratitudeThree
                        }
                        placeholder={
                          index === 0
                            ? "something steady..."
                            : index === 1
                              ? "something meaningful..."
                              : "something small..."
                        }
                        placeholderTextColor="rgba(86, 76, 65, 0.44)"
                        style={styles.sunroomSingleInput}
                      />
                    ),
                  )}

                  <TouchableOpacity
                    activeOpacity={0.82}
                    disabled={
                      !gratitudeOne.trim() &&
                      !gratitudeTwo.trim() &&
                      !gratitudeThree.trim()
                    }
                    onPress={() =>
                      closeSunroomMoment(
                        "Thank you for noticing what was here.",
                      )
                    }
                    style={[
                      styles.sunroomPrimaryButton,
                      !gratitudeOne.trim() &&
                        !gratitudeTwo.trim() &&
                        !gratitudeThree.trim() &&
                        styles.sunroomDisabledButton,
                    ]}
                  >
                    <Text style={styles.sunroomPrimaryButtonText}>
                      Hold this moment
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={returnToSunroomMenu}
                    style={styles.sunroomTextButton}
                  >
                    <Text style={styles.sunroomTextButtonText}>
                      choose another quiet moment
                    </Text>
                  </TouchableOpacity>
                </ScrollView>
              </Animated.View>
            )}

            {sunroomStage === "activity" && sunroomActivity === "breathe" && (
              <BreathingCircle onClose={returnToSunroomMenu} />
            )}

            {sunroomStage === "activity" &&
              sunroomActivity === "meditation" && (
                <Animated.View
                  style={[
                    styles.meditationExperience,
                    { opacity: sunroomContentOpacity },
                  ]}
                >
                  <Text style={styles.sunroomActivityTitle}>
                    Guided Meditation
                  </Text>

                  <View style={styles.meditationQuietSpace}>
                    <Animated.Text style={styles.meditationLine}>
                      {meditationLines[meditationIndex]}
                    </Animated.Text>
                  </View>

                  {!meditationActive &&
                    meditationIndex < meditationLines.length - 1 && (
                      <TouchableOpacity
                        activeOpacity={0.82}
                        onPress={startMeditation}
                        style={styles.sunroomPrimaryButton}
                      >
                        <Text style={styles.sunroomPrimaryButtonText}>
                          begin this quiet moment
                        </Text>
                      </TouchableOpacity>
                    )}

                  {!meditationActive &&
                    meditationIndex === meditationLines.length - 1 && (
                      <Text style={styles.meditationClosing}>
                        I hope this quiet stays with you for a little while.
                      </Text>
                    )}

                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={returnToSunroomMenu}
                    style={styles.sunroomTextButton}
                  >
                    <Text style={styles.sunroomTextButtonText}>
                      choose another quiet moment
                    </Text>
                  </TouchableOpacity>
                </Animated.View>
              )}

            {sunroomStage === "activity" &&
              sunroomActivity === "morningReset" && (
                <Animated.View
                  style={[
                    styles.sunroomActivityShell,
                    { opacity: sunroomContentOpacity },
                  ]}
                >
                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={styles.sunroomActivityContent}
                  >
                    <Text style={styles.sunroomActivityTitle}>
                      Morning Reset
                    </Text>
                    <Text style={styles.sunroomActivityPrompt}>
                      You do not have to plan every hour. Let’s simply set the
                      tone for what comes next.
                    </Text>

                    <TextInput
                      value={morningFeeling}
                      onChangeText={setMorningFeeling}
                      placeholder="How would you like today to feel?"
                      placeholderTextColor="rgba(86, 76, 65, 0.44)"
                      style={styles.sunroomSingleInput}
                    />
                    <TextInput
                      value={morningPriority}
                      onChangeText={setMorningPriority}
                      placeholder="What matters most today?"
                      placeholderTextColor="rgba(86, 76, 65, 0.44)"
                      style={styles.sunroomSingleInput}
                    />
                    <TextInput
                      value={morningRelease}
                      onChangeText={setMorningRelease}
                      placeholder="What can you give yourself permission to release?"
                      placeholderTextColor="rgba(86, 76, 65, 0.44)"
                      style={styles.sunroomSingleInput}
                    />
                    <TextInput
                      value={morningKindness}
                      onChangeText={setMorningKindness}
                      placeholder="What is one kindness you can offer yourself?"
                      placeholderTextColor="rgba(86, 76, 65, 0.44)"
                      style={styles.sunroomSingleInput}
                    />

                    <TouchableOpacity
                      activeOpacity={0.82}
                      disabled={
                        !morningFeeling.trim() &&
                        !morningPriority.trim() &&
                        !morningRelease.trim() &&
                        !morningKindness.trim()
                      }
                      onPress={() =>
                        closeSunroomMoment(
                          "You don’t have to carry the whole day at once. Let it unfold one meaningful step at a time.",
                        )
                      }
                      style={[
                        styles.sunroomPrimaryButton,
                        !morningFeeling.trim() &&
                          !morningPriority.trim() &&
                          !morningRelease.trim() &&
                          !morningKindness.trim() &&
                          styles.sunroomDisabledButton,
                      ]}
                    >
                      <Text style={styles.sunroomPrimaryButtonText}>
                        carry this into today
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={returnToSunroomMenu}
                      style={styles.sunroomTextButton}
                    >
                      <Text style={styles.sunroomTextButtonText}>
                        choose another quiet moment
                      </Text>
                    </TouchableOpacity>
                  </ScrollView>
                </Animated.View>
              )}

            {sunroomStage === "activity" &&
              (sunroomActivity === "encouragement" ||
                sunroomActivity === "prayer" ||
                sunroomActivity === "scripture") && (
                <Animated.View
                  style={[
                    styles.sunroomActivityShell,
                    { opacity: sunroomContentOpacity },
                  ]}
                >
                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.sunroomActivityContent}
                  >
                    <Text style={styles.sunroomActivityTitle}>
                      {sunroomActivity === "encouragement"
                        ? "Daily Encouragement"
                        : sunroomActivity === "prayer"
                          ? "Prayer"
                          : "Scripture Reflection"}
                    </Text>

                    <Text style={styles.sunroomActivityPrompt}>
                      {sunroomActivity === "encouragement"
                        ? "You do not have to carry the whole day at once."
                        : sunroomActivity === "prayer"
                          ? "You can bring what is on your heart into this quiet moment."
                          : "Read slowly. Let only what you need stay with you."}
                    </Text>

                    <View style={styles.sunroomQuietCard}>
                      <Text style={styles.sunroomQuietText}>
                        {sunroomActivity === "encouragement"
                          ? "One meaningful step is enough for today."
                          : sunroomActivity === "prayer"
                            ? "No perfect words are needed."
                            : "Let grace meet you where you are."}
                      </Text>
                    </View>

                    <TouchableOpacity
                      activeOpacity={0.82}
                      onPress={() =>
                        closeSunroomMoment(
                          sunroomActivity === "encouragement"
                            ? "Let these words meet you where you are today."
                            : sunroomActivity === "prayer"
                              ? "May this quiet moment hold what words could not."
                              : "Let what brought you peace stay close today.",
                        )
                      }
                      style={styles.sunroomPrimaryButton}
                    >
                      <Text style={styles.sunroomPrimaryButtonText}>
                        let this moment settle
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={returnToSunroomMenu}
                      style={styles.sunroomTextButton}
                    >
                      <Text style={styles.sunroomTextButtonText}>
                        choose another quiet moment
                      </Text>
                    </TouchableOpacity>
                  </ScrollView>
                </Animated.View>
              )}

            {sunroomStage === "closing" && (
              <Animated.View
                style={[
                  styles.sunroomClosingCard,
                  { opacity: sunroomContentOpacity },
                ]}
              >
                <Text style={styles.sunroomClosingText}>
                  {sunroomReflection}
                </Text>

                <TouchableOpacity
                  activeOpacity={0.82}
                  onPress={returnToSunroomMenu}
                  style={styles.sunroomPrimaryButton}
                >
                  <Text style={styles.sunroomPrimaryButtonText}>
                    stay a little longer
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            )}
          </KeyboardAvoidingView>
        )}

        {roomReached && selectedRoom === "kitchen" && (
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.kitchenLayer}
            pointerEvents="box-none"
          >
            {kitchenStage === "arrival" && (
              <Animated.Text
                pointerEvents="none"
                style={[
                  styles.kitchenArrivalText,
                  { opacity: kitchenArrivalOpacity },
                ]}
              >
                let’s make nourishment feel a little easier.
              </Animated.Text>
            )}

            {kitchenStage === "menu" && (
              <Animated.View
                style={[
                  styles.kitchenMenuShell,
                  { opacity: kitchenContentOpacity },
                ]}
              >
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.kitchenMenuContent}
                >
                  <Text style={styles.kitchenSubtitle}>
                    How can I help you today?
                  </Text>

                  {kitchenActivities.map((activity, index) => (
                    <Animated.View
                      key={activity.id}
                      style={{
                        opacity: kitchenCardAnimations[index],
                        transform: [
                          {
                            translateY: kitchenCardAnimations[
                              index
                            ].interpolate({
                              inputRange: [0, 1],
                              outputRange: [12, 0],
                            }),
                          },
                        ],
                      }}
                    >
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => openKitchenActivity(activity.id)}
                        style={styles.kitchenCard}
                      >
                        <View style={styles.kitchenCardIconWrap}>
                          <Text style={styles.kitchenCardIcon}>
                            {activity.icon}
                          </Text>
                        </View>
                        <View style={styles.kitchenCardCopy}>
                          <Text style={styles.kitchenCardTitle}>
                            {activity.title}
                          </Text>
                          <Text style={styles.kitchenCardText}>
                            {activity.description}
                          </Text>
                        </View>
                        <Text style={styles.kitchenCardArrow}>›</Text>
                      </TouchableOpacity>
                    </Animated.View>
                  ))}

                  <Text style={styles.kitchenFooterNote}>
                    Simple is still nourishing. Start with what feels possible.
                  </Text>
                </ScrollView>
              </Animated.View>
            )}

            {kitchenStage === "activity" && kitchenActivity && (
              <Animated.View
                style={[
                  styles.kitchenActivityCard,
                  { opacity: kitchenContentOpacity },
                ]}
              >
                {(() => {
                  const activity = kitchenActivities.find(
                    (item) => item.id === kitchenActivity,
                  );

                  if (!activity) return null;

                  if (kitchenActivity === "cook") {
                    const preferenceOptions: Array<{
                      id: KitchenMealPreference;
                      icon: string;
                      label: string;
                    }> = [
                      { id: "quick", icon: "⚡", label: "Simple & swift" },
                      { id: "healthy", icon: "🥑", label: "Something healthy" },
                      { id: "comfort", icon: "🍝", label: "Comfort food" },
                      { id: "snack", icon: "🍎", label: "A snack" },
                    ];

                    const dietaryOptions: Array<{
                      id: KitchenDietaryOption;
                      label: string;
                    }> = [
                      { id: "highProtein", label: "High protein" },
                      { id: "vegetarian", label: "Vegetarian" },
                      { id: "vegan", label: "Vegan" },
                      { id: "glutenFree", label: "Gluten-free" },
                      { id: "dairyFree", label: "Dairy-free" },
                      { id: "budget", label: "Budget friendly" },
                      { id: "kidFriendly", label: "Kid friendly" },
                      { id: "none", label: "No restrictions" },
                    ];

                    const timeOptions: Array<{
                      id: KitchenTimeOption;
                      label: string;
                    }> = [
                      { id: "ten", label: "10 minutes" },
                      { id: "twenty", label: "20 minutes" },
                      { id: "thirtyPlus", label: "30+ minutes" },
                    ];

                    const energyOptions: Array<{
                      id: KitchenEnergyOption;
                      label: string;
                    }> = [
                      { id: "effortless", label: "Keep it effortless" },
                      { id: "little", label: "I can do a little" },
                      { id: "ready", label: "I’m ready to cook" },
                    ];

                    const preferenceLabel =
                      preferenceOptions.find(
                        (option) => option.id === kitchenMealPreference,
                      )?.label ?? "something that feels manageable";

                    return (
                      <ScrollView
                        key={`kitchen-cook-${kitchenCookStep}`}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        keyboardDismissMode="interactive"
                        contentContainerStyle={[
                          styles.kitchenActivityScroll,
                          kitchenCookStep === "preference" &&
                            styles.kitchenPreferenceScroll,
                        ]}
                      >
                        <View
                          style={[
                            styles.kitchenActivityHeader,
                            kitchenCookStep === "preference" &&
                              styles.kitchenPreferenceHeader,
                          ]}
                        >
                          <Text style={styles.kitchenActivityIcon}>🍳</Text>
                          <Text style={styles.kitchenActivityTitle}>
                            Let’s figure it out together.
                          </Text>
                        </View>

                        {kitchenCookStep === "preference" && (
                          <>
                            <Text style={styles.kitchenActivityText}>
                              What sounds good today?
                            </Text>

                            <View
                              style={[
                                styles.kitchenChoiceList,
                                styles.kitchenPreferenceChoiceList,
                              ]}
                            >
                              {preferenceOptions.map((option) => (
                                <TouchableOpacity
                                  key={option.id}
                                  activeOpacity={0.78}
                                  onPress={() => {
                                    setKitchenMealPreference(option.id);
                                    setKitchenCookStep("dietary");
                                  }}
                                  style={[
                                    styles.kitchenChoiceRow,
                                    styles.kitchenPreferenceChoiceRow,
                                  ]}
                                >
                                  <Text style={styles.kitchenChoiceIcon}>
                                    {option.icon}
                                  </Text>
                                  <Text style={styles.kitchenChoiceLabel}>
                                    {option.label}
                                  </Text>
                                  <Text style={styles.kitchenChoiceArrow}>
                                    ›
                                  </Text>
                                </TouchableOpacity>
                              ))}
                            </View>
                          </>
                        )}

                        {kitchenCookStep === "dietary" && (
                          <>
                            <Text style={styles.kitchenActivityText}>
                              Let’s make it fit your day.
                            </Text>

                            <Text style={styles.kitchenPreferenceSectionTitle}>
                              How much time feels possible?
                            </Text>

                            <View style={styles.kitchenCompactChipRow}>
                              {timeOptions.map((option) => {
                                const selected =
                                  kitchenTimeOption === option.id;

                                return (
                                  <TouchableOpacity
                                    key={option.id}
                                    activeOpacity={0.78}
                                    onPress={() =>
                                      setKitchenTimeOption(option.id)
                                    }
                                    style={[
                                      styles.kitchenCompactChip,
                                      selected && styles.kitchenChipSelected,
                                    ]}
                                  >
                                    <Text
                                      style={[
                                        styles.kitchenChipText,
                                        selected &&
                                          styles.kitchenChipTextSelected,
                                      ]}
                                    >
                                      {option.label}
                                    </Text>
                                  </TouchableOpacity>
                                );
                              })}
                            </View>

                            <Text style={styles.kitchenPreferenceSectionTitle}>
                              How much energy do you have?
                            </Text>

                            <View style={styles.kitchenCompactChipRow}>
                              {energyOptions.map((option) => {
                                const selected =
                                  kitchenEnergyOption === option.id;

                                return (
                                  <TouchableOpacity
                                    key={option.id}
                                    activeOpacity={0.78}
                                    onPress={() =>
                                      setKitchenEnergyOption(option.id)
                                    }
                                    style={[
                                      styles.kitchenCompactChip,
                                      selected && styles.kitchenChipSelected,
                                    ]}
                                  >
                                    <Text
                                      style={[
                                        styles.kitchenChipText,
                                        selected &&
                                          styles.kitchenChipTextSelected,
                                      ]}
                                    >
                                      {option.label}
                                    </Text>
                                  </TouchableOpacity>
                                );
                              })}
                            </View>

                            <Text style={styles.kitchenPreferenceSectionTitle}>
                              Anything else to keep in mind?
                            </Text>
                            <Text style={styles.kitchenActivityHint}>
                              Choose any that apply.
                            </Text>

                            <View style={styles.kitchenChipGrid}>
                              {dietaryOptions.map((option) => {
                                const selected = kitchenDietaryOptions.includes(
                                  option.id,
                                );

                                return (
                                  <TouchableOpacity
                                    key={option.id}
                                    activeOpacity={0.78}
                                    onPress={() =>
                                      toggleKitchenDietaryOption(option.id)
                                    }
                                    style={[
                                      styles.kitchenChip,
                                      selected && styles.kitchenChipSelected,
                                    ]}
                                  >
                                    <Text
                                      style={[
                                        styles.kitchenChipText,
                                        selected &&
                                          styles.kitchenChipTextSelected,
                                      ]}
                                    >
                                      {option.label}
                                    </Text>
                                  </TouchableOpacity>
                                );
                              })}
                            </View>

                            <TextInput
                              value={kitchenCustomNote}
                              onChangeText={setKitchenCustomNote}
                              placeholder="anything else? allergies or dislikes..."
                              placeholderTextColor="rgba(91, 66, 44, 0.46)"
                              multiline
                              maxLength={500}
                              style={styles.kitchenNoteInput}
                              textAlignVertical="top"
                              returnKeyType="done"
                              blurOnSubmit
                              onSubmitEditing={Keyboard.dismiss}
                            />

                            <TouchableOpacity
                              activeOpacity={0.78}
                              onPress={Keyboard.dismiss}
                              style={styles.kitchenDoneTypingButton}
                            >
                              <Text style={styles.kitchenDoneTypingText}>
                                done typing
                              </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                              activeOpacity={0.82}
                              disabled={
                                !kitchenTimeOption ||
                                !kitchenEnergyOption ||
                                kitchenMealsLoading
                              }
                              onPress={() => findKitchenMeals(false)}
                              style={[
                                styles.kitchenPrimaryButton,
                                (!kitchenTimeOption ||
                                  !kitchenEnergyOption ||
                                  kitchenMealsLoading) &&
                                  styles.kitchenDisabledButton,
                              ]}
                            >
                              <Text style={styles.kitchenPrimaryButtonText}>
                                Find something for me
                              </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                              activeOpacity={0.8}
                              onPress={() => setKitchenCookStep("preference")}
                              style={styles.kitchenTextButton}
                            >
                              <Text style={styles.kitchenTextButtonText}>
                                change what sounds good
                              </Text>
                            </TouchableOpacity>
                          </>
                        )}

                        {kitchenCookStep === "result" && (
                          <>
                            {kitchenMealsLoading ? (
                              <View style={styles.kitchenLoadingCard}>
                                <ActivityIndicator
                                  size="small"
                                  color="#5B784C"
                                />
                                <Text style={styles.kitchenResultTitle}>
                                  Finding a few gentle possibilities…
                                </Text>
                                <Text style={styles.kitchenResultText}>
                                  I’m keeping your time, energy, and preferences
                                  in mind.
                                </Text>
                              </View>
                            ) : kitchenMealsError ? (
                              <View style={styles.kitchenResultCard}>
                                <Text style={styles.kitchenResultTitle}>
                                  Let’s try that once more.
                                </Text>
                                <Text style={styles.kitchenResultText}>
                                  {kitchenMealsError}
                                </Text>
                                <TouchableOpacity
                                  activeOpacity={0.82}
                                  onPress={() =>
                                    findKitchenMeals(
                                      kitchenSeenMealTitles.length > 0,
                                    )
                                  }
                                  style={styles.kitchenPrimaryButton}
                                >
                                  <Text
                                    style={styles.kitchenPrimaryButtonText}
                                  >
                                    try again
                                  </Text>
                                </TouchableOpacity>
                              </View>
                            ) : kitchenMealIdeas ? (
                              <>
                                <Text style={styles.kitchenActivityText}>
                                  {kitchenMealIdeas.acknowledgement}
                                </Text>

                                {kitchenMealIdeas.ideas.map((idea, index) => {
                                  const isExpanded =
                                    kitchenExpandedMealIndex === index;

                                  return (
                                    <View
                                      key={`${idea.title}-${index}`}
                                      style={[
                                        styles.kitchenMealCard,
                                        isExpanded &&
                                          styles.kitchenMealCardExpanded,
                                      ]}
                                    >
                                      <TouchableOpacity
                                        activeOpacity={0.78}
                                        accessibilityRole="button"
                                        accessibilityState={{
                                          expanded: isExpanded,
                                        }}
                                        accessibilityLabel={`${idea.title}, about ${idea.estimatedTime}`}
                                        onPress={() =>
                                          setKitchenExpandedMealIndex(
                                            isExpanded ? null : index,
                                          )
                                        }
                                        style={styles.kitchenMealHeader}
                                      >
                                        <View
                                          style={styles.kitchenMealHeaderText}
                                        >
                                          <Text
                                            style={styles.kitchenMealNumber}
                                          >
                                            possibility {index + 1}
                                          </Text>
                                          <Text
                                            style={styles.kitchenMealTitle}
                                          >
                                            {idea.title}
                                          </Text>
                                          <Text style={styles.kitchenMealFit}>
                                            {idea.whyItFits}
                                          </Text>
                                          <Text style={styles.kitchenMealTime}>
                                            about {idea.estimatedTime}
                                          </Text>
                                        </View>
                                        <Text style={styles.kitchenMealChevron}>
                                          {isExpanded ? "⌃" : "⌄"}
                                        </Text>
                                      </TouchableOpacity>

                                      {isExpanded ? (
                                        <View style={styles.kitchenMealDetails}>
                                          <Text
                                            style={
                                              styles.kitchenMealSectionTitle
                                            }
                                          >
                                            What you’ll need
                                          </Text>
                                          {idea.ingredients.map(
                                            (ingredient) => (
                                              <Text
                                                key={ingredient}
                                                style={
                                                  styles.kitchenMealListItem
                                                }
                                              >
                                                • {ingredient}
                                              </Text>
                                            ),
                                          )}

                                          <Text
                                            style={
                                              styles.kitchenMealSectionTitle
                                            }
                                          >
                                            A simple way through
                                          </Text>
                                          {idea.steps.map((step, stepIndex) => (
                                            <Text
                                              key={`${step}-${stepIndex}`}
                                              style={styles.kitchenMealListItem}
                                            >
                                              {stepIndex + 1}. {step}
                                            </Text>
                                          ))}

                                          <Text style={styles.kitchenMealSwap}>
                                            Easy swap: {idea.easySwap}
                                          </Text>
                                        </View>
                                      ) : null}
                                    </View>
                                  );
                                })}

                                <Text style={styles.kitchenClosingNote}>
                                  {kitchenMealIdeas.closingNote}
                                </Text>
                              </>
                            ) : null}

                            {!kitchenMealsLoading ? (
                              <>
                                {kitchenMealIdeas ? (
                                  <TouchableOpacity
                                    activeOpacity={0.82}
                                    onPress={() => findKitchenMeals(true)}
                                    style={styles.kitchenMoreIdeasButton}
                                  >
                                    <Text
                                      style={styles.kitchenMoreIdeasButtonText}
                                    >
                                      show me three more
                                    </Text>
                                  </TouchableOpacity>
                                ) : null}

                                <TouchableOpacity
                                  activeOpacity={0.82}
                                  onPress={() => {
                                    setKitchenMealIdeas(null);
                                    setKitchenExpandedMealIndex(null);
                                    setKitchenSeenMealTitles([]);
                                    setKitchenMealsError("");
                                    setKitchenCookStep("preference");
                                  }}
                                  style={styles.kitchenPrimaryButton}
                                >
                                  <Text style={styles.kitchenPrimaryButtonText}>
                                    start again
                                  </Text>
                                </TouchableOpacity>
                              </>
                            ) : null}
                          </>
                        )}

                        <TouchableOpacity
                          activeOpacity={0.8}
                          onPress={returnToKitchenMenu}
                          style={styles.kitchenTextButton}
                        >
                          <Text style={styles.kitchenTextButtonText}>
                            back to the kitchen choices
                          </Text>
                        </TouchableOpacity>
                      </ScrollView>
                    );
                  }

                  if (kitchenActivity === "ingredients") {
                    return (
                      <ScrollView
                        key="kitchen-inventory"
                        style={styles.kitchenActivityScroll}
                        contentContainerStyle={styles.kitchenActivityScroll}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        keyboardDismissMode="interactive"
                      >
                        {!kitchenMealIdeas && !kitchenMealsLoading ? (
                          <>
                            <View style={styles.kitchenActivityHeader}>
                              <Text style={styles.kitchenActivityIcon}>🥕</Text>
                              <Text style={styles.kitchenActivityTitle}>
                                Cook with what I have
                              </Text>
                            </View>
                            <Text style={styles.kitchenActivityText}>
                              Tell me what’s already in your kitchen.
                            </Text>
                            <TextInput
                              value={kitchenCustomNote}
                              onChangeText={(value) => {
                                setKitchenCustomNote(value);
                                if (kitchenMealsError) setKitchenMealsError("");
                              }}
                              placeholder="chicken, rice, frozen broccoli, half a jar of salsa…"
                              placeholderTextColor="rgba(101, 79, 61, 0.46)"
                              multiline
                              blurOnSubmit
                              returnKeyType="done"
                              onSubmitEditing={() => Keyboard.dismiss()}
                              style={[
                                styles.kitchenNoteInput,
                                styles.kitchenInventoryInput,
                              ]}
                              textAlignVertical="top"
                              accessibilityLabel="Ingredients you have on hand"
                            />
                            <Text style={styles.kitchenInventoryReassurance}>
                              Random is completely okay. You don’t need exact amounts.
                            </Text>
                            <TouchableOpacity
                              activeOpacity={0.8}
                              onPress={() => Keyboard.dismiss()}
                              style={styles.kitchenDoneTypingButton}
                            >
                              <Text style={styles.kitchenDoneTypingText}>
                                done typing
                              </Text>
                            </TouchableOpacity>
                            {kitchenMealsError ? (
                              <Text style={styles.kitchenInventoryError}>
                                {kitchenMealsError}
                              </Text>
                            ) : null}
                            <TouchableOpacity
                              activeOpacity={0.82}
                              onPress={() => findKitchenInventoryMeals(false)}
                              style={[
                                styles.kitchenPrimaryButton,
                                !kitchenCustomNote.trim() &&
                                  styles.kitchenDisabledButton,
                              ]}
                            >
                              <Text style={styles.kitchenPrimaryButtonText}>
                                make something from this
                              </Text>
                            </TouchableOpacity>
                          </>
                        ) : kitchenMealsLoading ? (
                          <View style={styles.kitchenLoadingCard}>
                            <ActivityIndicator size="small" color="#5B784C" />
                            <Text style={styles.kitchenResultTitle}>
                              Looking at what you already have…
                            </Text>
                            <Text style={styles.kitchenResultText}>
                              I’m finding three realistic ways to use it.
                            </Text>
                          </View>
                        ) : kitchenMealIdeas ? (
                          <>
                            <View style={styles.kitchenActivityHeader}>
                              <Text style={styles.kitchenActivityIcon}>🥕</Text>
                              <Text style={styles.kitchenActivityTitle}>
                                A few ways forward
                              </Text>
                            </View>
                            <Text style={styles.kitchenActivityText}>
                              {kitchenMealIdeas.acknowledgement}
                            </Text>
                            {kitchenMealIdeas.ideas.map((idea, index) => {
                              const isExpanded = kitchenExpandedMealIndex === index;
                              return (
                                <View
                                  key={`${idea.title}-${index}`}
                                  style={[
                                    styles.kitchenMealCard,
                                    isExpanded && styles.kitchenMealCardExpanded,
                                  ]}
                                >
                                  <TouchableOpacity
                                    activeOpacity={0.78}
                                    accessibilityRole="button"
                                    accessibilityState={{ expanded: isExpanded }}
                                    accessibilityLabel={`${idea.title}, about ${idea.estimatedTime}`}
                                    onPress={() =>
                                      setKitchenExpandedMealIndex(
                                        isExpanded ? null : index,
                                      )
                                    }
                                    style={styles.kitchenMealHeader}
                                  >
                                    <View style={styles.kitchenMealHeaderText}>
                                      <Text style={styles.kitchenMealNumber}>
                                        possibility {index + 1}
                                      </Text>
                                      <Text style={styles.kitchenMealTitle}>
                                        {idea.title}
                                      </Text>
                                      <Text style={styles.kitchenMealFit}>
                                        {idea.whyItFits}
                                      </Text>
                                      <Text style={styles.kitchenMealTime}>
                                        about {idea.estimatedTime}
                                      </Text>
                                    </View>
                                    <Text style={styles.kitchenMealChevron}>
                                      {isExpanded ? "⌃" : "⌄"}
                                    </Text>
                                  </TouchableOpacity>
                                  {isExpanded ? (
                                    <View style={styles.kitchenMealDetails}>
                                      <Text style={styles.kitchenMealSectionTitle}>
                                        What you can use
                                      </Text>
                                      {idea.ingredients.map((ingredient) => (
                                        <Text
                                          key={ingredient}
                                          style={styles.kitchenMealListItem}
                                        >
                                          • {ingredient}
                                        </Text>
                                      ))}
                                      <Text style={styles.kitchenMealSectionTitle}>
                                        A simple way through
                                      </Text>
                                      {idea.steps.map((step, stepIndex) => (
                                        <Text
                                          key={`${step}-${stepIndex}`}
                                          style={styles.kitchenMealListItem}
                                        >
                                          {stepIndex + 1}. {step}
                                        </Text>
                                      ))}
                                      <Text style={styles.kitchenMealSwap}>
                                        Easy swap: {idea.easySwap}
                                      </Text>
                                    </View>
                                  ) : null}
                                </View>
                              );
                            })}
                            <Text style={styles.kitchenClosingNote}>
                              {kitchenMealIdeas.closingNote}
                            </Text>
                            <TouchableOpacity
                              activeOpacity={0.82}
                              onPress={() => findKitchenInventoryMeals(true)}
                              style={styles.kitchenMoreIdeasButton}
                            >
                              <Text style={styles.kitchenMoreIdeasButtonText}>
                                show me three more
                              </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              activeOpacity={0.82}
                              onPress={() => {
                                setKitchenMealIdeas(null);
                                setKitchenExpandedMealIndex(null);
                                setKitchenSeenMealTitles([]);
                                setKitchenMealsError("");
                              }}
                              style={styles.kitchenPrimaryButton}
                            >
                              <Text style={styles.kitchenPrimaryButtonText}>
                                change my ingredient list
                              </Text>
                            </TouchableOpacity>
                          </>
                        ) : null}
                        <TouchableOpacity
                          activeOpacity={0.8}
                          onPress={returnToKitchenMenu}
                          style={styles.kitchenTextButton}
                        >
                          <Text style={styles.kitchenTextButtonText}>
                            back to the kitchen choices
                          </Text>
                        </TouchableOpacity>
                      </ScrollView>
                    );
                  }

                  return (
                    <>
                      <View style={styles.kitchenActivityHeader}>
                        <Text style={styles.kitchenActivityIcon}>
                          {activity.icon}
                        </Text>
                        <Text style={styles.kitchenActivityTitle}>
                          {activity.title}
                        </Text>
                      </View>
                      <Text style={styles.kitchenActivityText}>
                        {activity.prompt}
                      </Text>
                      <View style={styles.kitchenComingSoonCard}>
                        <Text style={styles.kitchenComingSoonText}>
                          This guided experience is ready for its next layer.
                          We’ll build each kitchen tool one at a time.
                        </Text>
                      </View>
                      <TouchableOpacity
                        activeOpacity={0.82}
                        onPress={returnToKitchenMenu}
                        style={styles.kitchenPrimaryButton}
                      >
                        <Text style={styles.kitchenPrimaryButtonText}>
                          choose another kitchen tool
                        </Text>
                      </TouchableOpacity>
                    </>
                  );
                })()}
              </Animated.View>
            )}
          </KeyboardAvoidingView>
        )}

        {roomReached &&
          (selectedRoom !== "mainroom" ||
            livingRoomStage === "menu" ||
            livingRoomStage.startsWith("unpack")) &&
          !(selectedRoom === "sunroom" && sunroomStage === "activity") && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={returnToEntryway}
              style={styles.backButton}
              accessibilityRole="button"
              accessibilityLabel="Return to the entryway"
            >
              <Text style={styles.backButtonText}>back to the entryway</Text>
            </TouchableOpacity>
          )}
        {roomIntroActive && roomIntroSkipEnabled && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Skip ahead"
            accessibilityHint="Skips the remaining room introduction"
            onPress={skipRoomIntro}
            style={styles.roomIntroSkipLayer}
          />
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  roomCameraLayer: {
    ...StyleSheet.absoluteFillObject,
  },

  roomIntroSkipLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    elevation: 9999,
  },

  touchScreen: { flex: 1, backgroundColor: "#000000" },
  container: { flex: 1, backgroundColor: "#000000", overflow: "hidden" },
  scene: { ...StyleSheet.absoluteFillObject, overflow: "hidden" },
  fullScreenImage: { width, height },
  wordsContainer: {
    position: "absolute",
    bottom: 64,
    left: 28,
    right: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: {
    position: "absolute",
    color: sageText,
    fontFamily: cursiveFont,
    fontSize: 38,
    textAlign: "center",
    textShadowColor: "rgba(14, 20, 13, 1)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 9,
  },
  invitationContainer: { alignItems: "center" },
  invitationText: {
    color: sageText,
    fontFamily: cursiveFont,
    fontSize: 31,
    textAlign: "center",
    textShadowColor: "rgba(14, 20, 13, 1)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 9,
  },
  smallText: {
    color: sageText,
    fontFamily: cursiveFont,
    fontSize: 23,
    marginTop: 8,
    textAlign: "center",
    textShadowColor: "rgba(14, 20, 13, 1)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  entrywayText: {
    position: "absolute",
    color: sageText,
    fontFamily: cursiveFont,
    fontSize: 37,
    textAlign: "center",
    textShadowColor: "rgba(14, 20, 13, 1)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 9,
  },
  entrywaySubText: {
    position: "absolute",
    color: sageText,
    fontFamily: cursiveFont,
    fontSize: 28,
    lineHeight: 34,
    textAlign: "center",
    textShadowColor: "rgba(14, 20, 13, 0.96)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  conversationLayer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: Math.min(94, Math.max(72, height * 0.09)),
    paddingHorizontal: 18,
    paddingBottom: Platform.OS === "ios" ? 12 : 8,
  },
  questionText: {
    color: "#31402E",
    fontFamily: cursiveFont,
    fontSize: 24,
    lineHeight: 29,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 8,
    paddingHorizontal: 14,
    textShadowColor: "rgba(255, 248, 232, 0.72)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  entrywayPanel: {
    flex: 1,
    width: "100%",
    maxWidth: 430,
    backgroundColor: "transparent",
  },
  panelContent: {
    flexGrow: 1,
    paddingHorizontal: 10,
    paddingTop: 0,
    paddingBottom: 2,
  },
  suggestionHeading: {
    color: "#FFF8EA",
    fontFamily: cursiveFont,
    fontSize: 18,
    fontWeight: "700",
    marginTop: 0,
    marginBottom: 5,
    textAlign: "center",
    textShadowColor: "rgba(28, 43, 27, 0.98)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 7,
  },
  suggestionGrid: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-evenly",
    rowGap: 8,
  },
  suggestionCardWrapper: {
    width: "42.5%",
    paddingHorizontal: 1,
    position: "relative",
  },
  bottomSuggestionCardWrapper: {
    marginTop: 8,
  },
  suggestionCard: {
    width: "100%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 25,
    paddingBottom: 20,
    paddingHorizontal: 8,
    position: "relative",
    overflow: "visible",
  },
  suggestionCardImage: {
    position: "absolute",
    top: -8,
    right: -8,
    bottom: -8,
    left: -8,
    width: undefined,
    height: undefined,
    opacity: 0.84,
  },
  suggestionCardTint: {
    position: "absolute",
    top: 1,
    right: 1,
    bottom: 1,
    left: 1,
    backgroundColor: "rgba(224, 236, 211, 0.12)",
    borderRadius: 3,
  },
  suggestionText: {
    color: "#34412F",
    fontFamily: cursiveFont,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "700",
    textAlign: "center",
    textShadowColor: "rgba(255, 255, 241, 0.62)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  responseCard: {
    position: "absolute",
    left: 25,
    right: 25,
    top: "34%",
    alignItems: "center",
    padding: 20,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "rgba(206, 192, 171, 0.46)",
    backgroundColor: "rgba(226, 214, 194, 0.66)",
    shadowColor: "#2F2A23",
    shadowOpacity: 0.03,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  responseText: {
    color: "#47443F",
    fontFamily: cursiveFont,
    fontSize: 26,
    lineHeight: 35,
    textAlign: "center",
  },
  responseTransition: {
    color: "#6A6258",
    fontFamily: cursiveFont,
    fontSize: 22,
    lineHeight: 30,
    marginTop: 12,
    textAlign: "center",
  },
  mainRoomLayer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 82,
    paddingBottom: 76,
    paddingHorizontal: 18,
  },
  mainRoomArrivalText: {
    position: "absolute",
    top: "43%",
    left: 24,
    right: 24,
    color: sageText,
    fontFamily: cursiveFont,
    fontSize: 34,
    lineHeight: 42,
    textAlign: "center",
    textShadowColor: "rgba(14, 20, 13, 0.95)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 9,
  },
  livingRoomResponseCard: {
    width: "100%",
    maxWidth: 405,
    padding: 22,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(215, 202, 183, 0.60)",
    backgroundColor: "rgba(240, 232, 217, 0.88)",
  },
  livingRoomResponseTitle: {
    color: "#47443F",
    fontFamily: cursiveFont,
    fontSize: 28,
    lineHeight: 35,
    textAlign: "center",
  },
  livingRoomResponseText: {
    color: "#625B51",
    fontSize: 16,
    lineHeight: 25,
    textAlign: "center",
    marginTop: 10,
  },
  adviceTextInput: {
    minHeight: 150,
    maxHeight: 280,
    marginTop: 15,
    paddingHorizontal: 14,
    paddingTop: 13,
    paddingBottom: 13,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "rgba(202, 188, 167, 0.62)",
    backgroundColor: "rgba(255, 252, 246, 0.68)",
    color: "#46413B",
    fontSize: 16,
    lineHeight: 24,
  },
  livingRoomPrimaryButton: {
    alignSelf: "center",
    marginTop: 16,
    paddingVertical: 11,
    paddingHorizontal: 25,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(241, 246, 237, 0.66)",
    backgroundColor: "rgba(39, 55, 37, 0.92)",
  },
  livingRoomPrimaryButtonText: {
    color: "#F8FAF6",
    fontFamily: cursiveFont,
    fontSize: 20,
    textAlign: "center",
  },
  livingRoomMenuCard: {
    width: "100%",
    maxWidth: 420,
    maxHeight: height * 0.78,
    padding: 18,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(215, 202, 183, 0.60)",
    backgroundColor: "rgba(242, 234, 220, 0.91)",
  },
  livingRoomMenuTitle: {
    color: "#47443F",
    fontFamily: cursiveFont,
    fontSize: 27,
    lineHeight: 34,
    textAlign: "center",
    marginBottom: 14,
  },
  livingRoomFeatureCard: {
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(146, 163, 137, 0.58)",
    backgroundColor: "rgba(218, 228, 211, 0.80)",
    marginBottom: 10,
  },
  livingRoomFeatureTitle: {
    color: "#3F4B3B",
    fontFamily: cursiveFont,
    fontSize: 25,
    textAlign: "center",
  },
  livingRoomFeatureText: {
    color: "#586153",
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    marginTop: 5,
  },
  livingRoomComingSoonCard: {
    padding: 14,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "rgba(214, 202, 183, 0.46)",
    backgroundColor: "rgba(255, 252, 246, 0.50)",
    marginBottom: 9,
  },
  livingRoomComingSoonTitle: {
    color: "#5A544B",
    fontFamily: cursiveFont,
    fontSize: 21,
    textAlign: "center",
  },
  livingRoomComingSoonText: {
    color: "#746C61",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 4,
  },
  unpackScopeCard: {
    width: "100%",
    maxWidth: 420,
    maxHeight: height * 0.8,
    padding: 18,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(221, 208, 190, 0.68)",
    backgroundColor: "rgba(242, 234, 220, 0.86)",
  },
  unpackTitle: {
    color: "#47443F",
    fontFamily: cursiveFont,
    fontSize: 32,
    lineHeight: 40,
    textAlign: "center",
  },
  unpackIntro: {
    color: "#655D53",
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 13,
  },
  unpackScopeOption: {
    padding: 15,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(203, 190, 170, 0.52)",
    backgroundColor: "rgba(255, 252, 246, 0.56)",
    marginBottom: 9,
  },
  unpackScopeTitle: {
    color: "#46513F",
    fontFamily: cursiveFont,
    fontSize: 23,
    textAlign: "center",
  },
  unpackScopeText: {
    color: "#686157",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 4,
  },
  livingRoomTextButton: {
    alignSelf: "center",
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  livingRoomTextButtonText: {
    color: "#6D665D",
    fontFamily: cursiveFont,
    fontSize: 17,
    textAlign: "center",
    textDecorationLine: "underline",
  },
  unpackWritingCard: {
    width: "100%",
    maxWidth: 420,
    maxHeight: height * 0.8,
    padding: 18,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(221, 208, 190, 0.68)",
    backgroundColor: "rgba(242, 234, 220, 0.88)",
  },
  unpackWritingPrompt: {
    color: "#625B51",
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    marginTop: 7,
    marginBottom: 13,
  },
  unpackTextInput: {
    minHeight: 230,
    maxHeight: 355,
    paddingHorizontal: 15,
    paddingTop: 14,
    paddingBottom: 14,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(202, 188, 167, 0.62)",
    backgroundColor: "rgba(255, 252, 246, 0.64)",
    color: "#46413B",
    fontSize: 17,
    lineHeight: 25,
  },
  unpackDisabledButton: {
    opacity: 0.38,
  },
  unpackSortingCard: {
    width: "100%",
    maxWidth: 400,
    paddingVertical: 24,
    paddingHorizontal: 22,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(221, 208, 190, 0.64)",
    backgroundColor: "rgba(238, 228, 211, 0.82)",
  },
  unpackSortingTitle: {
    color: "#47443F",
    fontFamily: cursiveFont,
    fontSize: 29,
    textAlign: "center",
  },
  unpackSortingText: {
    color: "#625B51",
    fontSize: 17,
    lineHeight: 25,
    textAlign: "center",
    marginTop: 10,
  },
  unpackPlanShell: {
    width: "100%",
    maxWidth: 430,
    maxHeight: height * 0.81,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(221, 208, 190, 0.70)",
    backgroundColor: "rgba(244, 237, 224, 0.89)",
    overflow: "hidden",
  },
  unpackPlanContent: {
    padding: 18,
    paddingBottom: 28,
  },
  unpackPlanTitle: {
    color: "#47443F",
    fontFamily: cursiveFont,
    fontSize: 26,
    lineHeight: 33,
    textAlign: "center",
    marginBottom: 13,
  },
  unpackAcknowledgement: {
    color: "#4F4A43",
    fontFamily: cursiveFont,
    fontSize: 20,
    lineHeight: 27,
    textAlign: "center",
    marginTop: 5,
  },
  unpackReflection: {
    color: "#625B51",
    fontSize: 16,
    lineHeight: 25,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 14,
  },
  unpackThemesCard: {
    padding: 13,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(199, 185, 165, 0.48)",
    backgroundColor: "rgba(255, 252, 246, 0.54)",
    marginBottom: 13,
  },
  unpackThemesTitle: {
    color: "#5A544B",
    fontFamily: cursiveFont,
    fontSize: 19,
    textAlign: "center",
  },
  unpackThemesText: {
    color: "#70675C",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 5,
  },
  unpackCarryCard: {
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(146, 163, 137, 0.58)",
    backgroundColor: "rgba(218, 228, 211, 0.78)",
  },
  unpackCarryTitle: {
    color: "#3F4B3B",
    fontFamily: cursiveFont,
    fontSize: 24,
    lineHeight: 31,
    textAlign: "center",
    marginBottom: 8,
  },
  unpackPlanItem: {
    color: "#444B41",
    fontSize: 16,
    lineHeight: 24,
    marginTop: 5,
  },
  unpackReasoningCard: {
    padding: 15,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "rgba(205, 191, 170, 0.50)",
    backgroundColor: "rgba(242, 234, 220, 0.70)",
    marginTop: 13,
  },
  unpackReasoningTitle: {
    color: "#4F4A43",
    fontFamily: cursiveFont,
    fontSize: 20,
    textAlign: "center",
  },
  unpackReasoningText: {
    color: "#655D53",
    fontSize: 15,
    lineHeight: 23,
    textAlign: "center",
    marginTop: 6,
  },
  unpackSupportCard: {
    padding: 15,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "rgba(146, 163, 137, 0.52)",
    backgroundColor: "rgba(218, 228, 211, 0.68)",
    marginTop: 13,
  },
  unpackSupportText: {
    color: "#46513F",
    fontFamily: cursiveFont,
    fontSize: 18,
    lineHeight: 25,
    textAlign: "center",
  },
  unpackWaitCard: {
    padding: 15,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "rgba(205, 191, 170, 0.50)",
    backgroundColor: "rgba(255, 252, 246, 0.58)",
    marginTop: 13,
  },
  unpackWaitTitle: {
    color: "#5D564D",
    fontFamily: cursiveFont,
    fontSize: 21,
    lineHeight: 27,
    textAlign: "center",
    marginBottom: 7,
  },
  unpackWaitItem: {
    color: "#6A6258",
    fontSize: 15,
    lineHeight: 23,
    marginTop: 3,
  },
  unpackFirstStepCard: {
    padding: 15,
    borderRadius: 21,
    backgroundColor: "rgba(232, 220, 201, 0.72)",
    marginTop: 13,
  },
  unpackFirstStepTitle: {
    color: "#4A463F",
    fontFamily: cursiveFont,
    fontSize: 21,
    textAlign: "center",
  },
  unpackFirstStepText: {
    color: "#625B51",
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    marginTop: 7,
  },
  unpackRoomSuggestionCard: {
    padding: 15,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "rgba(146, 163, 137, 0.48)",
    backgroundColor: "rgba(223, 231, 216, 0.56)",
    marginTop: 13,
  },
  unpackRoomSuggestionTitle: {
    color: "#46513F",
    fontFamily: cursiveFont,
    fontSize: 20,
    textAlign: "center",
  },
  unpackRoomSuggestionText: {
    color: "#5C6558",
    fontSize: 15,
    lineHeight: 23,
    textAlign: "center",
    marginTop: 6,
  },
  sunroomLayer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 78,
    paddingBottom: 76,
    paddingHorizontal: 16,
  },
  sunroomArrivalText: {
    position: "absolute",
    top: "43%",
    left: 24,
    right: 24,
    color: sageText,
    fontFamily: cursiveFont,
    fontSize: 34,
    lineHeight: 42,
    textAlign: "center",
    textShadowColor: "rgba(14, 20, 13, 0.95)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 9,
  },
  sunroomMenuShell: {
    width: "92%",
    maxWidth: 400,
    maxHeight: height * 0.78,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(215, 202, 183, 0.34)",
    backgroundColor: "rgba(244, 238, 226, 0.60)",
    overflow: "hidden",
  },
  sunroomMenuContent: {
    paddingHorizontal: 13,
    paddingTop: 26,
    paddingBottom: 16,
  },
  sunroomMenuTitle: {
    color: "#47443F",
    fontFamily: cursiveFont,
    fontSize: 21.5,
    lineHeight: 29,
    textAlign: "center",
    marginBottom: 10,
  },
  sunroomGrid: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  sunroomCard: {
    width: "48%",
    minHeight: 96,
    marginBottom: 8,
    paddingVertical: 7,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(194, 181, 161, 0.28)",
    backgroundColor: "rgba(255, 252, 246, 0.36)",
  },
  sunroomCardIcon: {
    color: "#63715D",
    fontSize: 18,
    marginBottom: 2,
  },
  sunroomCardTitle: {
    color: "#46513F",
    fontFamily: cursiveFont,
    fontSize: 15.5,
    lineHeight: 20,
    textAlign: "center",
  },
  sunroomCardText: {
    color: "rgba(82, 77, 70, 0.86)",
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "400",
    textAlign: "center",
    marginTop: 2,
  },
  sunroomActivityShell: {
    width: "100%",
    maxWidth: 430,
    maxHeight: height * 0.82,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(215, 202, 183, 0.58)",
    backgroundColor: "rgba(244, 238, 226, 0.93)",
    overflow: "hidden",
  },
  sunroomActivityContent: {
    padding: 18,
    paddingBottom: 26,
  },
  sunroomActivityTitle: {
    color: "#47443F",
    fontFamily: cursiveFont,
    fontSize: 31,
    lineHeight: 39,
    textAlign: "center",
  },
  sunroomActivityPrompt: {
    color: "#625B51",
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 14,
  },
  sunroomJournalInput: {
    minHeight: 250,
    maxHeight: 390,
    paddingHorizontal: 15,
    paddingTop: 14,
    paddingBottom: 14,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(202, 188, 167, 0.60)",
    backgroundColor: "rgba(255, 252, 246, 0.72)",
    color: "#46413B",
    fontSize: 17,
    lineHeight: 25,
  },
  journalScene: {
    width: "100%",
    maxWidth: 430,
    maxHeight: height * 0.84,
    alignItems: "center",
    justifyContent: "center",
  },
  journalBackToSunroom: {
    position: "absolute",
    top: 2,
    left: 12,
    zIndex: 20,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  journalBackToSunroomText: {
    color: "#F4F7F0",
    fontFamily: cursiveFont,
    fontSize: 14,
    textShadowColor: "rgba(20, 25, 19, 0.72)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  journalBookClosed: {
    width: "88%",
    aspectRatio: 0.72,
    maxHeight: height * 0.72,
    borderRadius: 20,
    backgroundColor: "#8F9C88",
    borderWidth: 1,
    borderColor: "rgba(73, 86, 68, 0.58)",
    shadowColor: "#1E211D",
    shadowOpacity: 0.3,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 9,
    overflow: "hidden",
  },
  journalBookSpine: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 22,
    backgroundColor: "rgba(69, 82, 64, 0.54)",
    borderRightWidth: 1,
    borderRightColor: "rgba(245, 239, 226, 0.22)",
  },
  journalBookPageEdge: {
    position: "absolute",
    right: 4,
    top: 10,
    bottom: 10,
    width: 8,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    backgroundColor: "#E9DFC9",
  },
  journalBookHighlight: {
    position: "absolute",
    left: 25,
    right: 14,
    top: 7,
    height: 2,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
  },
  journalBookCoverContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 38,
  },
  journalEmbossedLeaf: {
    color: "#D6C7A5",
    fontSize: 44,
    opacity: 0.78,
    textShadowColor: "rgba(78, 88, 73, 0.65)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  journalTapHint: {
    position: "absolute",
    bottom: 34,
    color: "rgba(249, 245, 235, 0.78)",
    fontFamily: cursiveFont,
    fontSize: 17,
    textAlign: "center",
  },
  journalRibbonClosed: {
    position: "absolute",
    top: -2,
    right: 28,
    width: 9,
    height: 94,
    backgroundColor: "#D8D1BD",
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    transform: [{ rotate: "1.5deg" }],
  },
  journalOpenBook: {
    width: "93%",
    maxHeight: height * 0.76,
    borderRadius: 20,
    backgroundColor: "#E6DCC6",
    borderWidth: 1,
    borderColor: "rgba(151, 133, 106, 0.44)",
    shadowColor: "#25211C",
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
    overflow: "hidden",
  },
  journalPageShadow: {
    width: 0,
    height: 0,
    opacity: 0,
  },
  journalFirstPage: {
    minHeight: height * 0.72,
    paddingTop: 32,
    paddingBottom: 28,
    paddingHorizontal: 26,
    backgroundColor: "#F8F1E3",
  },
  journalPage: {
    minHeight: height * 0.72,
    paddingTop: 22,
    paddingBottom: 30,
    paddingHorizontal: 24,
    backgroundColor: "#F8F1E3",
  },
  journalWritingPage: {
    minHeight: height * 0.72,
    paddingTop: 22,
    paddingBottom: 34,
    paddingHorizontal: 22,
    backgroundColor: "#F8F1E3",
  },
  journalInsideLeaf: {
    color: "#A59B7F",
    fontSize: 26,
    textAlign: "center",
    marginBottom: 6,
    opacity: 0.78,
  },
  journalCoverNote: {
    color: "#4D493F",
    fontFamily: cursiveFont,
    fontSize: 25,
    lineHeight: 32,
    textAlign: "center",
    marginBottom: 8,
  },
  journalCoverBody: {
    color: "#6E665B",
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 18,
    paddingHorizontal: 8,
  },
  journalBeginLine: {
    color: "#4F4A42",
    fontFamily: cursiveFont,
    fontSize: 20,
    lineHeight: 27,
    textAlign: "center",
    marginTop: 12,
    marginBottom: 18,
  },
  journalPaperDivider: { marginBottom: 9, paddingHorizontal: 6 },
  journalPaperDividerInner: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "rgba(154, 136, 108, 0.28)",
    backgroundColor: "rgba(255, 252, 244, 0.28)",
  },
  journalPaperDividerTitle: {
    color: "#554E45",
    fontFamily: cursiveFont,
    fontSize: 19,
    textAlign: "center",
  },
  journalPaperDividerText: {
    color: "#766D61",
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 2,
  },
  journalDate: {
    color: "#897C6C",
    fontFamily: cursiveFont,
    fontSize: 13,
    textAlign: "right",
    marginBottom: 8,
  },
  journalPageHeading: {
    color: "#4A453E",
    fontFamily: cursiveFont,
    fontSize: 26,
    lineHeight: 34,
    textAlign: "center",
    marginBottom: 12,
  },
  journalSelectedPrompt: {
    color: "#665D52",
    fontFamily: cursiveFont,
    fontSize: 18,
    lineHeight: 26,
    textAlign: "center",
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  journalBlankPageSpacer: { height: 28 },
  journalWritingSheet: {
    minHeight: 330,
    position: "relative",
    overflow: "hidden",
    backgroundColor: "rgba(255, 253, 248, 0.16)",
  },
  journalWritingSheetBlank: { minHeight: 405 },
  journalWritingArea: {
    minHeight: 330,
    maxHeight: 540,
    paddingHorizontal: 10,
    paddingTop: 9,
    paddingBottom: 18,
    color: "#465545",
    fontFamily: cursiveFont,
    fontSize: 17,
    lineHeight: 29,
    backgroundColor: "transparent",
    zIndex: 2,
  },
  journalLineLayer: {
    ...StyleSheet.absoluteFillObject,
    top: 8,
    paddingHorizontal: 6,
    zIndex: 1,
  },
  journalRule: {
    height: 29,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(145, 128, 104, 0.18)",
  },
  journalPromptSlip: {
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 13,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "rgba(170, 149, 116, 0.40)",
    backgroundColor: "rgba(255, 251, 242, 0.82)",
    transform: [{ rotate: "-0.5deg" }],
  },
  journalPromptSlipTiltRight: { transform: [{ rotate: "0.7deg" }] },
  journalPromptSlipText: {
    color: "#5A5147",
    fontFamily: cursiveFont,
    fontSize: 18,
    lineHeight: 26,
    textAlign: "center",
  },
  journalReflectionNote: {
    marginTop: 15,
    padding: 15,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(132, 149, 123, 0.40)",
    backgroundColor: "rgba(226, 234, 219, 0.70)",
  },
  journalReflectionNoteTitle: {
    color: "#4D5948",
    fontFamily: cursiveFont,
    fontSize: 18,
    textAlign: "center",
  },
  journalReflectionNoteText: {
    color: "#586154",
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    marginTop: 5,
  },
  journalContinueQuestion: {
    color: "#5E574E",
    fontFamily: cursiveFont,
    fontSize: 16,
    textAlign: "center",
    marginTop: 18,
    marginBottom: 10,
  },
  journalBookmarkActions: { width: "100%", alignItems: "center" },
  journalBookmark: {
    width: "92%",
    marginBottom: 9,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  journalBookmarkSage: {
    borderColor: "rgba(94, 111, 87, 0.38)",
    backgroundColor: "rgba(141, 157, 132, 0.24)",
  },
  journalBookmarkCream: {
    borderColor: "rgba(157, 138, 105, 0.34)",
    backgroundColor: "rgba(235, 226, 207, 0.62)",
  },
  journalBookmarkSoft: {
    borderColor: "rgba(121, 129, 111, 0.28)",
    backgroundColor: "rgba(209, 217, 201, 0.44)",
  },
  journalBookmarkText: {
    color: "#4D5648",
    fontFamily: cursiveFont,
    fontSize: 17,
    textAlign: "center",
  },
  journalActionTitle: {
    color: "#465143",
    fontFamily: cursiveFont,
    fontSize: 16,
    textAlign: "center",
  },
  journalActionDetail: {
    color: "#6C655B",
    fontSize: 11.5,
    lineHeight: 16,
    textAlign: "center",
    marginTop: 2,
  },
  journalCloseTextButton: {
    alignSelf: "center",
    paddingVertical: 11,
    paddingHorizontal: 14,
    marginTop: 4,
  },
  journalCloseText: {
    color: "#6D6458",
    fontFamily: cursiveFont,
    fontSize: 15,
    textAlign: "center",
    textDecorationLine: "underline",
  },
  journalRibbonOpen: {
    position: "absolute",
    right: 24,
    bottom: -4,
    width: 9,
    height: 92,
    backgroundColor: "#AEB8A5",
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    transform: [{ rotate: "-1.5deg" }],
  },
  breathingExperience: {
    width: "100%",
    maxWidth: 410,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
    paddingHorizontal: 18,
  },
  breathingIntro: {
    color: "#F4F7F0",
    fontSize: 15,
    lineHeight: 23,
    textAlign: "center",
    marginTop: 8,
    paddingHorizontal: 18,
    textShadowColor: "rgba(22, 28, 20, 0.76)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
  breathingCircleStage: {
    height: 300,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  breathingGlow: {
    width: 174,
    height: 174,
    borderRadius: 87,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(247, 247, 232, 0.22)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 244, 0.76)",
    shadowColor: "#FFFDEB",
    shadowOpacity: 0.64,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 0 },
    elevation: 9,
  },
  breathingCircleInner: {
    width: 132,
    height: 132,
    borderRadius: 66,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(250, 249, 237, 0.52)",
  },
  breathingPhaseText: {
    color: "#4E5749",
    fontFamily: cursiveFont,
    fontSize: 20,
    lineHeight: 27,
    textAlign: "center",
    paddingHorizontal: 15,
  },
  breathingClosingText: {
    color: "#F4F7F0",
    fontFamily: cursiveFont,
    fontSize: 22,
    lineHeight: 29,
    textAlign: "center",
    marginTop: 2,
    textShadowColor: "rgba(22, 28, 20, 0.78)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
  meditationExperience: {
    width: "100%",
    maxWidth: 410,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 26,
    paddingHorizontal: 20,
  },
  meditationQuietSpace: {
    width: "100%",
    minHeight: 300,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  meditationLine: {
    color: "#F6F7F1",
    fontFamily: cursiveFont,
    fontSize: 27,
    lineHeight: 38,
    textAlign: "center",
    textShadowColor: "rgba(22, 28, 20, 0.82)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 7,
  },
  meditationClosing: {
    color: "#F4F7F0",
    fontFamily: cursiveFont,
    fontSize: 21,
    lineHeight: 29,
    textAlign: "center",
    paddingHorizontal: 20,
    marginBottom: 8,
    textShadowColor: "rgba(22, 28, 20, 0.76)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
  sunroomSingleInput: {
    minHeight: 52,
    marginBottom: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(202, 188, 167, 0.56)",
    backgroundColor: "rgba(255, 252, 246, 0.68)",
    color: "#46413B",
    fontSize: 16,
  },
  sunroomReflectionCard: {
    marginTop: 13,
    padding: 15,
    borderRadius: 21,
    backgroundColor: "rgba(223, 231, 216, 0.64)",
  },
  sunroomReflectionText: {
    color: "#4D5848",
    fontSize: 15,
    lineHeight: 23,
    textAlign: "center",
  },
  sunroomQuietCard: {
    paddingVertical: 24,
    paddingHorizontal: 18,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: "rgba(161, 178, 151, 0.50)",
    backgroundColor: "rgba(223, 231, 216, 0.68)",
  },
  sunroomQuietText: {
    color: "#46513F",
    fontFamily: cursiveFont,
    fontSize: 22,
    lineHeight: 31,
    textAlign: "center",
  },
  sunroomPrimaryButton: {
    alignSelf: "center",
    marginTop: 15,
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(241, 246, 237, 0.66)",
    backgroundColor: "rgba(54, 70, 50, 0.90)",
  },
  sunroomPrimaryButtonText: {
    color: "#F8FAF6",
    fontFamily: cursiveFont,
    fontSize: 19,
    textAlign: "center",
  },
  sunroomSecondaryButton: {
    alignSelf: "center",
    marginTop: 10,
    paddingVertical: 9,
    paddingHorizontal: 25,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(91, 107, 84, 0.40)",
    backgroundColor: "rgba(223, 231, 216, 0.56)",
  },
  sunroomSecondaryButtonText: {
    color: "#46513F",
    fontFamily: cursiveFont,
    fontSize: 18,
    textAlign: "center",
  },
  sunroomDisabledButton: {
    opacity: 0.36,
  },
  sunroomTextButton: {
    alignSelf: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  sunroomTextButtonText: {
    color: "#6D665D",
    fontFamily: cursiveFont,
    fontSize: 16,
    textAlign: "center",
    textDecorationLine: "underline",
  },
  sunroomClosingCard: {
    width: "100%",
    maxWidth: 405,
    paddingVertical: 24,
    paddingHorizontal: 22,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(215, 202, 183, 0.58)",
    backgroundColor: "rgba(242, 234, 220, 0.91)",
  },
  sunroomClosingText: {
    color: "#4F4A43",
    fontFamily: cursiveFont,
    fontSize: 25,
    lineHeight: 33,
    textAlign: "center",
  },

  kitchenLayer: {
    ...StyleSheet.absoluteFillObject,
    paddingTop: 78,
    paddingHorizontal: 16,
    paddingBottom: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  kitchenArrivalText: {
    color: "#FFF8E9",
    fontFamily: cursiveFont,
    fontSize: 29,
    lineHeight: 38,
    textAlign: "center",
    paddingHorizontal: 28,
    textShadowColor: "rgba(54, 35, 18, 0.90)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  kitchenMenuShell: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "78%",
    borderRadius: 32,
    borderWidth: 1,
    borderColor: "rgba(255, 244, 224, 0.38)",
    backgroundColor: "rgba(44, 31, 20, 0.44)",
    overflow: "hidden",
  },
  kitchenMenuContent: {
    paddingTop: 27,
    paddingHorizontal: 15,
    paddingBottom: 28,
  },
  kitchenSubtitle: {
    color: "#FFF7E8",
    fontFamily: cursiveFont,
    fontSize: 27,
    lineHeight: 35,
    textAlign: "center",
    marginBottom: 18,
    paddingHorizontal: 18,
    textShadowColor: "rgba(45, 28, 15, 0.88)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 7,
  },
  kitchenCard: {
    minHeight: 88,
    marginBottom: 13,
    paddingVertical: 15,
    paddingHorizontal: 14,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: "rgba(255, 244, 222, 0.48)",
    backgroundColor: "rgba(255, 250, 240, 0.76)",
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#2F1D10",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 3,
  },
  kitchenCardIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(236, 218, 187, 0.56)",
    marginRight: 11,
  },
  kitchenCardIcon: {
    fontSize: 20,
  },
  kitchenCardCopy: {
    flex: 1,
    paddingRight: 8,
  },
  kitchenCardTitle: {
    color: "#563A24",
    fontFamily: cursiveFont,
    fontSize: 19,
    lineHeight: 24,
  },
  kitchenCardText: {
    color: "#6B5949",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  kitchenCardArrow: {
    color: "rgba(86, 58, 36, 0.58)",
    fontSize: 28,
    lineHeight: 30,
  },
  kitchenFooterNote: {
    color: "#F8EEDB",
    fontFamily: cursiveFont,
    fontSize: 17,
    lineHeight: 23,
    textAlign: "center",
    marginTop: 10,
    paddingHorizontal: 12,
  },
  kitchenActivityCard: {
    width: "100%",
    maxWidth: 410,
    maxHeight: "84%",
    paddingVertical: 22,
    paddingHorizontal: 18,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: "rgba(255, 244, 224, 0.68)",
    backgroundColor: "rgba(255, 249, 237, 0.94)",
    overflow: "hidden",
  },
  kitchenActivityScroll: {
    paddingBottom: 4,
  },
  kitchenPreferenceScroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 4,
  },
  kitchenActivityHeader: {
    alignItems: "center",
    marginBottom: 4,
  },
  kitchenPreferenceHeader: {
    marginBottom: 1,
  },
  kitchenActivityIcon: {
    fontSize: 28,
    marginBottom: 4,
  },
  kitchenActivityTitle: {
    color: "#553922",
    fontFamily: cursiveFont,
    fontSize: 27,
    lineHeight: 34,
    textAlign: "center",
  },
  kitchenActivityText: {
    color: "#654F3D",
    fontFamily: cursiveFont,
    fontSize: 22,
    lineHeight: 29,
    textAlign: "center",
    marginTop: 8,
  },
  kitchenActivityHint: {
    color: "#7A6757",
    fontSize: 13,
    textAlign: "center",
    marginTop: 3,
    marginBottom: 9,
  },
  kitchenPreferenceSectionTitle: {
    color: "#654F3D",
    fontSize: 14,
    lineHeight: 19,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 13,
    marginBottom: 7,
  },
  kitchenCompactChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 7,
    marginBottom: 2,
  },
  kitchenCompactChip: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(163, 126, 85, 0.42)",
    backgroundColor: "rgba(250, 242, 228, 0.82)",
    paddingVertical: 8,
    paddingHorizontal: 11,
  },
  kitchenChoiceList: {
    marginTop: 16,
  },
  kitchenPreferenceChoiceList: {
    marginTop: 13,
  },
  kitchenChoiceRow: {
    minHeight: 58,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(185, 147, 103, 0.34)",
    backgroundColor: "rgba(244, 232, 211, 0.70)",
    paddingVertical: 10,
    paddingHorizontal: 13,
    marginBottom: 9,
    flexDirection: "row",
    alignItems: "center",
  },
  kitchenPreferenceChoiceRow: {
    minHeight: 60,
    marginBottom: 10,
    paddingVertical: 11,
  },
  kitchenChoiceIcon: {
    fontSize: 20,
    width: 33,
  },
  kitchenChoiceLabel: {
    flex: 1,
    color: "#5A402B",
    fontFamily: cursiveFont,
    fontSize: 19,
  },
  kitchenChoiceArrow: {
    color: "rgba(86, 58, 36, 0.58)",
    fontSize: 25,
  },
  kitchenChipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 4,
    marginBottom: 16,
  },
  kitchenChip: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(163, 126, 85, 0.42)",
    backgroundColor: "rgba(250, 242, 228, 0.82)",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  kitchenChipSelected: {
    borderColor: "rgba(91, 120, 76, 0.70)",
    backgroundColor: "rgba(215, 229, 205, 0.92)",
  },
  kitchenChipText: {
    color: "#694F39",
    fontSize: 13,
  },
  kitchenChipTextSelected: {
    color: "#40543A",
    fontWeight: "600",
  },
  kitchenNoteInput: {
    minHeight: 78,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(163, 126, 85, 0.34)",
    backgroundColor: "rgba(255, 252, 245, 0.86)",
    color: "#554333",
    fontSize: 15,
    lineHeight: 21,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  kitchenInventoryInput: {
    minHeight: 150,
    marginTop: 18,
    fontSize: 17,
    lineHeight: 24,
  },
  kitchenInventoryReassurance: {
    color: "#6B5B4E",
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 10,
    paddingHorizontal: 12,
  },
  kitchenInventoryError: {
    color: "#8A4E42",
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 4,
    paddingHorizontal: 12,
  },
  kitchenDoneTypingButton: {
    alignSelf: "center",
    paddingVertical: 8,
    paddingHorizontal: 18,
  },
  kitchenDoneTypingText: {
    color: "#6D5845",
    fontFamily: cursiveFont,
    fontSize: 16,
    textAlign: "center",
    textDecorationLine: "underline",
  },
  kitchenResultCard: {
    marginTop: 18,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: "rgba(117, 144, 103, 0.34)",
    backgroundColor: "rgba(225, 236, 217, 0.76)",
    paddingVertical: 17,
    paddingHorizontal: 16,
  },
  kitchenResultTitle: {
    color: "#42513D",
    fontFamily: cursiveFont,
    fontSize: 21,
    textAlign: "center",
  },
  kitchenResultText: {
    color: "#52604D",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 7,
  },
  kitchenResultNote: {
    color: "#52604D",
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 10,
    fontStyle: "italic",
  },
  kitchenLoadingCard: {
    marginTop: 24,
    alignItems: "center",
    gap: 12,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: "rgba(117, 144, 103, 0.34)",
    backgroundColor: "rgba(225, 236, 217, 0.76)",
    paddingVertical: 24,
    paddingHorizontal: 18,
  },
  kitchenMealCard: {
    marginTop: 16,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: "rgba(117, 144, 103, 0.34)",
    backgroundColor: "rgba(239, 244, 231, 0.88)",
    overflow: "hidden",
  },
  kitchenMealCardExpanded: {
    backgroundColor: "rgba(239, 244, 231, 0.94)",
  },
  kitchenMealHeader: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 17,
    paddingLeft: 16,
    paddingRight: 12,
  },
  kitchenMealHeaderText: {
    flex: 1,
    paddingLeft: 24,
  },
  kitchenMealChevron: {
    width: 24,
    color: "#718067",
    fontSize: 26,
    lineHeight: 28,
    textAlign: "center",
    marginLeft: 4,
  },
  kitchenMealDetails: {
    borderTopWidth: 1,
    borderTopColor: "rgba(117, 144, 103, 0.22)",
    paddingHorizontal: 16,
    paddingBottom: 18,
  },
  kitchenMealNumber: {
    color: "#718067",
    fontFamily: cursiveFont,
    fontSize: 15,
    textAlign: "center",
  },
  kitchenMealTitle: {
    color: "#42513D",
    fontFamily: cursiveFont,
    fontSize: 23,
    lineHeight: 29,
    textAlign: "center",
    marginTop: 2,
  },
  kitchenMealFit: {
    color: "#52604D",
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 7,
  },
  kitchenMealTime: {
    color: "#6D785F",
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 6,
  },
  kitchenMealSectionTitle: {
    color: "#53604D",
    fontFamily: cursiveFont,
    fontSize: 18,
    marginTop: 15,
    marginBottom: 4,
  },
  kitchenMealListItem: {
    color: "#596153",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 2,
  },
  kitchenMealSwap: {
    color: "#61705B",
    fontSize: 12,
    lineHeight: 18,
    fontStyle: "italic",
    marginTop: 14,
  },
  kitchenClosingNote: {
    color: "#52604D",
    fontFamily: cursiveFont,
    fontSize: 19,
    lineHeight: 25,
    textAlign: "center",
    marginTop: 18,
    paddingHorizontal: 8,
  },
  kitchenComingSoonCard: {
    marginTop: 18,
    padding: 16,
    borderRadius: 21,
    backgroundColor: "rgba(225, 236, 217, 0.72)",
  },
  kitchenComingSoonText: {
    color: "#4D5848",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },
  kitchenPrimaryButton: {
    alignSelf: "center",
    marginTop: 18,
    paddingVertical: 11,
    paddingHorizontal: 23,
    borderRadius: 24,
    backgroundColor: "rgba(91, 61, 36, 0.92)",
  },
  kitchenDisabledButton: {
    opacity: 0.38,
  },
  kitchenPrimaryButtonText: {
    color: "#FFF9EE",
    fontFamily: cursiveFont,
    fontSize: 18,
    textAlign: "center",
  },
  kitchenMoreIdeasButton: {
    alignSelf: "center",
    marginTop: 20,
    paddingVertical: 11,
    paddingHorizontal: 22,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(91, 120, 76, 0.62)",
    backgroundColor: "rgba(225, 236, 217, 0.82)",
  },
  kitchenMoreIdeasButtonText: {
    color: "#4B6242",
    fontFamily: cursiveFont,
    fontSize: 18,
    textAlign: "center",
  },
  kitchenTextButton: {
    alignSelf: "center",
    marginTop: 13,
    paddingVertical: 7,
    paddingHorizontal: 10,
  },
  kitchenTextButtonText: {
    color: "#735A43",
    fontFamily: cursiveFont,
    fontSize: 16,
    textAlign: "center",
    textDecorationLine: "underline",
  },

  backButton: {
    position: "absolute",
    top: 46,
    left: 14,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(225, 236, 217, 0.72)",
    backgroundColor: "rgba(28, 38, 27, 0.56)",
  },
  backButtonText: {
    color: sageText,
    fontFamily: cursiveFont,
    fontSize: 16,
    textAlign: "center",
    textShadowColor: "rgba(10, 15, 9, 1)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
});
// Filler word data with alternatives and suggestions
export const fillerWordData = {
  "um": {
    alternatives: ["(Pause briefly)"],
    suggestion: "Try pausing silently to gather your thoughts instead of fillers."
  },
  "uh": {
    alternatives: ["(Pause briefly)"],
    suggestion: "Try pausing silently to gather your thoughts instead of fillers."
  },
  "like": {
    alternatives: ["such as", "for example"],
    suggestion: "Use precise comparison words instead of \"like\" filler."
  },
  "so": {
    alternatives: ["therefore", "thus"],
    suggestion: "Use causal connectors purposefully, eliminate filler usage."
  },
  "you know": {
    alternatives: ["(Omit)"],
    suggestion: "Remove redundant phrases; communicate clearly and directly."
  },
  "actually": {
    alternatives: ["in fact", "as a matter of fact"],
    suggestion: "Use meaningfully, avoid as hesitation markers."
  },
  "basically": {
    alternatives: ["fundamentally", "essentially"],
    suggestion: "Avoid overuse; focus on key ideas without fillers."
  },
  "literally": {
    alternatives: ["exactly", "verbatim"],
    suggestion: "Employ literally only when precise, avoid filler usage."
  },
  "well": {
    alternatives: ["(Pause or transition)"],
    suggestion: "Use as speech organizer, not filler; pause instead."
  },
  "i mean": {
    alternatives: ["in other words"],
    suggestion: "Clarify statements succinctly rather than hedging."
  },
  "right": {
    alternatives: ["correct", "exactly"],
    suggestion: "Use for confirmation sparingly to avoid filler sounding."
  },
  "okay": {
    alternatives: ["all set", "very well"],
    suggestion: "Use intentionally when aligning with audience."
  },
  "kind of": {
    alternatives: ["somewhat", "partially"],
    suggestion: "Choose precise quantifiers rather than vague fillers."
  },
  "sort of": {
    alternatives: ["somewhat", "partially"],
    suggestion: "Choose precise quantifiers rather than vague fillers."
  },
  "just": {
    alternatives: ["only", "simply"],
    suggestion: "Eliminate filler 'just' unless necessary for meaning."
  }
};

export const getFillerSuggestion = (fillerWord) => {
  const normalized = fillerWord.toLowerCase().trim();
  return fillerWordData[normalized] || {
    alternatives: ["(Pause)"],
    suggestion: "Try pausing instead of using filler words."
  };
};
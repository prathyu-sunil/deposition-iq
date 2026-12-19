
export const DEMO_CANDIDATES = [
  {
    topic: "Whereabouts on November 3rd",
    claim1: "I was at home all evening.",
    claim2:
      "I think I went out briefly to get some groceries, maybe around 7:30, but came right back.",
    type: "DIRECT",
    reasoning:
      "Staying home all evening conflicts with leaving home during that same evening. However, the second statement contains uncertainty.",
    sameSubject: true,
    temporalAlignment: "SAME",
    relationship: "EXPLICIT_CONFLICT",
    assumptions: [],
  },
  {
    topic: "Time of going to sleep",
    claim1: "Around 10, maybe 10:30.",
    claim2: "It was late. Midnight maybe.",
    type: "DIRECT",
    reasoning:
      "The witness provides substantially different estimates of the time they went to sleep on the same evening.",
    sameSubject: true,
    temporalAlignment: "SAME",
    relationship: "EXPLICIT_CONFLICT",
    assumptions: [],
  },
  {
    topic: "Prior knowledge of Daniel Cho",
    claim1:
      "I'd never heard of him before this whole thing started.",
    claim2:
      "I knew of him. We had mutual friends.",
    type: "INFERENTIAL",
    reasoning:
      "Having mutual friends may suggest earlier awareness of Daniel Cho, but the second statement does not establish exactly when that awareness began.",
    sameSubject: true,
    temporalAlignment: "UNCLEAR",
    relationship: "LOGICAL_CONFLICT",
    assumptions: [
      "The witness knew of Daniel Cho before the events under investigation.",
    ],
  },
  {
    topic: "Pizza versus groceries",
    claim1: "I ordered pizza around 7pm",
    claim2:
      "I think I went out briefly to get some groceries",
    type: "FALSE_POSITIVE",
    reasoning:
      "Ordering pizza and purchasing groceries are compatible activities. Both could have occurred on the same evening.",
    sameSubject: true,
    temporalAlignment: "SAME",
    relationship: "COMPATIBLE",
    assumptions: [],
  },
  {
    topic: "Speaking versus waving",
    claim1: "No, I was alone.",
    claim2:
      "We waved or something in the parking lot.",
    type: "FALSE_POSITIVE",
    reasoning:
      "Waving does not necessarily involve speaking. The original question concerned whether the witness spoke to anyone.",
    sameSubject: false,
    temporalAlignment: "SAME",
    relationship: "COMPATIBLE",
    assumptions: [],
  },
  {
    topic: "Warehouse versus surrounding area",
    claim1:
      "No, never. I don't even know where that is.",
    claim2:
      "I've driven through that part of town.",
    type: "FALSE_POSITIVE",
    reasoning:
      "Driving through an area does not establish that the witness visited or knew the location of a specific warehouse.",
    sameSubject: false,
    temporalAlignment: "SAME",
    relationship: "COMPATIBLE",
    assumptions: [],
  },
];

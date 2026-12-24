import {
  DEFAULT_DEBATE_CONFIG,
  DEFAULT_PERSONA_NAMES,
  CameoId,
  DebateConfig,
  IdeaPayload,
  Opinion,
  PersonaId,
  PersonaNames,
  PostureKey,
  PosturePlaybook,
  RiskItem,
  ScenarioCase,
  SummaryResponse,
  VerdictType,
  getFirstName,
  normalizeWeights,
} from "./personas";

export const CURATED_IDEAS: Omit<IdeaPayload, "source">[] = [
  {
    title: "10-Minute Fresh Protein & Macro Kits in Tier-1 India",
    category: "Quick-Commerce",
    region: "India · Metros",
    prompt:
      "Launch a dark-store-led 10-minute delivery brand for chef-prepped, macro-counted fresh protein bowls and meal kits in Bengaluru, Mumbai, and Gurgaon—priced at ₹249 with zero preservatives and a ₹1,499 weekly pass.",
    metricsHint: "AOV ₹340 · Target GM 42% · 4-hr shelf life",
  },
  {
    title: "AI CFO Copilot for Mid-Market Manufacturing Exporters",
    category: "AI-Native SaaS",
    region: "Global · US/EU/India",
    prompt:
      "Build an AI-native finance and treasury copilot that connects directly to Tally/SAP/NetSuite for $10M–$100M manufacturing exporters to automate FX hedging alerts, invoice reconciliation, and working-capital forecasting at $2,500/month.",
    metricsHint: "ACV $30k · Target NRR 128% · ERP integration heavy",
  },
  {
    title: "Rent-a-Clinic Micro-Suites for Dermatologists & Aesthetics",
    category: "Health-Tech / Ops",
    region: "India · Urban",
    prompt:
      "Acquire leased 1,200 sq ft premium retail spaces, outfit them with ₹1.8Cr laser/diagnostic gear, and lease chairs by the hour to independent dermatologists and aesthetic doctors taking a 30% revenue share.",
    metricsHint: "CapEx ₹2.4Cr/pod · Payback 28 mo · 62% utilization floor",
  },
  {
    title: "Zero-Return-Fee AI Fit Layer for Fast-Fashion D2C",
    category: "D2C Enabler",
    region: "Global · Apparel",
    prompt:
      "Should an Indian apparel D2C brand spend $400k building a proprietary 3D body-scan sizing agent to cut return-to-origin (RTO) losses from 34% to 18%, or partner with a third-party widget and focus budget on offline pop-ups?",
    metricsHint: "RTO 34% · Return cost ₹190/order · 14% conversion lift claim",
  },
  {
    title: "EV Battery-Swap Subscription for Regional Cold-Chain Vans",
    category: "Mobility & Infra",
    region: "India · Logistics",
    prompt:
      "Deploy 180 highway battery-swap stations tailored to refrigerated 3-wheeler and light commercial EVs hauling dairy and pharma between Tier-1 and Tier-2 hubs on a per-kWh SLA subscription.",
    metricsHint: "Utilization break-even 41% · High grid CapEx · B2B contracts",
  },
  {
    title: "Premium Non-Alcoholic Botanical Spirits via Quick-Commerce",
    category: "Consumer / D2C",
    region: "India & UK",
    prompt:
      "Launch an ₹1,199 zero-proof adaptogen aperitif positioned for urban Gen-Z dinner parties, bypassing traditional alcohol licensing delays and launching exclusively on Blinkit, Zepto, and Swiggy Instamart.",
    metricsHint: "GM 68% · Repeat D90 unknown · Ad spend 38% of revenue",
  },
  {
    title: "Voice-AI Collections Agent for Rural & Semi-Urban NBFCs",
    category: "Fintech / AI",
    region: "India · Bharat",
    prompt:
      "Replace outbound call-center teams with multilingual vernacular Voice-AI agents (Hindi, Tamil, Marathi, Telugu) that handle empathetic EMI reminders and UPI repayment links for NBFC micro-lenders.",
    metricsHint: "Cost -65%/call · RBI compliance risk · Recovery lift +4.2%",
  },
  {
    title: "B2B Surplus Inventory Auction Marketplace for Kirana Chains",
    category: "B2B Commerce",
    region: "India · FMCG",
    prompt:
      "Create a flash-auction B2B marketplace where FMCG brands liquidate near-expiry stock (30–60 days left) at 40–70% discounts exclusively to verified neighborhood supermarkets and HORECA kitchens.",
    metricsHint: "Take rate 8% · Cold-start liquidity · Reverse logistics risk",
  },
  {
    title: "Vertical AI Procurement Agent for Boutique Hotel Groups",
    category: "B2B SaaS",
    region: "Global · Hospitality",
    prompt:
      "An autonomous purchasing agent that negotiates linen, F&B, and amenity quotes with local vendors via WhatsApp and email for 10–50 room independent hotels, charging 15% of verified savings.",
    metricsHint: "Outcome pricing · Long trust cycle · Fragmented suppliers",
  },
  {
    title: "Micro-Warehouse Luxury Sneaker Care & Authentication Network",
    category: "Consumer Services",
    region: "Global · Metros",
    prompt:
      "Scale a 24-hour doorstep sneaker restoration, authentication, and resale escrow service using hub-and-spoke micro-workshops in 8 metro cities targeting high-AOV collectors.",
    metricsHint: "AOV $42 · Labor-intensive · High NPS / referral loop",
  },
  {
    title: "Subscription-First Kids' Screen-Free Robotics Crate",
    category: "EdTech / Hardware",
    region: "US & India",
    prompt:
      "Shift a profitable one-time STEM toy brand into a $39/month progressive robotics subscription crate bundled with an iPad-free companion challenge book—accepting a 40% short-term cashflow dip for recurring revenue.",
    metricsHint: "Churn risk M4 · BOM $11.50 · Gift seasonality",
  },
  {
    title: "Fractional AI Compliance Auditors for Series A–C Startups",
    category: "Service-as-Software",
    region: "Global · Enterprise",
    prompt:
      "Launch a hybrid AI + human compliance firm guaranteeing SOC 2, ISO 27001, and DPDP Act audit readiness in 14 days at a flat $18k annual fee—undercutting Big 4 advisories by 70%.",
    metricsHint: "Gross margin 74% · Liability cap critical · Fast sales cycle",
  },
];

type DomainProfile = {
  id: string;
  keywords: string[];
  label: string;
  growthMetric: string;
  cfoMetric: string;
  opsMetric: string;
};

const DOMAIN_PROFILES: DomainProfile[] = [
  {
    id: "qcomm",
    keywords: ["10-minute", "quick-commerce", "dark-store", "dark store", "blinkit", "zepto", "instamart", "delivery", "meal", "protein", "grocery", "fresh"],
    label: "quick-commerce consumer wedge",
    growthMetric: "Target W4 Repeat: > 32%",
    cfoMetric: "CM2 Floor: ≥ ₹28/order",
    opsMetric: "Wastage Cap: < 3.5%",
  },
  {
    id: "ai_saas",
    keywords: ["ai", "copilot", "agent", "saas", "erp", "workflow", "automation", "voice", "llm", "software", "compliance", "soc 2"],
    label: "AI-native workflow product",
    growthMetric: "Pilot-to-Paid: > 35%",
    cfoMetric: "Gross Margin: ≥ 72%",
    opsMetric: "Error SLA: < 0.8%",
  },
  {
    id: "d2c",
    keywords: ["d2c", "brand", "apparel", "fashion", "spirit", "beverage", "consumer", "sneaker", "toy", "crate", "subscription", "rto"],
    label: "consumer brand & retention play",
    growthMetric: "Organic Mix: > 40% D90",
    cfoMetric: "CAC Payback: < 6 mo",
    opsMetric: "Return Rate: < 18%",
  },
  {
    id: "infra",
    keywords: ["battery", "ev", "swap", "clinic", "capex", "warehouse", "cold-chain", "logistics", "hardware", "station", "lease", "retail"],
    label: "asset-heavy physical network",
    growthMetric: "Hub Density: 15+ nodes",
    cfoMetric: "Asset Payback: < 24 mo",
    opsMetric: "Utilization Floor: ≥ 60%",
  },
  {
    id: "fintech",
    keywords: ["fintech", "nbfc", "emi", "upi", "lending", "credit", "payments", "treasury", "fx", "collections", "rbi"],
    label: "regulated fintech distribution",
    growthMetric: "Recovery Lift: +400 bps",
    cfoMetric: "Take Rate: ≥ 180 bps",
    opsMetric: "Audit Pass: 100% zero-breach",
  },
];

function detectDomain(pitch: string): DomainProfile {
  const lower = pitch.toLowerCase();
  for (const profile of DOMAIN_PROFILES) {
    if (profile.keywords.some((kw) => lower.includes(kw))) {
      return profile;
    }
  }
  return {
    id: "general",
    keywords: [],
    label: "strategic market bet",
    growthMetric: "Wedge Share: Top 2 in 18 mo",
    cfoMetric: "Burn Multiple: < 1.8x",
    opsMetric: "10× Readiness: SLA ≥ 98%",
  };
}

const TRAILING_STOPWORDS = new Set([
  "and", "or", "but", "the", "a", "an", "for", "of", "to", "in", "on",
  "at", "by", "with", "from", "into", "over", "under", "as", "is", "are",
  "that", "which", "who", "while", "if", "than", "vs", "via",
]);

function extractPitchAnchor(pitch: string): string {
  const cleaned = pitch.replace(/\s+/g, " ").trim().replace(/[.?!]+$/, "");
  const words = cleaned.split(" ").filter(Boolean);
  if (words.length <= 7) return cleaned;
  const slice = words.slice(0, 7);
  while (slice.length > 3 && TRAILING_STOPWORDS.has(slice[slice.length - 1].toLowerCase().replace(/[^a-z]/g, ""))) {
    slice.pop();
  }
  return slice.join(" ").replace(/[,:;—-]+$/, "");
}

function seededPick<T>(items: T[], seedStr: string): T {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  return items[hash % items.length];
}

export function generateFallbackIdea(excludeTitles: string[] = []): IdeaPayload {
  const excluded = new Set(excludeTitles.map((t) => t.toLowerCase().trim()));
  const available = CURATED_IDEAS.filter((idea) => !excluded.has(idea.title.toLowerCase().trim()));
  const pool = available.length > 0 ? available : CURATED_IDEAS;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return { ...pick, source: "simulation" };
}

export function generateFallbackOpinion(
  pitch: string,
  personaId: PersonaId,
  round: number = 1,
  previousOpinions: Opinion[] = [],
  personaNames: PersonaNames = DEFAULT_PERSONA_NAMES,
  config: DebateConfig = DEFAULT_DEBATE_CONFIG,
  rebuttal?: string,
  cameoId?: CameoId
): Opinion {
  const gFirst = getFirstName(personaNames.growth);
  const cFirst = getFirstName(personaNames.cfo);
  const oFirst = getFirstName(personaNames.ops);
  const domain = detectDomain(pitch);
  const anchor = extractPitchAnchor(pitch);
  const seed = `${pitch}-${personaId}-${round}-${previousOpinions.length}`;
  const id = `${personaId}-r${round}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const now = new Date().toISOString();

  if (cameoId === "modiji") {
    return {
      id,
      personaId,
      headline: "Mitron, buniyaad mazboot karo aur Aatmanirbhar scale banao!",
      argument: `Mitron, bhaiyon aur behno! Dekhiye, "${anchor}" sirf ek spreadsheet nahi hai, yeh Digital India aur Bharat ke naye market ka ek bada avsar hai. Agar aap Tier-1 ke saath Tier-2 aur Tier-3 shehron ka trust jeet lein, toh scale ko koi rok nahi sakta. Lekin yaad rakhiye, bina mazboot unit economics aur transparent supply chain ke growth adhoori hai. Pehle ek city mein profitability pakki kijiye, domestic vendors ko jodiye — tabhi banega sabka growth, sabka profit!`,
      stance: "CONSTRUCTIVE",
      conviction: 86,
      keyMetric: "Bharat Scale: 100+ Cities",
      challengeTo: personaId === "growth" ? "cfo" : "growth",
      killerQuestion: "Bina subsidy aur discount ke yeh model agle 50 crore Bharatiya customers tak kaise pahunchega?",
      dealBreaker: "Sirf metro discounts par tika burn rate aur Tier-2 towns mein zero organic demand.",
      isRebuttalResponse: Boolean(rebuttal?.trim()),
      round,
      source: "simulation",
      timestamp: now,
    };
  }

  if (cameoId === "ironman") {
    return {
      id,
      personaId,
      headline: "Automate the moat before competitors wake up",
      argument: `Alright team, "${anchor}" is cute—now let's stop thinking like a lemonade stand and build an actual technological moat. If I have to watch one more timid spreadsheet fight over pennies inside this ${domain.label}, I'm going to prototype the entire stack over a weekend. Replace manual friction with real telemetry, AI automation, and ruthless engineering leverage, then let the margins follow.`,
      stance: "CONSTRUCTIVE",
      conviction: 88,
      keyMetric: "Automation Leverage: > 80%",
      challengeTo: personaId === "cfo" ? "ops" : "cfo",
      killerQuestion: "Where is the proprietary tech moat that stops a funded clone in 90 days?",
      dealBreaker: "Zero defensible IP—just slapping a slick app over manual ops.",
      isRebuttalResponse: Boolean(rebuttal?.trim()),
      round,
      source: "simulation",
      timestamp: now,
    };
  }

  if (cameoId === "batman") {
    return {
      id,
      personaId,
      headline: "I trust zero forecasts. Show me the contingency plan.",
      argument: `Your deck assumes daylight lasts forever around "${anchor}". In the dark, this ${domain.label} faces rising CAC, brittle vendors, and competitors fighting dirty. I don't invest in hope—I invest in survival when half your assumptions break at once. Lock down your downside fortress, prove cash runway under stress, and bring me Plan B and Plan C.`,
      stance: "SKEPTICAL",
      conviction: 91,
      keyMetric: "Stress Runway: ≥ 24 mo",
      challengeTo: personaId === "growth" ? "cfo" : "growth",
      killerQuestion: "When your top acquisition channel disappears overnight, what keeps the lights on?",
      dealBreaker: "No credible contingency plan or single-point-of-failure dependency.",
      isRebuttalResponse: Boolean(rebuttal?.trim()),
      round,
      source: "simulation",
      timestamp: now,
    };
  }

  if (cameoId === "gabbar") {
    return {
      id,
      personaId,
      headline: "Jo darr gaya, samjho churn ho gaya!",
      argument: `Arre o founders! Kitne customers the jo "${anchor}" par bina discount ke dobara wapas aaye? Slides par toh sab sher bante hain, par asli dhandha gali-sadak par competition ke beech hota hai! Bahut na-insaafi hai yeh CAC agar har mahine retention leak hota rahe. Ab tera kya hoga, burn rate? Pehle repeat habit aur ground execution pakka karo, warna is boardroom se sirf khaali haath jaoge!`,
      stance: "CAUTIOUS",
      conviction: 89,
      keyMetric: "D90 Repeat: Pakka > 35%",
      challengeTo: personaId === "growth" ? "ops" : "growth",
      killerQuestion: "Promo code band karne ke agle din kitne asli paying customers bachte hain?",
      dealBreaker: "Subsidized demand ke peeche mara hua retention aur negative contribution margin.",
      isRebuttalResponse: Boolean(rebuttal?.trim()),
      round,
      source: "simulation",
      timestamp: now,
    };
  }

  const isFollowUp = round > 1;
  const isRebuttal = Boolean(rebuttal?.trim());
  const rebuttalNote = isRebuttal ? ` On your point ("${rebuttal!.trim().slice(0, 75)}"),` : "";
  const budgetNote = config.budget.trim() ? ` against a ${config.budget.trim()} budget` : "";
  const hasCfoCritique = previousOpinions.some((o) => o.personaId === "cfo");
  const hasGrowthCritique = previousOpinions.some((o) => o.personaId === "growth");

  if (personaId === "growth") {
    const r1Headlines = [
      "Win the habit wedge before incumbents wake up",
      "Asymmetric upside justifies an aggressive land-grab",
      "High-frequency pain creates an unfair distribution moat",
    ];
    const r2Headlines = [
      "Margin discipline kills category leaders too early",
      "Speed to density beats a tidy Day-1 spreadsheet",
      "Price for frequency first, monetize trust later",
    ];
    const arg = isFollowUp
      ? `Arre yaar, ${cFirst} wants mature-stage payback on a nascent ${domain.label}, which is how funds miss category winners. With "${anchor}", the real asset isn't Month-1 contribution margin—it's owning the default customer habit and switching cost before copycats flood the channel. ${oFirst}'s operational caution is valid later, but perfecting SOPs for a market someone else owns is a guaranteed zero. Fund a 90-day velocity sprint in one tight geography and watch organic word-of-mouth do the heavy lifting.`
      : `Look past the surface friction of "${anchor}", yaar—this taps a repeatable, high-urgency behavioral loop inside a classic ${domain.label}. Early cohorts won't just try this once; if the core promise lands ekdum on Day 1, referral velocity will compress acquisition costs dramatically. ${cFirst} will instinctively fixate on Day-1 unit drag, and ${oFirst} will worry about edge cases at scale, but distribution windows don't stay open for cautious committees. Move fast to lock the flagship wedge and let density bend the margin curve.`;

    return {
      id,
      personaId,
      headline: seededPick(isFollowUp ? r2Headlines : r1Headlines, seed),
      argument: (rebuttalNote ? `${rebuttalNote.trim()} ` : "") + arg,
      stance: isFollowUp ? "HIGH CONVICTION" : "BULLISH",
      conviction: isFollowUp ? 84 : 78,
      keyMetric: domain.growthMetric,
      challengeTo: hasCfoCritique ? "cfo" : "ops",
      killerQuestion: `Which single acquisition channel drives your first 10,000 repeat users${budgetNote} without discounting?`,
      dealBreaker: "Organic Day-90 cohort retention slips below 20% once launch incentives end.",
      isRebuttalResponse: isRebuttal,
      round,
      source: "simulation",
      timestamp: now,
    };
  }

  if (personaId === "cfo") {
    const r1Headlines = [
      "Pass until payback clears 12 months unsubsidized",
      "Top-line velocity means nothing with negative CM2",
      "This looks like revenue bought with investor equity",
    ];
    const r2Headlines = [
      "Strip out promos and prove organic retention first",
      "Working capital drag will starve the balance sheet",
      "Raise the margin floor before scaling city two",
    ];
    const arg = isFollowUp
      ? `Dekho, ${gFirst} keeps waving the category-winner flag around "${anchor}", but hope is not a capital allocation strategy. Strip out introductory discounts, channel commissions, and hidden servicing costs—show me the pakka hisaab per transaction on Month 6. In a ${domain.label}, burn compounds faster than brand love the moment acquisition channels saturate. Gate every expansion tranche on audited cohort payback and positive contribution margin, not vanity order velocity.`
      : `Before we fall in love with the narrative around "${anchor}", dekho—let's interrogate the cash engine underneath this ${domain.label}. ${hasGrowthCritique ? `${gFirst} is pricing in viral adoption that rarely survives past early adopters, ` : "Aggressive expansion plans routinely underestimate paid CAC inflation, "}leaving a painful gap between headline growth and actual contribution margin. I want unsubsidized Day-90 retention, fully loaded payback under a stressed CAC scenario, and pakka burn discipline. Until unit economics hold without equity fuel, this is a disciplined hold.`;

    return {
      id,
      personaId,
      headline: seededPick(isFollowUp ? r2Headlines : r1Headlines, seed),
      argument: (rebuttalNote ? `${rebuttalNote.trim()} ` : "") + arg,
      stance: isFollowUp ? "BEARISH" : "SKEPTICAL",
      conviction: isFollowUp ? 88 : 82,
      keyMetric: domain.cfoMetric,
      challengeTo: "growth",
      killerQuestion: `What is your fully loaded CM2 and payback month${budgetNote} if paid CAC rises 40% over the next two quarters?`,
      dealBreaker: "Contribution margin stays negative after full servicing, returns, and channel fees past Month 9.",
      isRebuttalResponse: isRebuttal,
      round,
      source: "simulation",
      timestamp: now,
    };
  }

  // ops
  const r1Headlines = [
    "Ask what breaks at 10× volume before writing checks",
    "Execution variance will quietly erode the margin model",
    "Standardize the core node before cloning the playbook",
  ];
  const r2Headlines = [
    "Human bottlenecks don't vanish inside pitch decks",
    "Compliance and vendor SLAs are the real kill-switch",
    "Pilot boring reliability before chasing blitzscale",
  ];
  const arg = isFollowUp
    ? `Both ${gFirst} and ${cFirst} are debating this "${anchor}" bet from 30,000 feet while ignoring the asli problem on the floor. At 10× volume inside a ${domain.label}, supplier drift, peak-hour SLA misses, and frontline hiring churn become existential—no jugaad fixes that. You can't patch broken dispatch, inconsistent quality, or regulatory scrutiny with either ad spend or a spreadsheet covenant. Prove one repeatable micro-hub hits 98% SLA reliability for eight straight weeks before expanding the footprint.`
    : `Dekho, from an execution seat, "${anchor}" succeeds or dies on unglamorous repeatability rather than pitch-deck storytelling. In a ${domain.label}, the first 100 customers forgive chalta hai friction because founders hand-hold every exception—the next 10,000 churn the moment fulfillment, onboarding, or compliance slips. ${hasCfoCritique ? `${cFirst}'s model assumes smooth steady-state variance, while ${gFirst} assumes demand absorbs operational lag—neither holds at peak load.` : "Aggressive growth targets routinely outpace hiring, vendor readiness, and QA instrumentation."} Lock down the failure modes, audit regulatory exposure, and build the 10× playbook sahi se before hitting the accelerator.`;

  return {
    id,
    personaId,
    headline: seededPick(isFollowUp ? r2Headlines : r1Headlines, seed),
    argument: (rebuttalNote ? `${rebuttalNote.trim()} ` : "") + arg,
    stance: isFollowUp ? "CONDITIONAL" : "CAUTIOUS",
    conviction: isFollowUp ? 83 : 76,
    keyMetric: domain.opsMetric,
    challengeTo: hasGrowthCritique ? "growth" : "cfo",
    killerQuestion: `Which single vendor, license, or staffing choke point breaks first when peak weekly volume jumps 10×?`,
    dealBreaker: "Repeated SLA breaches or regulatory audit failures during the first 8-week pilot stress test.",
    isRebuttalResponse: isRebuttal,
    round,
    source: "simulation",
    timestamp: now,
  };
}

export function generateFallbackSummary(
  pitch: string,
  opinions: Opinion[],
  personaNames: PersonaNames = DEFAULT_PERSONA_NAMES
): SummaryResponse {
  const gFirst = getFirstName(personaNames.growth);
  const cFirst = getFirstName(personaNames.cfo);
  const oFirst = getFirstName(personaNames.ops);
  const domain = detectDomain(pitch);
  const anchor = extractPitchAnchor(pitch);

  // Dynamic weights influenced by domain & stance conviction
  let baseWeights: Record<PersonaId, number> = { growth: 34, cfo: 36, ops: 30 };
  if (domain.id === "qcomm") baseWeights = { growth: 32, cfo: 36, ops: 32 };
  if (domain.id === "ai_saas") baseWeights = { growth: 40, cfo: 34, ops: 26 };
  if (domain.id === "d2c") baseWeights = { growth: 36, cfo: 42, ops: 22 };
  if (domain.id === "infra") baseWeights = { growth: 24, cfo: 36, ops: 40 };
  if (domain.id === "fintech") baseWeights = { growth: 28, cfo: 36, ops: 36 };

  // Nudge slightly based on latest opinion convictions
  const latestByPersona: Partial<Record<PersonaId, Opinion>> = {};
  for (const op of opinions) {
    latestByPersona[op.personaId] = op;
  }
  const adjusted: Record<PersonaId, number> = {
    growth: baseWeights.growth + ((latestByPersona.growth?.conviction ?? 75) - 75) * 0.25,
    cfo: baseWeights.cfo + ((latestByPersona.cfo?.conviction ?? 75) - 75) * 0.25,
    ops: baseWeights.ops + ((latestByPersona.ops?.conviction ?? 75) - 75) * 0.25,
  };
  const weights = normalizeWeights(adjusted);

  const stanceToDecision = (op?: Opinion, fallback: VerdictType = "CONDITIONAL PASS"): VerdictType => {
    if (!op) return fallback;
    if (op.stance === "BULLISH" || op.stance === "HIGH CONVICTION") return "BACK IT";
    if (op.stance === "BEARISH") return "HARD PASS";
    if (op.stance === "SKEPTICAL" && op.conviction >= 88) return "HARD PASS";
    return "CONDITIONAL PASS";
  };

  const personaDecisions: Record<PersonaId, VerdictType> = {
    growth: stanceToDecision(latestByPersona.growth, "BACK IT"),
    cfo: stanceToDecision(latestByPersona.cfo, "CONDITIONAL PASS"),
    ops: stanceToDecision(latestByPersona.ops, "CONDITIONAL PASS"),
  };

  const decision: VerdictType =
    weights.growth >= 44
      ? "BACK IT"
      : weights.cfo >= 44 && personaDecisions.cfo === "HARD PASS"
      ? "HARD PASS"
      : "CONDITIONAL PASS";

  const blindSpots = [
    `Subsidized demand masking true unassisted retention beyond Day 90 for "${anchor}".`,
    `Hidden operational & servicing costs that compress gross margin once founder hand-holding stops.`,
    `Competitive replication speed once the initial wedge proves customer willingness to pay.`,
  ];

  const riskRegister: RiskItem[] = [
    {
      title: "Payback Drift Under Rising Paid CAC",
      owner: "cfo",
      severity: "HIGH",
      mitigation: "Cap expansion spend until blended payback holds under 12 months for 2 consecutive cohorts.",
    },
    {
      title: "10× Fulfillment / SLA Degradation",
      owner: "ops",
      severity: domain.id === "infra" || domain.id === "qcomm" ? "HIGH" : "MEDIUM",
      mitigation: "Instrument automated exception alerts and validate single-node reliability for 8 weeks.",
    },
    {
      title: "Distribution Window Compression",
      owner: "growth",
      severity: "MEDIUM",
      mitigation: "Lock high-intent anchor channels and referral loops before broadening target segments.",
    },
  ];

  const diligenceSteps = [
    `Run a 6-week ring-fenced cohort test measuring unsubsidized repeat usage and ${domain.cfoMetric.toLowerCase()}.`,
    `Audit fully loaded contribution margin (CM2) including returns, wastage, support load, and payment fees.`,
    `Stress-test operations at 3× simulated peak volume to surface top vendor, staffing, or compliance bottlenecks.`,
    `Interview 12 churned or reluctant prospects to isolate willingness-to-pay barriers before committing scale capital.`,
  ];

  const coreTension =
    domain.id === "infra" || domain.id === "qcomm"
      ? "Capturing local density fast enough to build a moat without letting physical unit costs and SLA drift outrun the balance sheet."
      : domain.id === "ai_saas"
      ? "Converting compelling early pilot velocity into durable, high-margin annual contracts before integration friction stalls rollouts."
      : "Balancing aggressive category land-grab against disciplined cohort payback and repeatable execution at scale.";

  const headline =
    decision === "BACK IT"
      ? "Back with milestone-gated expansion capital"
      : decision === "HARD PASS"
      ? "Pass until core unit economics reset"
      : "Tranche a ring-fenced pilot before scaling";

  const playbooks: Record<PostureKey, PosturePlaybook> = {
    growth: {
      headline: "Capture the habit wedge fast before copycats flood the channel",
      thesis: `Prioritize distribution density and repeat frequency for "${anchor}" while the category window is open. Accept temporary margin drag inside one concentrated geography so organic word-of-mouth compresses CAC over the next two quarters.`,
      firstMove: `Launch a focused 90-day velocity sprint in your highest-density micro-market with referral hooks and daily cohort tracking.`,
      northStarMetric: domain.growthMetric,
      tradeOff: "Higher near-term cash burn and manual exception handling before full process automation.",
      capitalPlan: "Deploy 60% into flagship market density & acquisition loops; hold 40% reserve for City 2 breakout.",
    },
    balanced: {
      headline: "Fund a milestone-gated pilot before unlocking full scale capital",
      thesis: `Real upside exists around "${anchor}", but neither unchecked blitzscaling nor total paralysis wins this ${domain.label}. De-risk the sharpest unit-cost and SLA assumptions with a tight, measurable tranche first.`,
      firstMove: `Run a 6-week ring-fenced pilot tracking unsubsidized repeat rate, full CM2, and peak-hour SLA adherence side by side.`,
      northStarMetric: `${domain.growthMetric} + ${domain.cfoMetric}`,
      tradeOff: "Slower headline expansion speed in exchange for clean proof before committing big balance-sheet capital.",
      capitalPlan: "Release 35% upfront for the pilot; unlock remaining 65% only after 2 consecutive cohorts clear CM2 and SLA gates.",
    },
    discipline: {
      headline: "Protect the balance sheet — fix unit math & 10× ops before scaling",
      thesis: `Under a capital-efficiency lens, "${anchor}" carries unacceptable downside until unsubsidized margins and operational reliability hold without founder heroics. Refuse vanity velocity and harden the single-node profit engine first.`,
      firstMove: `Strip out promotional subsidies for 30 days, audit every hidden servicing/leakage line item, and stress-test workflows at 3× peak load.`,
      northStarMetric: `${domain.cfoMetric} · ${domain.opsMetric}`,
      tradeOff: "Risk conceding early market share to faster rivals if unit economics take too long to stabilize.",
      capitalPlan: "Hold major expansion capital; allocate minimal runway strictly to margin repair, vendor hardening, and compliance.",
    },
  };

  const scenarios: ScenarioCase[] = [
    {
      label: "BULL",
      title: "Category Wedge Locks In",
      outcome: "Organic referrals push payback below target and density turns unit margins solidly positive.",
      trigger: "Unsubsidized D90 retention clears > 38% with < 3% SLA/wastage loss.",
    },
    {
      label: "BASE",
      title: "Modest Grind to Efficiency",
      outcome: "Core niche loves the product, requiring sharper pricing and disciplined hub expansion to break even.",
      trigger: "Stable repeat cohorts, but paid CAC remains elevated in expansion cities.",
    },
    {
      label: "BEAR",
      title: "Subsidy & Variance Trap",
      outcome: "Headline orders grow while negative CM2 and 10× operational failures drain working capital fast.",
      trigger: "Discounts mask flat organic repeat while peak-hour SLA breaches spike.",
    },
  ];

  const keyAssumptions = [
    `Customers return organically for "${anchor}" without permanent launch incentives.`,
    `Contribution margin stays positive after full delivery, servicing, returns, and payment fees.`,
    `Core suppliers, compliance licenses, and frontline staffing scale cleanly beyond pilot volume.`,
  ];

  return {
    decision,
    headline,
    coreTension,
    rationale: `The Investment Committee assigns highest analytical weight to ${
      weights.cfo >= weights.growth && weights.cfo >= weights.ops
        ? `Capital Efficiency (${cFirst})`
        : weights.ops >= weights.growth
        ? `Execution Readiness (${oFirst})`
        : `Market Velocity (${gFirst})`
    } for this ${domain.label}. Real upside exists if "${anchor}" captures repeat habit cleanly, but broad rollout should remain gated on audited unit economics and stress-tested operational SLAs.`,
    blindSpots,
    riskRegister,
    diligenceSteps,
    keyAssumptions,
    playbooks,
    scenarios,
    weights,
    personaDecisions,
    source: "simulation",
  };
}

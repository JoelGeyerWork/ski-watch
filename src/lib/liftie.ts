export type LiftieData = {
  liftsOpen: number;
  liftsTotal: number;
  isOpen: boolean;
};

type LiftieResponse = {
  name: string;
  open: boolean;
  lifts: {
    status: Record<string, string>;
    stats: {
      open: number;
      closed: number;
      scheduled: number;
      hold: number;
    };
  };
};

// Map our resort IDs to Liftie's resort IDs
const LIFTIE_ID_MAP: Record<string, string> = {
  // Colorado
  vail: "vail",
  aspen: "aspen-mountain",
  breckenridge: "breck",
  steamboat: "steamboat",
  telluride: "telluride",
  copper: "copper",
  keystone: "keystone",
  "winter-park": "winter-park",
  // Wyoming
  "jackson-hole": "jackson-hole",
  // Utah
  "park-city": "parkcity",
  snowbird: "snowbird",
  alta: "alta",
  "deer-valley": "deer-valley",
  // California
  mammoth: "mammoth-lakes",
  heavenly: "heavenly",
  northstar: "northstar",
  kirkwood: "kirkwood",
  // Montana
  "big-sky": "big-sky",
  // Vermont
  killington: "killington",
  stowe: "stowe",
  // Canada
  whistler: "whistler-blackcomb",
  // Europe (France)
  chamonix: "chamonix",
  courchevel: "courchevel",
  tignes: "tignes",
  meribel: "meribel",
  "la-plagne": "laplagne",
  "les-arcs": "lesarcs",
  // Europe (Switzerland)
  verbier: "verbier",
};

export async function fetchLiftieData(resortId: string): Promise<LiftieData | null> {
  const liftieId = LIFTIE_ID_MAP[resortId];

  if (!liftieId) {
    console.warn(`No Liftie mapping for resort: ${resortId}`);
    return null;
  }

  try {
    const response = await fetch(`https://liftie.info/api/resort/${liftieId}`, {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!response.ok) {
      console.error(`Liftie API error for ${resortId}: ${response.status}`);
      return null;
    }

    const data: LiftieResponse = await response.json();

    const liftsOpen = data.lifts?.stats?.open ?? 0;
    const liftsClosed = data.lifts?.stats?.closed ?? 0;
    const liftsScheduled = data.lifts?.stats?.scheduled ?? 0;
    const liftsHold = data.lifts?.stats?.hold ?? 0;
    const liftsTotal = liftsOpen + liftsClosed + liftsScheduled + liftsHold;

    return {
      liftsOpen,
      liftsTotal,
      isOpen: liftsOpen > 0, // Resort is open if any lifts are running
    };
  } catch (error) {
    console.error(`Failed to fetch Liftie data for ${resortId}:`, error);
    return null;
  }
}

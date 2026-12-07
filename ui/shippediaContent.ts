import {
  MAYDAY_RECOVERY_COST_PER_KM,
  MAYDAY_RECOVERY_SPEED_KMH,
  NET_EXPORTER_FUEL_DISCOUNT,
  NET_EXPORTER_DISCOUNT_VARIATION,
} from '../game/core/fuel/fuelConstants';
import {
  DISTANCE_PAYOUT_RATE,
  EXPIRED_CARGO_DISPOSAL_PENALTY_RATIO,
  OFFER_MAX_CARGO_TONS,
  OFFER_MIN_CARGO_TONS,
  PARTIAL_LOAD_PAYOUT_PENALTY,
} from '../game/core/cargo/cargoConstants';
import {
  VESSEL_COMMON_CRUISE_SPEED_RATIO,
  VESSEL_HIGH_SPEED_FUEL_PENALTY,
  VESSEL_MAX_SPEED_RATIO,
  VESSEL_MIN_SPEED_FUEL_MULTIPLIER,
  VESSEL_MIN_SPEED_RATIO,
  VESSEL_OPTIMAL_FUEL_SPEED_RATIO,
  VESSEL_REFERENCE_WEIGHT_TONS,
  VESSEL_TYPES,
  VESSEL_USEFUL_LIFE_YEARS,
} from '../game/core/vessel/vesselConstants';
import { GAME_DAYS_PER_MONTH, GAME_DAYS_PER_YEAR, GAME_HOURS_PER_DAY } from '../game/core/time/timeConstants';
import { STARTING_CASH } from '../game/core/company/companyConstants';

const percent = (ratio: number) => `${Math.round(ratio * 100)}%`;
const euros = (amount: number) => `€${amount.toLocaleString('en-US')}`;

const vesselExamples = VESSEL_TYPES.map((vessel) =>
  `${vessel.name}: ${vessel.speedKmh} km/h, ${vessel.capacityTons.toLocaleString('en-US')} t cargo capacity, ${vessel.weightTons.toLocaleString('en-US')} t hull, ${vessel.fuelCapacityLiters.toLocaleString('en-US')} L tank, ${euros(vessel.price)}`,
).join('; ');

export const SHIPPEDIA_SECTIONS = [
  {
    title: 'Vessels and sailing',
    entries: [
      {
        title: 'Choosing a vessel',
        summary: 'Each vessel trades purchase price, speed, cargo capacity, hull weight and fuel range differently.',
        paragraphs: [
          `${vesselExamples}. Each vessel has a ${VESSEL_USEFUL_LIFE_YEARS}-game-year useful life for its straight-line book depreciation.`,
          'A vessel starts with a full fuel tank, full condition and a 90% automatic maintenance target. New purchases appear at your selected home port; changing home port does not move vessels you already own.',
        ],
        keywords: ['ship', 'fleet', 'buy', 'purchase', 'speed', 'capacity', 'weight', 'fuel', 'price', 'depreciation'],
      },
      {
        title: 'Speed and travel time',
        summary: 'Choose a sailing speed from 1% to 100%; actual speed also depends on condition and total weight.',
        paragraphs: [
          `The speed control ranges from ${percent(VESSEL_MIN_SPEED_RATIO)} to ${percent(VESSEL_MAX_SPEED_RATIO)} of the vessel's base speed. At full setting and perfect condition, actual speed is its listed base speed adjusted for hull weight and cargo; cargo always slows the vessel.`,
          'Cargo makes a vessel heavier and reduces its speed. Poor condition also slows it: the condition multiplier is half of normal at 0% condition and normal at 100%. Sailing time is calculated from route distance and the vessel’s changing speed as condition wears during the voyage.',
          'You may choose a destination and sail with no cargo. A vessel can sail only along an available route, and must have enough fuel for that route at its selected speed and current load.',
        ],
        keywords: ['speed', 'sailing', 'travel', 'voyage', 'condition', 'route', 'empty'],
      },
      {
        title: 'Fuel use and refuelling',
        summary: 'Fuel is spent per kilometre. Cargo increases consumption, while the speed setting changes it substantially.',
        paragraphs: [
          `At ${percent(VESSEL_OPTIMAL_FUEL_SPEED_RATIO)} speed, the speed-related fuel multiplier is 1×. From ${percent(VESSEL_MIN_SPEED_RATIO)} to ${percent(VESSEL_OPTIMAL_FUEL_SPEED_RATIO)}, it falls quadratically to ${VESSEL_MIN_SPEED_FUEL_MULTIPLIER}×, so slowing down saves fuel with diminishing returns. Above ${percent(VESSEL_OPTIMAL_FUEL_SPEED_RATIO)}, it rises cubically, reaching ${1 + VESSEL_HIGH_SPEED_FUEL_PENALTY}× at full speed.`,
          `Fuel per kilometre also grows with total vessel weight (hull plus cargo), relative to ${VESSEL_REFERENCE_WEIGHT_TONS.toLocaleString('en-US')} t. The displayed route fuel estimate uses the current speed and cargo. Fuel is deducted as distance is travelled.`,
          `In port, set a target tank level and buy the required litres if the company can afford them. Fuel prices vary deterministically by port and country wealth. Eligible net-exporting countries receive a port-specific discount of about ${percent(NET_EXPORTER_FUEL_DISCOUNT * (1 - NET_EXPORTER_DISCOUNT_VARIATION))}–${percent(NET_EXPORTER_FUEL_DISCOUNT * (1 + NET_EXPORTER_DISCOUNT_VARIATION))}; the United States is excluded by the current game balance rules.`,
          `If fuel runs out before arrival, the vessel sends a mayday and diverts to the nearest port at ${MAYDAY_RECOVERY_SPEED_KMH} km/h. The company is charged ${euros(MAYDAY_RECOVERY_COST_PER_KM)} per kilometre of straight-line recovery distance. Cargo remains aboard with its original deadline and payment terms.`,
        ],
        keywords: ['fuel', 'litres', 'liters', 'refuel', 'range', 'consumption', 'mayday', 'rescue', 'speed', 'cost'],
      },
      {
        title: 'Condition and maintenance',
        summary: 'Condition falls while sailing, reducing speed. Maintenance is available in every port.',
        paragraphs: [
          `Condition wears only while sailing, including during mayday recovery. Wear is quicker near 100%, relatively steady from 90% to 50%, and accelerates below 50%. Sailing above the common cruise setting (${percent(VESSEL_COMMON_CRUISE_SPEED_RATIO)}) adds wear; full speed produces three times the base wear rate. A new vessel takes about 1,000 sailing hours at or below cruise speed to fall from 100% to 90%.`,
          'Condition reduces speed in a straight line from full speed at 100% condition to half speed at 0%. Structural wear gradually lowers the maximum condition that maintenance can restore; the screen shows this attainable maximum without exposing the structural value.',
          'Choose an automatic maintenance target. While docked, maintenance restores condition toward that target, limited by the attainable maximum and available cash. Changing the target while in port attempts maintenance; a target set while underway is applied on arrival. If cash is short, an affordable partial repair is performed and the shortfall is reported.',
          'Maintenance costs more per condition point at low condition. The game warns when condition reaches 50% and marks 25% as critical. Prestige restrictions, breakdowns and dry docks are not part of the current rules.',
        ],
        keywords: ['condition', 'wear', 'maintenance', 'repair', 'target', 'structural', 'maximum', 'warning', 'critical'],
      },
    ],
  },
  {
    title: 'Cargo and contracts',
    entries: [
      {
        title: 'Capacity, cargo and weight',
        summary: 'Cargo capacity is separate from hull weight, though both count toward sailing weight.',
        paragraphs: [
          'Capacity is the maximum cargo tonnage, not the vessel’s total weight. Total weight equals hull weight plus every cargo load aboard. More cargo reduces speed and raises fuel use. Capacity remaining is the vessel’s listed cargo capacity minus cargo already aboard.',
          `A newly generated offer contains ${OFFER_MIN_CARGO_TONS.toLocaleString('en-US')}–${OFFER_MAX_CARGO_TONS.toLocaleString('en-US')} t. A partially accepted offer can have less remaining. Choose a positive whole-number load that fits both the available offer and the vessel’s remaining capacity. You can load multiple orders aboard, including orders for different destinations.`,
          `Loading less than the full offer quantity applies a ${percent(PARTIAL_LOAD_PAYOUT_PENALTY)} payout reduction to the quantity loaded. The unaccepted remainder stays on the board with its proportional quote and can be accepted later.`,
        ],
        keywords: ['cargo', 'capacity', 'tons', 'tonnes', 'weight', 'load', 'hold', 'partial', 'orders'],
      },
      {
        title: 'Cargo offers and deadlines',
        summary: 'Offer availability, payout and delivery deadlines depend on cargo type and route.',
        paragraphs: [
          `Cargo offers are generated over time according to port size, trade direction and country wealth. The initial board is seeded as well. Offers are available only for valid routes; very short routes are excluded. New offer amounts are seeded within the range shown in Cargo; a partially accepted offer’s remaining amount may be lower. Payouts use route distance, cargo type, deadline urgency and a small seeded variation. The shared distance rate is ${euros(DISTANCE_PAYOUT_RATE)}/km before those modifiers.`,
          'Cargo types have different value modifiers and decay periods: consumer goods use 45 days, refrigerated food 20 days and machinery 90 days. An offer deadline is set two to three decay periods after it appears, independently of your route travel time. A shorter deadline carries a higher quoted payout.',
          'An unaccepted offer’s displayed quote begins declining during its final decay period. It disappears halfway through that decline. Accepting an offer locks its current quote for the loaded quantity; partial loading applies its separate payout reduction.',
        ],
        keywords: ['cargo', 'offer', 'deadline', 'payout', 'quote', 'decay', 'expiry', 'route', 'port', 'economy'],
      },
      {
        title: 'Deliveries and late cargo',
        summary: 'Arrival unloads only orders for that port; cargo for other destinations stays aboard.',
        paragraphs: [
          'Loading the first order can set the vessel’s destination automatically. You may carry orders for several ports; each arrival delivers only matching orders, while other cargo remains aboard. A contract can be too late for its deadline at the chosen speed, so check the estimate before sailing.',
          `Delivery pays the locked quote if completed by the deadline. After the deadline, payment declines linearly to zero over one further decay period. Cargo that has reached zero delivery value remains aboard until delivered at its destination for €0 or dumped while in port; dumping costs ${percent(EXPIRED_CARGO_DISPOSAL_PENALTY_RATIO)} of its locked payout.`,
          'At each time advance, vessels share the same game clock. The step stops at the earliest arrival or fuel exhaustion event; vessels arriving together are resolved together, while other voyages advance for the same elapsed time.',
        ],
        keywords: ['delivery', 'deliver', 'arrival', 'late', 'overdue', 'payment', 'destination', 'dump', 'clock'],
      },
    ],
  },
  {
    title: 'Company and the world',
    entries: [
      {
        title: 'Company and finances',
        summary: 'Manage one shipping company, its cash balance and operating results.',
        paragraphs: [
          `A new company starts with ${euros(STARTING_CASH)}. Vessel purchases and starting or added capital are capital transactions; delivery payouts are income; fuel, maintenance, mayday recovery and cargo disposal are expenses. The finance view separates cash transactions from non-cash vessel depreciation.`,
          `Vessels depreciate linearly from purchase price to zero over ${VESSEL_USEFUL_LIFE_YEARS} game years. Finance periods use ${GAME_DAYS_PER_MONTH}-day months and ${GAME_DAYS_PER_YEAR}-day years.`,
        ],
        keywords: ['company', 'cash', 'finance', 'income', 'expense', 'capital', 'depreciation', 'balance'],
      },
      {
        title: 'Game time and ports',
        summary: 'Advance one shared game clock for the whole fleet; ports shape the local cargo and fuel markets.',
        paragraphs: [
          `Choose a time advance from 1 to ${GAME_HOURS_PER_DAY} hours. One game day is ${GAME_HOURS_PER_DAY} hours. Every active voyage progresses together, and an advance stops at the first arrival or fuel exhaustion; simultaneous arrivals are handled together. Time advances only when you use the control; there is no background or offline progression.`,
          'Ports generate cargo offers over time based on port trade volume and country wealth. Offer destination selection favors routes and ports with incoming demand. Port and country economies can change during play, affecting future offers; local fuel prices also vary by port and country.',
        ],
        keywords: ['time', 'clock', 'hours', 'day', 'port', 'market', 'economy', 'offline'],
      },
    ],
  },
] satisfies { title: string; entries: { title: string; summary: string; paragraphs: string[]; keywords: string[] }[] }[];

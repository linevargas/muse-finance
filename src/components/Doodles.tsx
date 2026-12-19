/** Small handmade-style illustrations placed only in decorative header areas. */
import {
  Banknote,
  Car,
  CircleDollarSign,
  CreditCard,
  Gem,
  Home,
  PiggyBank,
  Plane,
  Scissors,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { CraftIcon, type CraftTone } from "./CraftIcon";

const SET = [
  CircleDollarSign,
  PiggyBank,
  CreditCard,
  TrendingUp,
  Plane,
  Car,
  Home,
  Sparkles,
  Scissors,
  Banknote,
  Gem,
];
const TONES: CraftTone[] = ["pink", "blue", "lime", "blush"];

const SPOTS = [
  { top: "2%", left: "1%", delay: "0s", rotate: -12 },
  { top: "8%", right: "2%", delay: "1.2s", rotate: 9 },
  { top: "28%", right: "8%", delay: "2.1s", rotate: 14 },
];

export function Doodles({ seed = 0 }: { seed?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-52 overflow-hidden">
      {SPOTS.map((spot, i) => {
        const Icon = SET[(i + seed) % SET.length] ?? Sparkles;
        return (
          <span
            key={i}
            className="doodle"
            style={{
              top: spot.top,
              left: spot.left,
              right: spot.right,
              rotate: `${spot.rotate}deg`,
              animationDelay: spot.delay,
            }}
          >
            <CraftIcon
              icon={Icon}
              tone={TONES[(i + seed) % TONES.length] ?? "pink"}
              size="sm"
              iconClassName="size-4"
            />
          </span>
        );
      })}
    </div>
  );
}

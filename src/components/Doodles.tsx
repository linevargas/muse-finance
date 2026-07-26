/** Decorative finance doodles scattered subtly across the interface. */
import {
  Banknote,
  CalendarDays,
  Car,
  CircleDollarSign,
  CreditCard,
  Gem,
  Home,
  PiggyBank,
  Plane,
  Sparkles,
  TrendingUp,
} from "lucide-react";

const SET = [
  CircleDollarSign,
  PiggyBank,
  CreditCard,
  TrendingUp,
  Plane,
  Car,
  Home,
  Sparkles,
  CalendarDays,
  Banknote,
  Gem,
];

const SPOTS = [
  { top: "6%", left: "4%", size: 26, delay: "0s", rotate: -12 },
  { top: "18%", right: "6%", size: 20, delay: "1.2s", rotate: 9 },
  { top: "48%", left: "2%", size: 18, delay: "2.1s", rotate: 14 },
  { top: "68%", right: "3%", size: 24, delay: "0.6s", rotate: -8 },
  { top: "86%", left: "8%", size: 22, delay: "1.8s", rotate: 6 },
  { top: "34%", right: "14%", size: 16, delay: "2.6s", rotate: -16 },
];

export function Doodles({ seed = 0 }: { seed?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {SPOTS.map((spot, i) => {
        const Icon = SET[(i + seed) % SET.length];
        return (
          <Icon
            key={i}
            className="doodle text-terracotta"
            style={{
              top: spot.top,
              left: spot.left,
              right: spot.right,
              width: spot.size,
              height: spot.size,
              animationDelay: spot.delay,
              rotate: `${spot.rotate}deg`,
            }}
          />
        );
      })}
    </div>
  );
}

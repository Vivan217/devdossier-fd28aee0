import { Button } from "@/components/ui/button";
import type { PricingCurrency } from "@/config/pricing";

interface CurrencyToggleProps {
  value: PricingCurrency;
  onChange: (currency: PricingCurrency) => void;
}

export function CurrencyToggle({ value, onChange }: CurrencyToggleProps) {
  return (
    <div
      aria-label="Pricing currency"
      className="inline-flex items-center gap-1 rounded-md border border-border p-1"
      role="group"
    >
      <Button
        aria-pressed={value === "INR"}
        onClick={() => onChange("INR")}
        size="sm"
        type="button"
        variant={value === "INR" ? "secondary" : "ghost"}
        className="h-7 px-2 text-xs"
      >
        ₹ INR
      </Button>
      <Button
        aria-pressed={value === "USD"}
        onClick={() => onChange("USD")}
        size="sm"
        type="button"
        variant={value === "USD" ? "secondary" : "ghost"}
        className="h-7 px-2 text-xs"
      >
        $ USD
      </Button>
    </div>
  );
}
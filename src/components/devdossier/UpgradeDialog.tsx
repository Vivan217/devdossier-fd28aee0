import { useEffect, useState } from "react";
import { Check, Zap } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/contexts/AuthContext";
import { CurrencyToggle } from "@/components/devdossier/CurrencyToggle";
import {
  detectPricingCurrency,
  formatPlanPrice,
  type PricingCurrency,
  type PricingPeriod,
} from "@/config/pricing";

type Period = PricingPeriod;

interface UpgradeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpgraded?: () => void;
  defaultPeriod?: Period;
}

const PLANS: Record<Period, { label: string; sub: string; bullet: string }> = {
  monthly: {
    label: "Monthly",
    sub: "per month",
    bullet: "Cancel anytime",
  },
  annual: {
    label: "Annual",
    sub: "per year",
    bullet: "Save ~33% vs monthly",
  },
};

const FEATURES = [
  "Unlimited dossier generations",
  "Priority AI summaries",
  "Early access to new templates",
  "Support indie development",
];

export function UpgradeDialog({
  open,
  onOpenChange,
  onUpgraded,
  defaultPeriod = "annual",
}: UpgradeDialogProps) {
  const [period, setPeriod] = useState<Period>(defaultPeriod);
  const [currency, setCurrency] = useState<PricingCurrency>(() => detectPricingCurrency());
  const { isPro } = useAuth();

  useEffect(() => {
    if (open) setPeriod(defaultPeriod);
  }, [open, defaultPeriod]);

  useEffect(() => {
    if (!open || !isPro) return;
    onOpenChange(false);
    onUpgraded?.();
  }, [open, isPro, onOpenChange, onUpgraded]);

  const handleUpgrade = () => {
    // TODO: Plug the new payment tool in here using the selected period,
    // then refresh the account's quota so the confirmed Pro plan reaches the UI.
    toast.info("Payments coming soon");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] bg-card/90 backdrop-blur-xl border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Zap className="h-5 w-5 text-primary" /> Upgrade to Pro
          </DialogTitle>
          <DialogDescription>
            Unlimited dossiers. Cancel anytime.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="text-sm text-muted-foreground">Pricing currency</span>
          <CurrencyToggle value={currency} onChange={setCurrency} />
        </div>

        <div className="grid grid-cols-2 gap-3 mt-2">
          {(Object.keys(PLANS) as Period[]).map((p) => {
            const plan = PLANS[p];
            const active = period === p;
            return (
              <Button
                variant="outline"
                aria-pressed={active}
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`h-auto block whitespace-normal text-left rounded-xl border p-4 transition-all ${
                  active
                    ? "border-primary bg-primary/10 shadow-glow"
                    : "border-border bg-background/40 hover:border-primary/40"
                }`}
              >
                <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                  {plan.label}
                </div>
                <div className="mt-1 text-2xl font-bold">{formatPlanPrice(currency, p)}</div>
                <div className="text-xs text-muted-foreground">{plan.sub}</div>
                <div className="mt-2 text-xs text-primary">{plan.bullet}</div>
              </Button>
            );
          })}
        </div>

        <ul className="mt-4 space-y-2">
          {FEATURES.map((f) => (
            <li key={f} className="flex items-center gap-2 text-sm">
              <Check className="h-4 w-4 text-primary shrink-0" />
              <span>{f}</span>
            </li>
          ))}
        </ul>

        <Button
          onClick={handleUpgrade}
          size="lg"
          className="mt-4 bg-gradient-primary text-primary-foreground shadow-glow"
        >
          Pay {formatPlanPrice(currency, period)} · {PLANS[period].label}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

"use client";
import type { CSSProperties } from "react";
import { useId, useState } from "react";
import "./plan-card.css";

export interface Plan {
  name: string;
  /** Price for a month, paid monthly. */
  monthly: number;
  /** Price for a whole year, paid at once. */
  yearly: number;
  /** Infinity reads as "No limit", false as a dash, true as a tick. */
  features: Record<string, string | number | boolean>;
}
/** Two or three plans, cheapest first. Pick one and the others show only what would change. */
export function PlanCard({
  plans,
  label = "Plans",
  recommended = plans[Math.min(1, plans.length - 1)]?.name,
  currency = "$",
  defaultYearly = false,
  choose = (plan) => `Choose ${plan.name}`,
  onChoose,
  className = "",
}: {
  plans: Plan[];
  label?: string;
  /** The plan that starts out picked. */
  recommended?: string;
  currency?: string;
  defaultYearly?: boolean;
  /** The words on the button. */
  choose?: (plan: Plan) => string;
  onChoose?: (plan: Plan, yearly: boolean) => void;
  className?: string;
}) {
  const id = useId();
  const [picked, setPicked] = useState(recommended);
  const [yearly, setYearly] = useState(defaultYearly);
  const at = Math.max(0, plans.findIndex((p) => p.name === picked));
  const rows = [...new Set(plans.flatMap((p) => Object.keys(p.features)))];
  const money = (v: number) => `${currency}${v.toLocaleString("en-US", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
  const priceOf = (p: Plan) => money(yearly ? p.yearly / 12 : p.monthly);
  // Long prices take the whole line, and "a month" moves below them.
  const longest = Math.max(...plans.map((p) => priceOf(p).length));
  const long = longest > 4;
  const terms = (p: Plan) => {
    const saved = p.monthly * 12 - p.yearly;
    if (long) return yearly && saved > 0 ? `a month, saves ${Math.round((saved / (p.monthly * 12)) * 100)}%` : "a month";
    return !yearly ? "Paid monthly" : saved > 0 ? `Saves ${money(saved)} a year` : `${money(p.yearly)} a year`;
  };
  return (
    <div className={`forme-plan ${className}`}>
      <div className="forme-plan-card" style={{ "--forme-plan-count": plans.length, "--forme-plan-at": at, "--forme-plan-length": longest } as CSSProperties}>
        <div className="forme-plan-side">
          <div className="forme-plan-switch" role="radiogroup" aria-label="Pay" data-yearly={yearly || undefined}>
            {["Monthly", "Yearly"].map((name, i) => (
              <label key={name}>
                <input type="radio" name={`${id}-pay`} checked={yearly === !!i} onChange={() => setYearly(!!i)} />
                <span>{name}</span>
              </label>
            ))}
          </div>
          <ul aria-hidden="true">
            {rows.map((row) => (
              <li key={row}>{row}</li>
            ))}
          </ul>
        </div>
        <i className="forme-plan-slab" aria-hidden="true" />
        <div className="forme-plan-set" role="radiogroup" aria-label={label}>
          {plans.map((plan, i) => {
            const price = priceOf(plan);
            const on = i === at;
            return (
              <div key={plan.name} className="forme-plan-one" data-on={on || undefined}>
                <label>
                  <input type="radio" name={`${id}-plan`} checked={on} aria-describedby={`${id}-${i}`} onChange={() => setPicked(plan.name)} />
                  <span className="forme-plan-name">{plan.name}</span>
                  <span className="forme-plan-sr">, {price} a month</span>
                  <span className="forme-plan-price" aria-hidden="true">
                    <Roll text={price} />
                    <small data-long={long || undefined}>a month</small>
                  </span>
                  <span className="forme-plan-terms">{terms(plan)}</span>
                </label>
                <div className="forme-plan-more">
                  <dl id={`${id}-${i}`}>
                    {rows.map((row) => {
                      const value = plan.features[row] ?? false;
                      const same = value === (plans[at].features[row] ?? false);
                      return (
                        <div key={row} data-same={(!on && same) || undefined}>
                          <dt>{row}</dt>
                          <dd>
                            {value === true ? (
                              <svg viewBox="0 0 24 24" role="img" aria-label="Included">
                                <path d="m5 12.5 4.5 4.5L19 7.5" />
                              </svg>
                            ) : value === false ? (
                              <>
                                <span aria-hidden="true">None</span>
                                <span className="forme-plan-sr">Not included</span>
                              </>
                            ) : value === Infinity ? (
                              "No limit"
                            ) : (
                              value.toLocaleString("en-US")
                            )}
                            {!on && !same && (
                              <svg className="is-change" viewBox="0 0 10 10" role="img" aria-label={i > at ? "more" : "less"}>
                                <path d={i > at ? "M5 1.5 9 8H1Z" : "M5 8.5 1 2h8Z"} />
                              </svg>
                            )}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                  <button type="button" inert={!on} onClick={() => onChoose?.(plan, yearly)}>
                    {choose(plan)}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
function Roll({ text }: { text: string }) {
  const chars = [...text];
  return (
    <span className="forme-plan-roll">
      {chars.map((c, i) =>
        /\d/.test(c) ? (
          // Counted from the right, so the ones stay put when a new column appears.
          <span key={chars.length - i} className="forme-plan-digit">
            <span style={{ "--forme-plan-digit": Number(c) } as CSSProperties}>
              {Array.from({ length: 10 }, (_, n) => (
                <i key={n}>{n}</i>
              ))}
            </span>
          </span>
        ) : (
          <span key={`${c}${chars.length - i}`}>{c}</span>
        ),
      )}
    </span>
  );
}

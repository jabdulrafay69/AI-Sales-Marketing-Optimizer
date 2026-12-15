"""
AI Engine - Genetic Algorithm for sales & marketing budget optimisation.

Four marketing channels, ROI-based sales estimation with diminishing returns
(saturation), tournament selection, blend (BLX-alpha) crossover, Gaussian
mutation, elitism, and a repair operator (make_feasible) that keeps every
allocation inside the budget and the per-channel min/max limits.

NOTE: ROI and saturation values are synthetic demonstration parameters.
The system does not predict real sales with guaranteed accuracy.
"""
from __future__ import annotations

import numpy as np

CHANNEL_KEYS = ["social_media", "search_ads", "email_sms", "influencer"]
CHANNEL_LABELS = {
    "social_media": "Social Media",
    "search_ads": "Search Ads",
    "email_sms": "Email/SMS",
    "influencer": "Influencer",
}
DEFAULT_SATURATION = [300000.0, 250000.0, 120000.0, 200000.0]


def pkr(value: float) -> str:
    return f"PKR {value:,.0f}"


# --------------------------------------------------------------------------- #
# Revenue model
# --------------------------------------------------------------------------- #
def estimate_sales(spend, roi, saturation):
    """Sales_i = Spend_i * ROI_i / (1 + Spend_i / Saturation_i)"""
    spend = np.asarray(spend, dtype=float)
    roi = np.asarray(roi, dtype=float)
    saturation = np.asarray(saturation, dtype=float)
    return spend * roi / (1.0 + spend / saturation)


def make_feasible(x, budget, minimums, maximums, max_iter=200):
    """Repair an allocation: clip to [min, max] and rescale so sum == budget."""
    minimums = np.asarray(minimums, dtype=float)
    maximums = np.asarray(maximums, dtype=float)
    x = np.clip(np.asarray(x, dtype=float), minimums, maximums)
    for _ in range(max_iter):
        diff = budget - x.sum()
        if abs(diff) < 1e-6:
            break
        room = (maximums - x) if diff > 0 else (x - minimums)
        total_room = room.sum()
        if total_room <= 1e-9:
            break
        x = x + diff * room / total_room
        x = np.clip(x, minimums, maximums)
    return x


# --------------------------------------------------------------------------- #
# Genetic Algorithm
# --------------------------------------------------------------------------- #
class GeneticBudgetOptimizer:
    def __init__(
        self,
        budget,
        roi,
        minimums,
        maximums,
        saturation=None,
        population_size=50,
        generations=100,
        mutation_rate=0.2,
        crossover_rate=0.9,
        tournament_size=3,
        elite_size=2,
        seed=None,
    ):
        self.budget = float(budget)
        self.roi = np.asarray(roi, dtype=float)
        self.minimums = np.asarray(minimums, dtype=float)
        self.maximums = np.asarray(maximums, dtype=float)
        self.saturation = np.asarray(
            saturation if saturation is not None else DEFAULT_SATURATION, dtype=float
        )
        self.n = len(self.roi)
        self.population_size = int(population_size)
        self.generations = int(generations)
        self.mutation_rate = float(mutation_rate)
        self.crossover_rate = float(crossover_rate)
        self.tournament_size = int(tournament_size)
        self.elite_size = min(int(elite_size), self.population_size - 1)
        self.rng = np.random.default_rng(seed)

    # -- helpers ---------------------------------------------------------- #
    def _repair(self, x):
        return make_feasible(x, self.budget, self.minimums, self.maximums)

    def fitness(self, x):
        return float(estimate_sales(x, self.roi, self.saturation).sum())

    def _fitness_all(self, population):
        return np.array([self.fitness(ind) for ind in population])

    # -- GA operators ----------------------------------------------------- #
    def _init_population(self):
        pop = []
        for _ in range(self.population_size):
            raw = self.rng.dirichlet(np.ones(self.n)) * self.budget
            pop.append(self._repair(raw))
        return np.array(pop)

    def _tournament(self, population, fit):
        idx = self.rng.choice(len(population), size=self.tournament_size, replace=False)
        return population[idx[np.argmax(fit[idx])]]

    def _crossover(self, p1, p2):
        if self.rng.random() > self.crossover_rate:
            return p1.copy()
        lo, hi = np.minimum(p1, p2), np.maximum(p1, p2)
        d = hi - lo
        alpha = 0.5
        return self.rng.uniform(lo - alpha * d, hi + alpha * d)  # BLX-alpha

    def _mutate(self, x):
        x = x.copy()
        scale = 0.05 * self.budget
        for i in range(self.n):
            if self.rng.random() < self.mutation_rate:
                x[i] += self.rng.normal(0.0, scale)
        return x

    # -- main loop -------------------------------------------------------- #
    def optimize(self):
        pop = self._init_population()
        fit = self._fitness_all(pop)
        best_x = pop[np.argmax(fit)].copy()
        best_f = float(fit.max())
        history = []

        for g in range(self.generations):
            order = np.argsort(fit)[::-1]
            new_pop = [pop[i].copy() for i in order[: self.elite_size]]
            while len(new_pop) < self.population_size:
                p1 = self._tournament(pop, fit)
                p2 = self._tournament(pop, fit)
                child = self._crossover(p1, p2)
                child = self._mutate(child)
                new_pop.append(self._repair(child))
            pop = np.array(new_pop)
            fit = self._fitness_all(pop)
            if fit.max() > best_f:
                best_f = float(fit.max())
                best_x = pop[np.argmax(fit)].copy()
            history.append(
                {
                    "generation": g + 1,
                    "best": round(best_f, 2),
                    "average": round(float(fit.mean()), 2),
                }
            )
        return best_x, best_f, history


# --------------------------------------------------------------------------- #
# Post-processing
# --------------------------------------------------------------------------- #
def _round_allocation(x, budget, minimums, maximums):
    """Round to whole PKR while keeping the total equal to the budget."""
    r = np.round(x)
    diff = budget - r.sum()
    if abs(diff) >= 1:
        room = (maximums - r) if diff > 0 else (r - minimums)
        j = int(np.argmax(room))
        r[j] += diff if abs(diff) <= room[j] else np.sign(diff) * room[j]
    return r


def generate_insights(alloc, roi, sat, mins, maxs, sales, budget, improvement_pct):
    labels = [CHANNEL_LABELS[k] for k in CHANNEL_KEYS]
    marginal = roi / (1.0 + alloc / sat) ** 2
    out = []

    top = int(np.argmax(sales))
    out.append(
        {
            "type": "success",
            "title": f"{labels[top]} is the highest-performing channel",
            "text": (
                f"It is projected to generate {pkr(sales[top])} "
                f"({sales[top] / sales.sum() * 100:.1f}% of all projected sales) "
                f"from {pkr(alloc[top])} of spend."
            ),
        }
    )

    big = int(np.argmax(alloc))
    out.append(
        {
            "type": "info",
            "title": f"Why {labels[big]} received the largest share",
            "text": (
                f"{labels[big]} got {alloc[big] / budget * 100:.1f}% of the budget because "
                f"its ROI ({roi[big]:.2f}) is strong relative to its saturation point "
                f"({pkr(sat[big])}). At the chosen spend each extra PKR 1 still returns "
                f"about PKR {marginal[big]:.2f}."
            ),
        }
    )

    for i in range(len(alloc)):
        if alloc[i] >= maxs[i] - 1:
            out.append(
                {
                    "type": "warning",
                    "title": f"{labels[i]} reached its maximum limit",
                    "text": (
                        f"The cap of {pkr(maxs[i])} is binding, so the optimizer "
                        f"distributed the remaining budget among other channels. "
                        f"Marginal return at the cap is PKR {marginal[i]:.2f} per PKR 1."
                    ),
                }
            )
        elif alloc[i] <= mins[i] + 1:
            out.append(
                {
                    "type": "info",
                    "title": f"{labels[i]} was held at its minimum",
                    "text": (
                        f"Its marginal return (PKR {marginal[i]:.2f} per PKR 1) is lower "
                        f"than other channels, so only the required minimum "
                        f"{pkr(mins[i])} was assigned."
                    ),
                }
            )
        ratio = alloc[i] / sat[i]
        if ratio >= 0.75:
            out.append(
                {
                    "type": "warning",
                    "title": f"Overspending risk: {labels[i]}",
                    "text": (
                        f"Spend is at {ratio * 100:.0f}% of the channel saturation point. "
                        f"Additional money here has sharply diminishing returns."
                    ),
                }
            )

    capped = [i for i in range(len(alloc)) if alloc[i] >= maxs[i] - 1]
    movable = [i for i in range(len(alloc)) if alloc[i] > mins[i] + 1 and i not in capped]
    if capped and movable:
        c = max(capped, key=lambda i: marginal[i])
        m = min(movable, key=lambda i: marginal[i])
        if marginal[c] > marginal[m]:
            gain = (marginal[c] - marginal[m]) * 10000
            out.append(
                {
                    "type": "tip",
                    "title": "Suggested improvement",
                    "text": (
                        f"If the limit on {labels[c]} could be raised, moving PKR 10,000 "
                        f"from {labels[m]} to {labels[c]} would add roughly {pkr(gain)} "
                        f"in projected sales (marginal estimate)."
                    ),
                }
            )

    out.append(
        {
            "type": "success" if improvement_pct >= 0 else "warning",
            "title": "AI vs equal allocation",
            "text": (
                f"The optimized plan projects {improvement_pct:+.1f}% sales compared with "
                f"splitting the budget equally under the same constraints."
            ),
        }
    )
    out.append(
        {
            "type": "info",
            "title": "About these numbers",
            "text": (
                "ROI and saturation values are synthetic demonstration parameters. "
                "Projected sales are model estimates, not guaranteed outcomes."
            ),
        }
    )
    return out


def run_optimization(cfg: dict) -> dict:
    """Run the GA and return a complete, JSON-serialisable result."""
    budget = float(cfg["budget"])
    roi = np.asarray(cfg["roi"], dtype=float)
    mins = np.asarray(cfg["minimums"], dtype=float)
    maxs = np.asarray(cfg["maximums"], dtype=float)
    sat = np.asarray(cfg.get("saturation") or DEFAULT_SATURATION, dtype=float)

    ga = GeneticBudgetOptimizer(
        budget=budget,
        roi=roi,
        minimums=mins,
        maximums=maxs,
        saturation=sat,
        population_size=cfg.get("population_size", 50),
        generations=cfg.get("generations", 100),
        mutation_rate=cfg.get("mutation_rate", 0.2),
        seed=cfg.get("seed"),
    )
    best_x, _, history = ga.optimize()
    alloc = _round_allocation(best_x, budget, mins, maxs)
    sales = estimate_sales(alloc, roi, sat)
    total_sales = float(sales.sum())

    equal = make_feasible(np.full(len(roi), budget / len(roi)), budget, mins, maxs)
    equal_sales_arr = estimate_sales(equal, roi, sat)
    equal_total = float(equal_sales_arr.sum())
    gain = total_sales - equal_total
    gain_pct = (gain / equal_total * 100.0) if equal_total > 0 else 0.0

    marginal = roi / (1.0 + alloc / sat) ** 2
    channels = []
    for i, key in enumerate(CHANNEL_KEYS):
        status = "optimal"
        if alloc[i] >= maxs[i] - 1:
            status = "at_max"
        elif alloc[i] <= mins[i] + 1:
            status = "at_min"
        channels.append(
            {
                "key": key,
                "label": CHANNEL_LABELS[key],
                "spend": float(alloc[i]),
                "share_pct": float(alloc[i] / budget * 100),
                "sales": float(sales[i]),
                "roi": float(roi[i]),
                "minimum": float(mins[i]),
                "maximum": float(maxs[i]),
                "saturation": float(sat[i]),
                "marginal_return": float(marginal[i]),
                "status": status,
                "equal_spend": float(equal[i]),
                "equal_sales": float(equal_sales_arr[i]),
            }
        )

    best_idx = int(np.argmax(sales))
    return {
        "allocation": {k: float(alloc[i]) for i, k in enumerate(CHANNEL_KEYS)},
        "channels": channels,
        "projected_sales": total_sales,
        "overall_roi": total_sales / budget,
        "best_channel": {"key": CHANNEL_KEYS[best_idx], "label": CHANNEL_LABELS[CHANNEL_KEYS[best_idx]]},
        "fitness_history": history,
        "equal_allocation": {
            "allocation": {k: float(equal[i]) for i, k in enumerate(CHANNEL_KEYS)},
            "projected_sales": equal_total,
            "overall_roi": equal_total / budget,
        },
        "improvement": {"amount": gain, "percent": gain_pct},
        "insights": generate_insights(alloc, roi, sat, mins, maxs, sales, budget, gain_pct),
        "settings": {
            "population_size": ga.population_size,
            "generations": ga.generations,
            "mutation_rate": ga.mutation_rate,
        },
        "disclaimer": (
            "ROI and saturation values are synthetic demonstration parameters; "
            "results are estimates, not guaranteed sales predictions."
        ),
    }

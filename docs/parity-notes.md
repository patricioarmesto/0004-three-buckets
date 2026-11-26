# Parity Audit Notes

Baseline: `patricioarmesto/tree-buckets@c4a05e0` (`python3 main.py`, 2000-2024 SPY/default config).

## Business-rule parity

- `pasar_un_anio` steps 0-8 preserved: B1 accrual, B2/B3 returns, inflation-adjusted withdrawal base, GK rule/thresholds, withdrawal order B1->B2->B3, B1 refill, B2 refill with `retRvRegla > 0`, forced sale, B3 rebalance.
- `--paso`/plan semantics preserved: `retRv=0, retB=0, infl=0, prevInfl=0, retornoB1=0`, current pesos, `ultimoRetRv` controls B2 refill rule.
- Validations preserved: inverted range, missing years detail, insufficient capital.

## Cent-contract differences

The Python implementation uses binary floats; 0004 uses integer cents with half-up rounding at each money-producing step. This causes small deterministic deltas in long simulations.

Observed 2000-2024 default SPY final state:

| Field | Python float display | 0004 cents | Delta |
|---|---:|---:|---:|
| 2023 B3 | 525,351 | 52,535,058¢ ($525,350.58) | -$0.42 |
| 2023 Total | 885,142 | 88,514,210¢ ($885,142.10) | +$0.10 |
| 2024 B3 | 594,828 | 59,482,763¢ ($594,827.63) | -$0.37 |
| 2024 Total | 966,672 | 96,667,114¢ ($966,671.14) | -$0.86 |

These deltas are accepted by the v1 spec's cent contract. Engine golden fixtures lock the cent behavior.

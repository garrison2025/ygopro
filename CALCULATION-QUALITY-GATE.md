# Calculation and rule quality gate — Card Workshop

## Freeze calculation contracts
For every numerical or legality result, document inputs, units, assumptions, precision, valid range, errors, source/version and limitations. A disclaimer cannot compensate for an incorrect formula.

## Probability golden cases
For a deck of N cards, K target copies and n cards drawn without replacement:
`P(X ≥ 1) = 1 - C(N-K,n) / C(N,n)`.
The general distribution is hypergeometric. Do not multiply overlapping target probabilities as if independent.

| Case | Inputs | Expected result |
|---|---|---|
| Normal | N=40, K=3, n=5, at least 1 | 33.7551% (rounded to four decimals) |
| Zero targets | N=40, K=0, n=5 | 0% |
| No draw | N=40, K=3, n=0 | 0% for at least one |
| Draw whole deck | N=40, K=3, n=40 | 100% |
| Invalid | K>N, n>N, negative or non-integer | Explicit validation error; never silently clamp |

For multi-target calculations, use disjoint categories or exact enumeration. Monte Carlo estimates must identify sample count, seed and uncertainty.

## Deck/rules checks
- A structural check is not full legality unless the exact format pool, region, effective date and restrictions are complete.
- Preserve statuses: valid, invalid and unknown. Missing data is not unrestricted.
- TCG, OCG, Genesys, Master Duel, Duel Links, GOAT and Edison rules must remain separate.
- GOAT original Main Deck minimum is 40; its game rules do not impose the modern 15-card Fusion Deck maximum; Side Deck follows the specific historical ruleset used.
- Historical lists and community transcriptions must retain their source and uncertainty labels.

## Pack simulator
- Real product odds are shown only when supported by a reliable product-specific source.
- Otherwise label the output as uniform/custom training simulation and show its assumptions.
- Fixed seed must reproduce the same sample. A card outside the selected pool has probability zero.
- No purchase, wager, prize, cash value or real pull-rate claim.

## Verification
Run independent unit/golden tests and compare actual production function outputs. Include normal, boundary and invalid cases. Browser output must match exported JSON/YDK/CSV where applicable. Do not generate expected values by calling the same production function under test.

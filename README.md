Tiny dependency free demo for MBG.

## Included minimum broadcast graph examples

Every order from 1 through 19, plus 30 and 32. The 30-vertex example is a Knödel graph; the powers of two use hypercubes. The remaining examples are explicit edge lists and schedules found by search. Examples for other orders are omitted, not asserted to be unknown.

A call lasts one round, uses an actual undirected edge, has a caller informed at the start of that round, and informs a new recipient. No vertex participates in two calls in the same round. Since informed vertices can at most double, the best possible time is T = ceil(log2(n)).

The provided MBG schedules are **certificates**: for each source, all vertices are informed by T. This establishes that the example is a broadcast graph, and the known edge counts B(n) from the literature establish minimality. The demo does not solve the open MBG problem or independently prove all the published edge lower bounds.

Every order 1 through 19, plus 30 and 32. 30v is a Knodel graph. Powers of 2 are hypercubes.
Remaining examples are explicit edge lists and schedules publicly available.

Call lasts 1 round, uses undirected edge, has caller informed at the start of that round, and informs a new recipient. No vertex participates in 2 calls in the same round. So since informed vertices can at most double, the best possible time is log2(n).


### Data format

The JSON block with ID `graph-data` in `index.html` stores each graph as:

`n`: number of vertices
`edges`: array of zero-based undirected endpoint pairs
`plans[root][round]`: array of directed pairs `[caller, recipient]`

The interface displays one-based vertex numbers. Plans are fixed witnesses rather than greedy simulations, there may not be unique

## References

- Thomas Hart, [Minimum Broadcast Graphs on n Vertices for Small n](https://www.cs.toronto.edu/~tomhart/broadcasting/mbgsmall.html), published minimum edge counts.
- [OEIS A007192](https://oeis.org/A007192), broadcast function for small orders and references.
- Harutyunyan, Harutyunyan & Khanlari, [Bounds on broadcast time in well-connected graphs](https://doi.org/10.1016/j.dam.2025.11.013), Discrete Applied Mathematics, 382 (2026), 83–90, definitions and background.
- Li, [Problems related to broadcast graphs](https://spectrum.library.concordia.ca/id/eprint/983827/1/Li_PhD_S2018.pdf), 2018, §1.1.1, Knödel graphs and hypercubes as minimum broadcast graph families.

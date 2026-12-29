# Model contract

Coordinates are indices 0–24, with row floor(index/5) and column index mod 5. A jump requires two occupied positions, a source and an intermediate, and one vacant destination. Exactly one row or column coordinate differs by two; row wrap and diagonal moves are invalid. All legal moves are enumerated deterministically by source then destination. Each transition removes source and midpoint and adds destination. Board arrays returned by the state getter are copies.

The phase function is solved only if the final sole peg occupies the target; a wrong sole peg or any arrangement without legal moves is a dead end. Active games permit selecting and clearing pegs; no moves mutate at an end state. Only successful jumps enter history. Undo restores board and prior selection, while reset clears both. No clock, score inflation, remote access or player tracking.

## Authored puzzles

Each independently authored opening arrangement has a verified legal path to its designated target. Recursion over decreasing peg count terminates; memoization groups identical board states without losing independent continuation counts. Aurora/Cobalt/Ember complete in 5/7/9 jumps and enumerate 4/5/622 ordered winning sequences. Detailed witnesses are in model tests and the browser fixture. These are exact model counts, not verified competitive records.
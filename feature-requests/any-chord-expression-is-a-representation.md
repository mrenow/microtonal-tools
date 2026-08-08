# A pinned chord should be any parseable chord expression

Area: Global

- A chord representation today is one of three things: a ratio chord (`4:5:6@262.21718Hz`), a chord on a scale (`19@261.625565Hz(0 6 11)`), or the literal `your chord`, which points at the chord field rather than writing anything down.
- So a chord you type that is neither a ratio nor a scale — `5/4`, `C4, 400`, `1/1 5/4 3/2` — has no written form, and cannot be pinned, keyed, or compared as a chord standing on its own pitch.
- Any parseable chord expression should be a representation, written against a fixed pitch.
- **The syntax is `(<relativeNoteExpr>)@<fixedNoteExpr>`, and `(<relativeNoteExpr>)@(<fixedNoteExpr>)` where the pitch itself needs brackets.** So `0, 400, 700` against C4 is `(0 400 700)@C4`. Terms first, pitch after — the same shape a ratio chord already reads, `4:5:6@C4`, rather than a second convention.
- The existing group form `<divisions>@<pitch>(<terms>)` says the same thing the other way round — the parser already treats a plain list of cent values as `1200@<reference>(…)`, and the scale chord representation `19@261.625565Hz(0 6 11)` is that form with a fixed pitch. It is cumbersome to read and poor on screen, which is why the terms-first form is wanted instead.
- The divisions lead the brackets: `19(0 6 11)@G3`. The old form is migrated to this, not kept beside it — `19@G3(0 6 11)` stops being accepted, and stored representations are rewritten.
- Nothing parses as brackets-then-`@` today — the group pattern requires the text to end with `)` — so the syntax is free to take.
- The pitch anchors the relative terms only; an absolute term such as `G3` stays where it is, so a mixed chord writes faithfully.
- What is missing is the writer: nothing turns a typed chord into that form, so it falls back to the `your chord` pointer. `your chord` should stop being a special case once every chord can be written down.
- The pitch a representation is written against must be a fixed note expression, so the written form reads back to the same frequencies with nothing about the tab consulted.

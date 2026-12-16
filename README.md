[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/InfoScout-X/nested-json-flattener/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/InfoScout-X/nested-json-flattener/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

# Fastest Nested JSON Flattener to Dotted CSV

- Competition: Fastest Nested JSON Flattener to Dotted CSV
- Slug: `u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce`
- Prize: $2
- Deadline: 2026-12-19 12:00 (Beijing time, UTC+8)
- Entry: `main.ts` (Node 22, standard library only) reads
  `/input/<id>.in` and writes `/output/<id>.out`.

## Approach

One `JSON.parse`, then a single walk of every row. Column names are
built once in a key trie: each node caches its full dotted name, so
repeated rows never rebuild prefix strings, and `__proto__`-style
keys are safe because names live in `Map`s, not plain objects.
Arrays stay compact JSON text (`JSON.stringify`), null and missing
fields are empty cells, columns sort in JavaScript's default string
order, and fields are quoted exactly when they hold a comma, quote,
LF or CR (quotes doubled). Distinct paths that share one dotted name
(a literal `a.b` key versus nested `a` -> `b`) merge into one column.

The recursive dotted-key flattening shape follows common public
references, e.g. https://jsonic.io/guides/json-flatten and
https://dev-nest.online/guides/flatten-nested-json ; the trie,
column merging and CSV writing here are written for this entry.

## Run

```sh
node main.ts                 # /input/<id>.in -> /output/<id>.out
node main.ts in.json out.csv # or explicit paths, for local tests
```

`MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` are honoured when set.

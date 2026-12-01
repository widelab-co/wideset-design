---
'@wideset/react': minor
---

`Spreadsheet`: Tab leaves the grid without briefly focusing a control in a cell, and Firefox no longer stops on the grid's scroll container.

**Breaking:** the grid now writes `tabindex="-1"` on its scroll container and on controls in cells. Update DOM snapshots and `userEvent.tab()` tests that expected those controls in the Tab order, and give a scroll container inside a cell `tabIndex={-1}`:

```tsx
<Spreadsheet.Cell>
  <div tabIndex={-1} className="overflow-auto">
    …
  </div>
</Spreadsheet.Cell>
```

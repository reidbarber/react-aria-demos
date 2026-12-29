# Project rules

- Every interaction goes through real DOM controls driven by React Aria hooks. 3D objects read from that state and never keep their own copy.
- Everything works with keyboard, mouse and touch, and respects `prefers-reduced-motion`.
- Check hook signatures against the installed types, not memory.
- Never claim something was tested with a screen reader unless it was.

## Dependencies

- Import hooks from `react-aria` and `react-stately`.
- React Three Fiber limits which React versions it supports. Check its peer dependencies before upgrading React, and never use `--force` or `--legacy-peer-deps`.

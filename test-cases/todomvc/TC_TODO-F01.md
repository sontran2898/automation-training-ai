# TODO-F01 — TodoMVC (React)

> **Surface:** `ui`. Source: Hang's sample test-case list (TC15–TC22). Numbering, wording and data are kept exactly as in the source list.
> The source list has no acceptance criteria, so `covers` is `n/a` and risk/flow are set uniformly (Medium / Happy).

---

### TC15 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that TodoMVC - Add new todos**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://todomvc.com/examples/react/dist/ | |
| 3 | Type "Buy milk" in the input and press Enter | |
| 4 | Type "Buy groceries" in the input and press Enter | |
| 5 | Verify the list has exactly 2 items | The list has exactly 2 items |
| 6 | Verify item texts are ["Buy milk", "Buy groceries"] in order | Item texts are ["Buy milk", "Buy groceries"] in order |

Tags: ui

### TC16 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that TodoMVC - Mark todo as completed**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://todomvc.com/examples/react/dist/ | |
| 3 | Add a todo named "Buy milk" | |
| 4 | Click the toggle checkbox of the "Buy milk" item | |
| 5 | Verify the "Buy milk" toggle is in checked state | The "Buy milk" toggle is checked |
| 6 | Verify footer shows "0 items left" | Footer shows "0 items left" |

Tags: ui

### TC17 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that TodoMVC - Delete a todo**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://todomvc.com/examples/react/dist/ | |
| 3 | Add a todo named "Pay bills" | |
| 4 | Hover on the "Pay bills" item | |
| 5 | Click the "×" delete button that appears on hover | |
| 6 | Verify "Pay bills" is no longer in the list | "Pay bills" is no longer in the list |

Tags: ui

### TC18 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that TodoMVC - Edit/rename a todo**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://todomvc.com/examples/react/dist/ | |
| 3 | Add a todo named "Walk the dog" | |
| 4 | Double-click on the "Walk the dog" label | |
| 5 | Clear the edit input and type "Walk the dog (30 min)" | |
| 6 | Press Enter to save | |
| 7 | Verify the todo label now displays "Walk the dog (30 min)" | The todo label displays "Walk the dog (30 min)" |

Tags: ui

### TC19 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that TodoMVC - Clear completed todos**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://todomvc.com/examples/react/dist/ | |
| 3 | Add 3 todos: "Task A", "Task B", "Task C" | |
| 4 | Mark "Task B" as completed | |
| 5 | Mark "Task C" as completed | |
| 6 | Click "Clear completed" button | |
| 7 | Verify only "Task A" remains in the list | Only "Task A" remains in the list |
| 8 | Verify footer shows "1 item left" | Footer shows "1 item left" |

Tags: ui

### TC20 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that TodoMVC - Filter All/Active/Completed**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://todomvc.com/examples/react/dist/ | |
| 3 | Add 2 todos: "Alpha", "Beta" | |
| 4 | Mark "Beta" as completed | |
| 5 | Click "Active" filter and verify only "Alpha" is visible | Only "Alpha" is visible |
| 6 | Click "Completed" filter and verify only "Beta" is visible | Only "Beta" is visible |
| 7 | Click "All" filter and verify both "Alpha" and "Beta" are visible | Both "Alpha" and "Beta" are visible |

Tags: ui

### TC21 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that TodoMVC - Persistence across page refresh**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://todomvc.com/examples/react/dist/ | |
| 3 | Add a todo named "Call mom" | |
| 4 | Verify "Call mom" appears in the list | "Call mom" appears in the list |
| 5 | Reload the page | |
| 6 | Verify "Call mom" still exists in the list | "Call mom" still exists in the list |

Tags: ui

### TC22 · `ui` · covers n/a · 🟡 Medium · Happy
**Verify that TodoMVC - Toggle all**
| # | Action | Expected |
|---|---|---|
| 1 | Open browser | |
| 2 | Navigate to https://todomvc.com/examples/react/dist/ | |
| 3 | Add 2 todos: "Task One", "Task Two" | |
| 4 | Check the "toggle all" checkbox (first <input type="checkbox"> inside <main>) | |
| 5 | Verify footer shows "0 items left" | Footer shows "0 items left" |
| 6 | Uncheck the "toggle all" checkbox | |
| 7 | Verify footer shows "2 items left" | Footer shows "2 items left" |

Tags: ui

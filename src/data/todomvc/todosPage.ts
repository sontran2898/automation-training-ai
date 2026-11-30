// TodoMVC React example, resolved against the todomvc project baseURL.
export const TODO_APP_PATH = "/examples/react/dist/";

// Todo names fixed by the test cases TC15-TC22.
export const TODO_NAMES = {
  buyMilk: "Buy milk",
  buyGroceries: "Buy groceries",
  payBills: "Pay bills",
  walkDog: "Walk the dog",
  walkDogRenamed: "Walk the dog (30 min)",
  taskA: "Task A",
  taskB: "Task B",
  taskC: "Task C",
  alpha: "Alpha",
  beta: "Beta",
  callMom: "Call mom",
  taskOne: "Task One",
  taskTwo: "Task Two",
};

// The footer reads "N items left!" (the app adds the exclamation mark), so specs check it with "contains".
export function itemsLeftText(count: number): string {
  return `${count} ${count === 1 ? "item" : "items"} left`;
}

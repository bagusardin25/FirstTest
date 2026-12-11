import { TaskBar } from "./task-bar";

/** Static preview of what testers see on top of the builder's prototype. */
export function TaskBarPreview({ task, className }: { task: string; className?: string }) {
  return <TaskBar task={task} elapsedMs={42000} className={className} />;
}

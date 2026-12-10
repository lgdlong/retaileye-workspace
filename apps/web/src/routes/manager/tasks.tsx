import { createFileRoute } from "@tanstack/react-router"
import { TasksPage } from "@/features/store-manager"

export const Route = createFileRoute("/manager/tasks")({
  component: TasksPage,
})

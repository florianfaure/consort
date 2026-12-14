import type { Playground } from "@/registry/examples/types";

export const kanbanPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { Kanban, KanbanCard, KanbanColumn } from "@/components/kanban";

const [columns, setColumns] = React.useState(tasksByColumn);

<Kanban
  aria-label="Sprint board"
  value={columns}
  onValueChange={setColumns}
  getItemId={(task) => task.id}
>
  {Object.entries(columns).map(([column, tasks]) => (
    <KanbanColumn key={column} id={column} title={titles[column]}>
      {tasks.map((task) => (
        <KanbanCard key={task.id} id={task.id} label={task.title}>
          {task.title}
        </KanbanCard>
      ))}
    </KanbanColumn>
  ))}
</Kanban>`;
  },
};

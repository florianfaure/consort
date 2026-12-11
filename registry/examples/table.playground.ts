import type { Playground } from "@/registry/examples/types";

const onOff = [
  { value: "on", label: "On" },
  { value: "off", label: "Off" },
];

export const tablePlayground: Playground = {
  knobs: [
    { key: "sort", label: "Sort", options: onOff },
    { key: "selection", label: "Selection", options: onOff },
  ],
  defaults: { sort: "on", selection: "on" },
  code(state) {
    const sortable = state.sort === "on";
    const selectable = state.selection === "on";
    const sortProps = (key: string) =>
      sortable ? ` sort={sortOf("${key}")} onSort={() => sortBy("${key}")}` : "";
    const selectAll = selectable
      ? `
      <TableHead className="w-0">
        <Checkbox aria-label="Select all invoices" checked={all} indeterminate={some} onCheckedChange={selectAll} />
      </TableHead>`
      : "";
    const selectOne = selectable
      ? `
        <TableCell>
          <Checkbox aria-label={\`Select \${invoice.id}\`} checked={isSelected(invoice.id)} onCheckedChange={(checked) => select(invoice.id, checked)} />
        </TableCell>`
      : "";
    const sortState = `
const [sort, setSort] = useState({ key: "due", direction: "ascending" });
const sortOf = (key) => (sort.key === key ? sort.direction : "none");
// Ascending, descending, then back to the rows' own order.
const sortBy = (key) => setSort({ key, direction: nextSort(sortOf(key)) });
`;
    return `import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,${sortable ? "\n  nextSort," : ""}
} from "@/components/table";
${sortable ? sortState : ""}
<Table>
  <TableHeader>
    <TableRow>${selectAll}
      <TableHead>Invoice</TableHead>
      <TableHead${sortProps("customer")}>Customer</TableHead>
      <TableHead>Status</TableHead>
      <TableHead${sortProps("due")}>Due</TableHead>
      <TableHead numeric${sortProps("amount")}>Amount</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {invoices.map((invoice) => (
      <TableRow key={invoice.id}${selectable ? " selected={isSelected(invoice.id)}" : ""}>${selectOne}
        <TableCell className="font-medium">{invoice.id}</TableCell>
        <TableCell>{invoice.customer}</TableCell>
        <TableCell>
          <Badge tone={toneOf(invoice.status)}>{invoice.status}</Badge>
        </TableCell>
        <TableCell>{invoice.due}</TableCell>
        <TableCell numeric>{invoice.amount}</TableCell>
      </TableRow>
    ))}
  </TableBody>
  <TableFooter>
    <TableRow>
      <TableCell colSpan={${selectable ? 5 : 4}}>Total</TableCell>
      <TableCell numeric>$6,680.00</TableCell>
    </TableRow>
  </TableFooter>
</Table>`;
  },
};

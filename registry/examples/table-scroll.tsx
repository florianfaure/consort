import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/consort/components/table";
import { Avatar } from "@/registry/consort/ui/avatar";

const PEOPLE = [
  {
    name: "Ada Park",
    avatar: "ada",
    role: "Design lead",
    email: "ada@example.com",
    city: "Seoul",
    projects: 12,
  },
  {
    name: "Bruno Costa",
    avatar: "bruno",
    role: "Engineer",
    email: "bruno@example.com",
    city: "Lisbon",
    projects: 8,
  },
  {
    name: "Chloé Martin",
    avatar: "chloe",
    role: "Product manager",
    email: "chloe@example.com",
    city: "Lyon",
    projects: 15,
  },
  {
    name: "Dev Patel",
    avatar: "dev",
    role: "Engineer",
    email: "dev@example.com",
    city: "Pune",
    projects: 6,
  },
];

/** More columns than room: the table keeps every value on one line and scrolls sideways. */
export default function TableScroll() {
  return (
    <div className="w-80 max-w-full">
      <Table>
        <TableCaption>Your team, four people.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>City</TableHead>
            <TableHead numeric>Projects</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {PEOPLE.map((person) => (
            <TableRow key={person.email}>
              <TableCell>
                <span className="flex items-center gap-2.5 font-medium">
                  <Avatar src={`/avatars/${person.avatar}.svg`} name={person.name} size="sm" />
                  {person.name}
                </span>
              </TableCell>
              <TableCell className="text-consort-fg-muted">{person.role}</TableCell>
              <TableCell className="text-consort-fg-muted">{person.email}</TableCell>
              <TableCell className="text-consort-fg-muted">{person.city}</TableCell>
              <TableCell numeric>{person.projects}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

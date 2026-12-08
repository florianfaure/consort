import { Avatar } from "@/registry/consort/ui/avatar";
import { PEOPLE } from "@/registry/examples/people";

/** A team list: each person beside their name and role. One has no photo yet. */
export default function AvatarList() {
  const team = PEOPLE.slice(0, 4).map((person, index) =>
    index === 2 ? { ...person, src: undefined } : person,
  );
  return (
    <ul className="flex w-72 max-w-full flex-col gap-4">
      {team.map((person) => (
        <li key={person.name} className="flex items-center gap-3">
          <Avatar src={person.src} name={person.name} />
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-medium text-consort-fg">{person.name}</span>
            <span className="truncate text-sm text-consort-fg-muted">{person.role}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

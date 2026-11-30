import Link from "next/link";
import { Placeholder } from "./Placeholder";

export function ProjectTable() {
  return (
    <Placeholder label="Project table">
      <Link href="/projects">See all projects</Link>
    </Placeholder>
  );
}

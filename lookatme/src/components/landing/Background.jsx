import Link from "next/link";
import { Placeholder } from "./Placeholder";

export function Background() {
  return (
    <Placeholder id="background" label="Background">
      <Link href="/background">More about me</Link>
    </Placeholder>
  );
}

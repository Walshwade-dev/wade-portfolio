import { getAllPublishedNotes } from "@/lib/notes";
import { HomeClient } from "@/components/HomeClient";

export default function HomePage() {
  const notes = getAllPublishedNotes();
  return <HomeClient notes={notes} />;
}

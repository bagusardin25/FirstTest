import { parseDay } from "./data";
import { RoomFinder } from "./room-finder";

export default async function StudyNookHome(props: PageProps<"/demo-app">) {
  const sp = await props.searchParams;
  const day = parseDay(sp.date);
  return <RoomFinder day={day} />;
}

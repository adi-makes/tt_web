import { ArrowUpRight } from "lucide-react";
import { FESTIVAL, type FestivalEvent } from "@/lib/festival";
export function EventBoard({ event }: { event: FestivalEvent }) {
  return (
    <article
      className="event-board-content"
      aria-label={`${event.title} event details`}
    >
      <div className="board-heading">
        <span>{event.category}</span>
        <span>TALENTIME 41</span>
      </div>
      <h2>{event.title}</h2>
      <div className="board-prize">
        <span>Prize pool</span>
        <strong>₹{event.prize}</strong>
      </div>
      <div className="board-footer">
        <p>
          <i />
          Registration details coming soon
        </p>
        <a
          href={`mailto:${FESTIVAL.email}?subject=${encodeURIComponent(`TALENTIME 41 / ${event.title}`)}`}
        >
          Contact organizers <ArrowUpRight aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}


import { useEffect, useState } from "react";
import { Container, Spinner } from "react-bootstrap";
import { collection, onSnapshot } from "firebase/firestore";
import { useTranslation } from "react-i18next";
import { db } from "../firebase/firebase";

interface UpcomingEvent {
  id: string;
  date: string;
  details: string;
  detailsEn: string;
}

const UpcomingEvents = () => {
  const { i18n } = useTranslation();

  const [events, setEvents] = useState<UpcomingEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Current language
  const currentLanguage =
    i18n.resolvedLanguage || i18n.language || "bn";

  const isBangla = currentLanguage.toLowerCase().startsWith("bn");

  // Load upcoming events from Firebase
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "upcomingEvents"),
      (snapshot) => {
        const today = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Dhaka",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date());

        const eventList: UpcomingEvent[] = snapshot.docs
          .map((item) => {
            const data = item.data();

            return {
              id: item.id,
              date: data.date || "",
              details: data.details || "",
              detailsEn: data.detailsEn || "",
            };
          })
          .filter((event) => event.date && event.date >= today)
          .sort((a, b) => a.date.localeCompare(b.date));

        setEvents(eventList);
        setLoading(false);
        setError("");
      },
      (err) => {
        console.error("Upcoming Events Error:", err);
        setError("ইভেন্ট লোড করা সম্ভব হয়নি।");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Display events according to selected language
  const languageEvents = events
    .map((event) => ({
      ...event,
      displayText: isBangla ? event.details : event.detailsEn,
    }))
    .filter((event) => event.displayText.trim() !== "");

  // Duplicate events for continuous scrolling
  const scrollingEvents =
    languageEvents.length > 0
      ? [
          ...languageEvents,
          ...languageEvents,
          ...languageEvents,
          ...languageEvents,
        ]
      : [];

  return (
    <section className="upcoming-events-section">
      <Container>
        <div className="events-wrapper">

          {/* Header */}
          <div className="events-label">
            <i className="bi bi-calendar-event me-2"></i>
            {isBangla ? "আসন্ন কার্যক্রম" : "UPCOMING EVENTS"}
          </div>

          {/* Loading */}
          {loading ? (
            <div className="text-center py-4">
              <Spinner
                animation="border"
                variant="success"
                size="sm"
              />
              <p className="text-muted mt-2 mb-0">
                {isBangla ? "লোড হচ্ছে..." : "Loading events..."}
              </p>
            </div>
          ) : error ? (
            <div className="text-center text-danger py-4">
              {error}
            </div>
          ) : languageEvents.length === 0 ? (
            <div className="text-center py-4">
              <i className="bi bi-calendar2-x display-5 text-secondary"></i>
              <p className="text-muted small mt-2 mb-0">
                {isBangla
                  ? "বর্তমানে কোনো আসন্ন কার্যক্রম নেই।"
                  : "No upcoming events at the moment."}
              </p>
            </div>
          ) : (
            <div className="events-viewport">
              <div
                className="events-track"
                style={{
                  animationDuration: `${Math.max(
                    languageEvents.length * 8,
                    25
                  )}s`,
                }}
              >
                {scrollingEvents.map((event, index) => (
                  <div
                    className="event-item"
                    key={`${event.id}-${index}`}
                  >
                    <i className="bi bi-megaphone-fill event-icon"></i>

                    <span className="event-text">
                      {event.displayText}
                    </span>

                    <span className="event-separator">◆</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </Container>

      <style>{`
        .upcoming-events-section {
          background: #f5f8f6;
          padding: 0 0 8px !important;
          margin: 0 !important;
          overflow: hidden;
        }

        .events-wrapper {
          background: #fff;
          border-radius: 10px;
          border: 1px solid #e5eee8;
          box-shadow: 0 3px 12px rgba(0,0,0,.035);
          overflow: hidden;
        }

        /* Header */
        .events-label {
          background: #198754;
          color: #fff;
          padding: 10px 16px;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 1px;
        }

        /* Scrolling Viewport */
        .events-viewport {
          width: 100%;
          overflow: hidden;
          padding: 12px 0;
          white-space: nowrap;
        }

        /* Main Scrolling Track */
        .events-track {
          display: flex;
          flex-direction: row;
          align-items: center;
          flex-wrap: nowrap;
          width: max-content;
          animation: rightToLeft linear infinite;
          will-change: transform;
        }

        .events-track:hover {
          animation-play-state: paused;
        }

        /* Individual Event */
        .event-item {
          display: inline-flex;
          flex-direction: row;
          align-items: center;
          flex-wrap: nowrap;
          width: max-content;
          max-width: none;
          flex: 0 0 auto;
          gap: 12px;
          padding: 5px 15px;
          margin-right: 30px;
          white-space: nowrap;
        }

        /* Event Text */
        .event-text {
          display: inline-block;
          width: max-content;
          max-width: none;
          flex: 0 0 auto;
          white-space: nowrap;
          word-break: normal;
          overflow-wrap: normal;
          color: #333;
          font-size: 14px;
          font-weight: 500;
          line-height: 1.5;
        }

        /* Megaphone Icon */
        .event-icon {
          color: #198754;
          font-size: 16px;
          flex-shrink: 0;
        }

        /* Event Separator */
        .event-separator {
          color: #198754;
          font-size: 10px;
          flex-shrink: 0;
          margin-left: 10px;
        }

        /* Continuous Animation */
        @keyframes rightToLeft {
          from {
            transform: translateX(0);
          }

          to {
            transform: translateX(-25%);
          }
        }

        /* Mobile Responsive */
        @media (max-width: 576px) {
          .events-label {
            padding: 9px 12px;
            font-size: 12px;
          }

          .events-viewport {
            padding: 10px 0;
          }

          .event-item {
            gap: 9px;
            padding: 5px 10px;
            margin-right: 22px;
          }

          .event-text {
            font-size: 13px;
          }

          .event-icon {
            font-size: 15px;
          }
        }

        /* Accessibility */
        @media (prefers-reduced-motion: reduce) {
          .events-track {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
};

export default UpcomingEvents;

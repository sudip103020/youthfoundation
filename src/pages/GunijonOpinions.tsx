
import { useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Spinner,
  Alert,
} from "react-bootstrap";
import { collection, onSnapshot } from "firebase/firestore";
import { useTranslation } from "react-i18next";
import { db } from "../firebase/firebase";

interface GunijonOpinion {
  id: string;
  date: string;
  message: string;
  messageEn?: string;
}

const GunijonOpinions = () => {
  const { i18n } = useTranslation();

  const [opinions, setOpinions] = useState<GunijonOpinion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Global language
  const currentLanguage =
    i18n.resolvedLanguage || i18n.language || "bn";

  const isBangla = currentLanguage.toLowerCase().startsWith("bn");

  // Firebase live data
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "gunijonMessages"),
      (snapshot) => {
        const data: GunijonOpinion[] = snapshot.docs.map((doc) => {
          const item = doc.data();

          return {
            id: doc.id,
            date: item.date || "",
            message: item.message || "",
            messageEn: item.messageEn || "",
          };
        });

        data.sort((a, b) => b.date.localeCompare(a.date));

        setOpinions(data);
        setLoading(false);
        setError("");
      },
      (err) => {
        console.error("Gunijon Opinions Error:", err);
        setError(
          isBangla
            ? "মতামত লোড করা সম্ভব হয়নি।"
            : "Unable to load opinions."
        );
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [isBangla]);

  // Language based content
  const languageOpinions = opinions
    .map((opinion) => ({
      ...opinion,
      displayText: isBangla
        ? opinion.message
        : opinion.messageEn || "",
    }))
    .filter((opinion) => opinion.displayText.trim() !== "");

  // Date formatting
  const formatDate = (date: string) => {
    if (!date) return "";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString(
      isBangla ? "bn-BD" : "en-US",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    );
  };

  return (
    <section
      className="gunijon-section py-5"
      style={{
        background: "linear-gradient(180deg, #f3f8f4 0%, #ffffff 100%)",
        minHeight: "70vh",
      }}
    >
      <Container>

        {/* Page Header */}
        <div className="text-center mb-5">
        

          <h2 className="fw-bold text-success mb-2">
            {isBangla
              ? "গুণীজনের মতামত"
              : "Opinions of Distinguished Personalities"}
          </h2>

       
        </div>

  
      

        {/* Loading */}
        {loading && (
          <div className="text-center py-5">
            <Spinner animation="border" variant="success" />
            <p className="text-muted mt-3 mb-0">
              {isBangla ? "মতামত লোড হচ্ছে..." : "Loading opinions..."}
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <Alert variant="danger" className="text-center">
            {error}
          </Alert>
        )}

        {/* Empty */}
        {!loading && !error && languageOpinions.length === 0 && (
          <div className="gunijon-empty text-center py-5">
            <i className="bi bi-chat-square-quote display-3 text-secondary"></i>

            <h5 className="fw-bold mt-3 text-secondary">
              {isBangla
                ? "এখনো কোনো মতামত প্রকাশ করা হয়নি।"
                : "No opinions have been published yet."}
            </h5>

            <p className="text-muted mb-0">
              {isBangla
                ? "পরবর্তীতে আবার ভিজিট করুন।"
                : "Please visit again later."}
            </p>
          </div>
        )}

        {/* Opinion Cards */}
        {!loading && !error && languageOpinions.length > 0 && (
          <Row className="g-4">
            {languageOpinions.map((opinion) => (
              <Col key={opinion.id} xs={12} md={6} lg={6}>
                <Card className="gunijon-card h-100 border-0">
                  <Card.Body className="p-4">

                    {/* Card Header */}
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                    

                      <small className="text-muted">
                        <i className="bi bi-calendar3 me-2"></i>
                        {formatDate(opinion.date)}
                      </small>
                    </div>

                    {/* Opinion Text */}
                    <p
                      className="gunijon-message mb-0"
                      style={{
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-word",
                        textAlign: "justify",
                      }}
                    >
                     <i className="bi bi-quote"></i> {opinion.displayText} <i className="bi bi-quote"></i> 
                    </p>

                  

                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        )}

      </Container>

      {/* Custom CSS */}
      <style>{`
        .gunijon-heading-icon {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto;
          background: #e1f2e7;
          color: #198754;
          font-size: 30px;
        }

        .gunijon-title-line {
          width: 65px;
          height: 4px;
          border-radius: 10px;
          background: #198754;
          margin: 0 auto;
        }

        .gunijon-count {
          display: inline-block;
          color: #198754;
          background: #e8f5ec;
          border: 1px solid #d6eadc;
          padding: 8px 15px;
          border-radius: 30px;
          font-size: 13px;
          font-weight: 600;
        }

        .gunijon-card {
          border-radius: 16px;
          background: #fff;
          box-shadow: 0 5px 22px rgba(0, 0, 0, 0.055);
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }

        .gunijon-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.09);
        }

        .gunijon-badge {
          display: inline-flex;
          align-items: center;
          padding: 8px 13px;
          border-radius: 30px;
          background: #e8f5ec;
          color: #198754;
          font-size: 12px;
          font-weight: 700;
        }

        .gunijon-quote-icon {
          color: #198754;
          font-size: 38px;
          line-height: 1;
          opacity: 0.65;
        }

        .gunijon-message {
          color: #37443b;
          font-size: 15px;
          line-height: 2;
        }

        .gunijon-card-line {
          width: 45px;
          height: 3px;
          border-radius: 10px;
          background: #198754;
        }

        .gunijon-empty {
          background: #fff;
          border-radius: 16px;
          border: 1px solid #e5eee8;
        }

        @media (max-width: 576px) {
          .gunijon-section {
            padding-top: 35px !important;
            padding-bottom: 35px !important;
          }

          .gunijon-message {
            font-size: 14px;
            line-height: 1.9;
          }

          .gunijon-card .card-body {
            padding: 20px !important;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .gunijon-card {
            transition: none;
          }
        }
      `}</style>
    </section>
  );
};

export default GunijonOpinions;

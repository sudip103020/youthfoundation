
import { useEffect, useState } from "react";
import { db } from "../firebase/firebase";
import AdminLayout from "./AdminLayout";

import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

// ================= TYPES =================

interface SportsRecord {
  id: string;
  date: string;
  matchType: string;
  playerName1: string;
  playerName2: string;
  score1: number;
  score2: number;
  winner: string;
}

interface UpcomingEvent {
  id: string;
  date: string;
  details: string;
  detailsEn: string;
}

interface GunijonMessage {
  id: string;
  date: string;
  message: string;
  messageEn: string;
}

type TabType = "sports" | "events" | "messages";
type ChartMatchType = "All" | "Short" | "Long";

const CHART_COLORS = [
  "#0d6efd",
  "#198754",
  "#ffc107",
  "#dc3545",
  "#6f42c1",
  "#fd7e14",
  "#20c997",
  "#6610f2",
  "#0dcaf0",
  "#d63384",
];

// ================= COMPONENT =================

const Expense = () => {
  const [activeTab, setActiveTab] = useState<TabType>("sports");
  const [loading, setLoading] = useState(false);

  // ================= SPORTS STATES =================

  const [sportsRecords, setSportsRecords] = useState<SportsRecord[]>([]);

  const [matchDate, setMatchDate] = useState("");
  const [matchType, setMatchType] = useState("Short");
  const [playerName1, setPlayerName1] = useState("");
  const [playerName2, setPlayerName2] = useState("");
  const [score1, setScore1] = useState("");
  const [score2, setScore2] = useState("");
  const [sportsEditId, setSportsEditId] = useState("");

  const [sportsSearch, setSportsSearch] = useState("");
  const [sportsDateFilter, setSportsDateFilter] = useState("");

  // ================= CHART STATE =================

  const [chartMatchType, setChartMatchType] =
    useState<ChartMatchType>("All");

  // ================= EVENT STATES =================

  const [events, setEvents] = useState<UpcomingEvent[]>([]);

  const [eventDate, setEventDate] = useState("");
  const [eventDetails, setEventDetails] = useState("");
  const [eventDetailsEn, setEventDetailsEn] = useState("");
  const [eventEditId, setEventEditId] = useState("");

  const [eventSearch, setEventSearch] = useState("");
  const [eventDateFilter, setEventDateFilter] = useState("");

  // ================= GUNIJON STATES =================

  const [messages, setMessages] = useState<GunijonMessage[]>([]);

  const [messageDate, setMessageDate] = useState("");
  const [messageText, setMessageText] = useState("");
  const [messageTextEn, setMessageTextEn] = useState("");
  const [messageEditId, setMessageEditId] = useState("");

  const [messageSearch, setMessageSearch] = useState("");
  const [messageDateFilter, setMessageDateFilter] = useState("");

  // ================= FETCH SPORTS =================

  const fetchSports = async () => {
    const snapshot = await getDocs(collection(db, "sportsRecords"));

    const data: SportsRecord[] = snapshot.docs.map((item) => {
      const value = item.data();

      return {
        id: item.id,
        date: value.date || "",
        matchType: value.matchType || "Short",
        playerName1: value.playerName1 || "",
        playerName2: value.playerName2 || "",
        score1: Number(value.score1 ?? 0),
        score2: Number(value.score2 ?? 0),
        winner: value.winner || "Draw",
      };
    });

    data.sort((a, b) => b.date.localeCompare(a.date));
    setSportsRecords(data);
  };

  // ================= FETCH EVENTS =================

  const fetchEvents = async () => {
    const snapshot = await getDocs(collection(db, "upcomingEvents"));

    const data: UpcomingEvent[] = snapshot.docs.map((item) => {
      const value = item.data();

      return {
        id: item.id,
        date: value.date || "",
        details: value.details || "",
        detailsEn: value.detailsEn || "",
      };
    });

    data.sort((a, b) => b.date.localeCompare(a.date));
    setEvents(data);
  };

  // ================= FETCH MESSAGES =================

  const fetchMessages = async () => {
    const snapshot = await getDocs(collection(db, "gunijonMessages"));

    const data: GunijonMessage[] = snapshot.docs.map((item) => {
      const value = item.data();

      return {
        id: item.id,
        date: value.date || "",
        message: value.message || "",
        messageEn: value.messageEn || "",
      };
    });

    data.sort((a, b) => b.date.localeCompare(a.date));
    setMessages(data);
  };

  // ================= FETCH ALL =================

  const fetchAllData = async () => {
    setLoading(true);

    const results = await Promise.allSettled([
      fetchSports(),
      fetchEvents(),
      fetchMessages(),
    ]);

    const names = [
      "sportsRecords",
      "upcomingEvents",
      "gunijonMessages",
    ];

    results.forEach((result, index) => {
      if (result.status === "rejected") {
        console.error(
          `${names[index]} fetch failed:`,
          result.reason
        );
      }
    });

    if (results.some((result) => result.status === "rejected")) {
      alert(
        "Some data could not be loaded. Check browser Console and Firestore Rules."
      );
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // ================= AUTO WINNER =================

  const getWinner = () => {
    const firstScore = Number(score1);
    const secondScore = Number(score2);

    if (firstScore > secondScore) return playerName1.trim();
    if (secondScore > firstScore) return playerName2.trim();

    return "Draw";
  };

  // ================= RESET SPORTS =================

  const resetSportsForm = () => {
    setMatchDate("");
    setMatchType("Short");
    setPlayerName1("");
    setPlayerName2("");
    setScore1("");
    setScore2("");
    setSportsEditId("");
  };

  // ================= SAVE SPORTS =================

  const saveSports = async () => {
    if (
      !matchDate ||
      !playerName1.trim() ||
      !playerName2.trim() ||
      score1 === "" ||
      score2 === ""
    ) {
      alert("Please fill all match information.");
      return;
    }

    if (
      !Number.isFinite(Number(score1)) ||
      !Number.isFinite(Number(score2)) ||
      Number(score1) < 0 ||
      Number(score2) < 0
    ) {
      alert("Please enter valid non-negative scores.");
      return;
    }

    const matchData = {
      date: matchDate,
      matchType,
      playerName1: playerName1.trim(),
      playerName2: playerName2.trim(),
      score1: Number(score1),
      score2: Number(score2),
      winner: getWinner(),
      updatedAt: new Date(),
    };

    try {
      setLoading(true);

      if (sportsEditId) {
        await updateDoc(
          doc(db, "sportsRecords", sportsEditId),
          matchData
        );
        alert("Match Updated Successfully");
      } else {
        await addDoc(collection(db, "sportsRecords"), {
          ...matchData,
          createdAt: new Date(),
        });
        alert("Match Saved Successfully");
      }

      resetSportsForm();
      await fetchSports();
    } catch (error) {
      console.error("Sports Save Error:", error);
      alert("Unable to save match.");
    } finally {
      setLoading(false);
    }
  };

  // ================= EDIT SPORTS =================

  const editSports = (item: SportsRecord) => {
    setMatchDate(item.date);
    setMatchType(item.matchType);
    setPlayerName1(item.playerName1);
    setPlayerName2(item.playerName2);
    setScore1(String(item.score1));
    setScore2(String(item.score2));
    setSportsEditId(item.id);

    setActiveTab("sports");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ================= DELETE SPORTS =================

  const deleteSports = async (id: string) => {
    if (!window.confirm("Delete this match record?")) return;

    try {
      await deleteDoc(doc(db, "sportsRecords", id));
      await fetchSports();
      alert("Match Deleted Successfully");
    } catch (error) {
      console.error("Sports Delete Error:", error);
      alert("Unable to delete match.");
    }
  };

  // ================= RESET EVENT =================

  const resetEventForm = () => {
    setEventDate("");
    setEventDetails("");
    setEventDetailsEn("");
    setEventEditId("");
  };

  // ================= SAVE EVENT =================

  const saveEvent = async () => {
    if (
      !eventDate ||
      !eventDetails.trim() ||
      !eventDetailsEn.trim()
    ) {
      alert("Please enter date and both Bangla and English event details.");
      return;
    }

    const eventData = {
      date: eventDate,
      details: eventDetails.trim(),
      detailsEn: eventDetailsEn.trim(),
      updatedAt: new Date(),
    };

    try {
      setLoading(true);

      if (eventEditId) {
        await updateDoc(
          doc(db, "upcomingEvents", eventEditId),
          eventData
        );
        alert("Event Updated Successfully");
      } else {
        await addDoc(collection(db, "upcomingEvents"), {
          ...eventData,
          createdAt: new Date(),
        });
        alert("Event Added Successfully");
      }

      resetEventForm();
      await fetchEvents();
    } catch (error) {
      console.error("Event Save Error:", error);
      alert("Unable to save event.");
    } finally {
      setLoading(false);
    }
  };

  // ================= EDIT EVENT =================

  const editEvent = (item: UpcomingEvent) => {
    setEventDate(item.date);
    setEventDetails(item.details);
    setEventDetailsEn(item.detailsEn);
    setEventEditId(item.id);

    setActiveTab("events");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ================= DELETE EVENT =================

  const deleteEvent = async (id: string) => {
    if (!window.confirm("Delete this event?")) return;

    try {
      await deleteDoc(doc(db, "upcomingEvents", id));
      await fetchEvents();
      alert("Event Deleted Successfully");
    } catch (error) {
      console.error("Event Delete Error:", error);
      alert("Unable to delete event.");
    }
  };

  // ================= RESET MESSAGE =================

  const resetMessageForm = () => {
    setMessageDate("");
    setMessageText("");
    setMessageTextEn("");
    setMessageEditId("");
  };

  // ================= SAVE MESSAGE =================

  const saveMessage = async () => {
    if (
      !messageDate ||
      !messageText.trim() ||
      !messageTextEn.trim()
    ) {
      alert("Please enter date and both Bangla and English messages.");
      return;
    }

    const messageData = {
      date: messageDate,
      message: messageText.trim(),
      messageEn: messageTextEn.trim(),
      updatedAt: new Date(),
    };

    try {
      setLoading(true);

      if (messageEditId) {
        await updateDoc(
          doc(db, "gunijonMessages", messageEditId),
          messageData
        );
        alert("Message Updated Successfully");
      } else {
        await addDoc(collection(db, "gunijonMessages"), {
          ...messageData,
          createdAt: new Date(),
        });
        alert("Message Published Successfully");
      }

      resetMessageForm();
      await fetchMessages();
    } catch (error) {
      console.error("Message Save Error:", error);
      alert("Unable to publish message.");
    } finally {
      setLoading(false);
    }
  };

  // ================= EDIT MESSAGE =================

  const editMessage = (item: GunijonMessage) => {
    setMessageDate(item.date);
    setMessageText(item.message);
    setMessageTextEn(item.messageEn);
    setMessageEditId(item.id);

    setActiveTab("messages");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ================= DELETE MESSAGE =================

  const deleteMessage = async (id: string) => {
    if (!window.confirm("Delete this message?")) return;

    try {
      await deleteDoc(doc(db, "gunijonMessages", id));
      await fetchMessages();
      alert("Message Deleted Successfully");
    } catch (error) {
      console.error("Message Delete Error:", error);
      alert("Unable to delete message.");
    }
  };

  // ================= FILTER DATA =================

  const filteredSports = sportsRecords.filter((item) => {
    const search = sportsSearch.toLowerCase();

    return (
      (
        item.playerName1.toLowerCase().includes(search) ||
        item.playerName2.toLowerCase().includes(search) ||
        item.winner.toLowerCase().includes(search) ||
        item.matchType.toLowerCase().includes(search)
      ) &&
      (!sportsDateFilter || item.date === sportsDateFilter)
    );
  });

  const filteredEvents = events.filter((item) => {
    const search = eventSearch.toLowerCase();

    return (
      (
        item.details.toLowerCase().includes(search) ||
        item.detailsEn.toLowerCase().includes(search)
      ) &&
      (!eventDateFilter || item.date === eventDateFilter)
    );
  });

  const filteredMessages = messages.filter((item) => {
    const search = messageSearch.toLowerCase();

    return (
      (
        item.message.toLowerCase().includes(search) ||
        item.messageEn.toLowerCase().includes(search)
      ) &&
      (!messageDateFilter || item.date === messageDateFilter)
    );
  });

  // ================= WINNER ANALYTICS =================

  const chartRecords = sportsRecords.filter(
    (item) =>
      chartMatchType === "All" ||
      item.matchType === chartMatchType
  );

  const winnerCounts: Record<string, number> = {};

  chartRecords.forEach((item) => {
    const winner = item.winner.trim();

    if (winner && winner.toLowerCase() !== "draw") {
      winnerCounts[winner] = (winnerCounts[winner] || 0) + 1;
    }
  });

  const winnerStats = Object.entries(winnerCounts)
    .map(([name, wins]) => ({ name, wins }))
    .sort((a, b) => b.wins - a.wins);

  const totalWins = winnerStats.reduce(
    (total, item) => total + item.wins,
    0
  );

  const drawMatches = chartRecords.filter(
    (item) => item.winner.trim().toLowerCase() === "draw"
  ).length;

  const totalMatches = chartRecords.length;

  // ================= UI =================

  return (
    <AdminLayout>
      <div className="container-fluid p-4">

        <h3 className="mb-4">
          🏆 Community Activities Management
        </h3>

        {/* ================= TOP TABS ================= */}

        <div className="card shadow-sm mb-4">
          <div className="card-body p-2">
            <div className="row g-2">

              <div className="col-md-4">
                <button
                  className={`btn w-100 ${
                    activeTab === "sports"
                      ? "btn-primary"
                      : "btn-outline-primary"
                  }`}
                  onClick={() => setActiveTab("sports")}
                >
                  🏆 Sports Records
                </button>
              </div>

              <div className="col-md-4">
                <button
                  className={`btn w-100 ${
                    activeTab === "events"
                      ? "btn-success"
                      : "btn-outline-success"
                  }`}
                  onClick={() => setActiveTab("events")}
                >
                  📅 Upcoming Events
                </button>
              </div>

              <div className="col-md-4">
                <button
                  className={`btn w-100 ${
                    activeTab === "messages"
                      ? "btn-warning"
                      : "btn-outline-warning"
                  }`}
                  onClick={() => setActiveTab("messages")}
                >
                  💬 Message from Gunijon
                </button>
              </div>

            </div>
          </div>
        </div>

        {loading && (
          <div className="text-center my-3">
            <div className="spinner-border text-primary" />
            <p className="text-muted mt-2">Loading...</p>
          </div>
        )}

        {/* =====================================================
            TAB 1: SPORTS RECORDS
        ===================================================== */}

        {activeTab === "sports" && (
          <>
            <div className="card shadow-sm p-3 mb-4">

              <h5 className="mb-3">
                🏆 {sportsEditId ? "Update Match" : "Add Match Record"}
              </h5>

              <div className="row g-3">

                <div className="col-md-4">
                  <label className="form-label">Match Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={matchDate}
                    onChange={(e) => setMatchDate(e.target.value)}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label">Match Type</label>
                  <select
                    className="form-select"
                    value={matchType}
                    onChange={(e) => setMatchType(e.target.value)}
                  >
                    <option value="Short">Short</option>
                    <option value="Long">Long</option>
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label">Player Name 1</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Player 1"
                    value={playerName1}
                    onChange={(e) => setPlayerName1(e.target.value)}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label">Player Name 2</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Player 2"
                    value={playerName2}
                    onChange={(e) => setPlayerName2(e.target.value)}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label">Player 1 Score</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    placeholder="Enter score"
                    value={score1}
                    onChange={(e) => setScore1(e.target.value)}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label">Player 2 Score</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    placeholder="Enter score"
                    value={score2}
                    onChange={(e) => setScore2(e.target.value)}
                  />
                </div>

                <div className="col-md-12">
                  <div className="alert alert-info mb-0">
                    <strong>Automatic Winner: </strong>
                    {playerName1.trim() &&
                    playerName2.trim() &&
                    score1 !== "" &&
                    score2 !== ""
                      ? getWinner()
                      : "Enter both players and scores"}
                  </div>
                </div>

              </div>

              <div className="mt-3 d-flex gap-2">

                <button
                  className={`btn ${
                    sportsEditId ? "btn-warning" : "btn-primary"
                  }`}
                  onClick={saveSports}
                  disabled={loading}
                >
                  {sportsEditId ? "✏ Update Match" : "➕ Save Match"}
                </button>

                {sportsEditId && (
                  <button
                    className="btn btn-secondary"
                    onClick={resetSportsForm}
                  >
                    Cancel Edit
                  </button>
                )}

              </div>
            </div>

            {/* ================= WINNER ANALYTICS ================= */}

            <div className="card shadow-sm mb-4">

              <div className="card-header bg-primary text-white">
                <h5 className="mb-0">
                  🏆 Sports Winner Analytics Dashboard
                </h5>
              </div>

              <div className="card-body">

                <div className="row mb-4">
                  <div className="col-md-4">
                    <label className="form-label fw-bold">
                      Filter Match Type
                    </label>

                    <select
                      className="form-select"
                      value={chartMatchType}
                      onChange={(e) =>
                        setChartMatchType(
                          e.target.value as ChartMatchType
                        )
                      }
                    >
                      <option value="All">All Matches</option>
                      <option value="Short">Short Matches</option>
                      <option value="Long">Long Matches</option>
                    </select>
                  </div>
                </div>

                {/* SUMMARY CARDS */}

                <div className="row g-3 mb-4">

                  <div className="col-md-4">
                    <div className="card bg-primary text-white p-3 h-100">
                      <h6>Total Matches</h6>
                      <h2>{totalMatches}</h2>
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="card bg-success text-white p-3 h-100">
                      <h6>Total Wins</h6>
                      <h2>{totalWins}</h2>
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="card bg-dark text-white p-3 h-100">
                      <h6>Draw Matches</h6>
                      <h2>{drawMatches}</h2>
                    </div>
                  </div>

                </div>

                <div className="row g-4">

                  {/* PIE CHART */}

                  <div className="col-lg-6">
                    <div className="card h-100 p-3">
                      <h5 className="text-center mb-3">
                        🥧 Winning Percentage
                      </h5>

                      {totalWins === 0 ? (
                        <div
                          className="d-flex align-items-center justify-content-center text-muted"
                          style={{ height: 320 }}
                        >
                          No winning data available
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height={320}>
                          <PieChart>
                            <Pie
                              data={winnerStats}
                              dataKey="wins"
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              outerRadius={100}
                              label={({ name, percent }) =>
                                `${name}: ${(
                                  (percent ?? 0) * 100
                                ).toFixed(1)}%`
                              }
                            >
                              {winnerStats.map((item, index) => (
                                <Cell
                                  key={item.name}
                                  fill={
                                    CHART_COLORS[
                                      index % CHART_COLORS.length
                                    ]
                                  }
                                />
                              ))}
                            </Pie>

                            <Tooltip />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </div>

                  {/* BAR CHART */}

                  <div className="col-lg-6">
                    <div className="card h-100 p-3">
                      <h5 className="text-center mb-3">
                        📊 Player Wise Total Wins
                      </h5>

                      {totalWins === 0 ? (
                        <div
                          className="d-flex align-items-center justify-content-center text-muted"
                          style={{ height: 320 }}
                        >
                          No winning data available
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height={320}>
                          <BarChart
                            data={winnerStats}
                            margin={{
                              top: 20,
                              right: 20,
                              left: 0,
                              bottom: 20,
                            }}
                          >
                            <CartesianGrid strokeDasharray="3 3" />

                            <XAxis
                              dataKey="name"
                              interval={0}
                              angle={-20}
                              textAnchor="end"
                              height={65}
                            />

                            <YAxis allowDecimals={false} />

                            <Tooltip />
                            <Legend />

                            <Bar
                              dataKey="wins"
                              name="Total Wins"
                              radius={[8, 8, 0, 0]}
                            >
                              {winnerStats.map((item, index) => (
                                <Cell
                                  key={item.name}
                                  fill={
                                    CHART_COLORS[
                                      index % CHART_COLORS.length
                                    ]
                                  }
                                />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </div>

                </div>

              </div>
            </div>

            {/* ================= SPORTS HISTORY ================= */}

            <div className="card shadow-sm">

              <div className="card-header bg-dark text-white">
                <h5 className="mb-0">🏆 Match History</h5>
              </div>

              <div className="card-body">

                <div className="row g-3 mb-3">

                  <div className="col-md-6">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search player or winner..."
                      value={sportsSearch}
                      onChange={(e) => setSportsSearch(e.target.value)}
                    />
                  </div>

                  <div className="col-md-6">
                    <input
                      type="date"
                      className="form-control"
                      value={sportsDateFilter}
                      onChange={(e) => setSportsDateFilter(e.target.value)}
                    />
                  </div>

                </div>

                <div className="table-responsive">
                  <table className="table table-bordered table-hover align-middle">

                    <thead className="table-dark">
                      <tr>
                        <th>#</th>
                        <th>Date</th>
                        <th>Type</th>
                        <th>Player 1</th>
                        <th>Player 2</th>
                        <th>Score</th>
                        <th>Winner</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredSports.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="text-center">
                            No Match Record Found
                          </td>
                        </tr>
                      ) : (
                        filteredSports.map((item, index) => (
                          <tr key={item.id}>
                            <td>{index + 1}</td>
                            <td>{item.date}</td>

                            <td>
                              <span
                                className={`badge ${
                                  item.matchType === "Short"
                                    ? "bg-primary"
                                    : "bg-success"
                                }`}
                              >
                                {item.matchType}
                              </span>
                            </td>

                            <td>{item.playerName1}</td>
                            <td>{item.playerName2}</td>

                            <td className="fw-bold">
                              {item.score1} - {item.score2}
                            </td>

                            <td>
                              <strong
                                className={
                                  item.winner === "Draw"
                                    ? "text-secondary"
                                    : "text-success"
                                }
                              >
                                {item.winner}
                              </strong>
                            </td>

                            <td>
                              <button
                                className="btn btn-sm btn-warning me-2 mb-1"
                                onClick={() => editSports(item)}
                              >
                                Edit
                              </button>

                              <button
                                className="btn btn-sm btn-danger mb-1"
                                onClick={() => deleteSports(item.id)}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>

                  </table>
                </div>

              </div>
            </div>
          </>
        )}

        {/* =====================================================
            TAB 2: UPCOMING EVENTS
        ===================================================== */}

        {activeTab === "events" && (
          <>
            <div className="card shadow-sm p-3 mb-4">

              <h5 className="mb-3">
                📅 {eventEditId ? "Update Event" : "Add Upcoming Event"}
              </h5>

              <div className="row g-3">

                <div className="col-md-4">
                  <label className="form-label">Event Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    Event Details (বাংলা)
                  </label>
                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder="বাংলায় ইভেন্টের বিবরণ লিখুন..."
                    value={eventDetails}
                    onChange={(e) => setEventDetails(e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    Event Details (English)
                  </label>
                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder="Write event details in English..."
                    value={eventDetailsEn}
                    onChange={(e) => setEventDetailsEn(e.target.value)}
                  />
                </div>

              </div>

              <div className="mt-3 d-flex gap-2">

                <button
                  className="btn btn-success"
                  onClick={saveEvent}
                  disabled={loading}
                >
                  {eventEditId ? "✏ Update Event" : "➕ Save Event"}
                </button>

                {eventEditId && (
                  <button
                    className="btn btn-secondary"
                    onClick={resetEventForm}
                  >
                    Cancel Edit
                  </button>
                )}

              </div>
            </div>

            {/* EVENT HISTORY */}

            <div className="card shadow-sm">

              <div className="card-header bg-dark text-white">
                <h5 className="mb-0">📅 Event History</h5>
              </div>

              <div className="card-body">

                <div className="row g-3 mb-3">

                  <div className="col-md-6">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search Bangla or English event..."
                      value={eventSearch}
                      onChange={(e) => setEventSearch(e.target.value)}
                    />
                  </div>

                  <div className="col-md-6">
                    <input
                      type="date"
                      className="form-control"
                      value={eventDateFilter}
                      onChange={(e) => setEventDateFilter(e.target.value)}
                    />
                  </div>

                </div>

                <div className="table-responsive">
                  <table className="table table-bordered table-hover align-middle">

                    <thead className="table-dark">
                      <tr>
                        <th>#</th>
                        <th>Date</th>
                        <th>Event Details (বাংলা)</th>
                        <th>Event Details (English)</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredEvents.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="text-center">
                            No Event Found
                          </td>
                        </tr>
                      ) : (
                        filteredEvents.map((item, index) => (
                          <tr key={item.id}>
                            <td>{index + 1}</td>
                            <td>{item.date}</td>

                            <td style={{ whiteSpace: "pre-wrap" }}>
                              {item.details}
                            </td>

                            <td style={{ whiteSpace: "pre-wrap" }}>
                              {item.detailsEn || "-"}
                            </td>

                            <td>
                              <button
                                className="btn btn-sm btn-warning me-2 mb-1"
                                onClick={() => editEvent(item)}
                              >
                                Edit
                              </button>

                              <button
                                className="btn btn-sm btn-danger mb-1"
                                onClick={() => deleteEvent(item.id)}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>

                  </table>
                </div>

              </div>
            </div>
          </>
        )}

        {/* =====================================================
            TAB 3: MESSAGE FROM GUNIJON
        ===================================================== */}

        {activeTab === "messages" && (
          <>
            <div className="card shadow-sm p-3 mb-4">

              <h5 className="mb-3">
                💬 {messageEditId
                  ? "Update Published Message"
                  : "Publish Message from Gunijon"}
              </h5>

              <div className="row g-3">

                <div className="col-md-4">
                  <label className="form-label">Message Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={messageDate}
                    onChange={(e) => setMessageDate(e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    Published Message (বাংলা)
                  </label>
                  <textarea
                    className="form-control"
                    rows={5}
                    placeholder="বাংলায় গুণীজনের বক্তব্য লিখুন..."
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    Published Message (English)
                  </label>
                  <textarea
                    className="form-control"
                    rows={5}
                    placeholder="Write the message in English..."
                    value={messageTextEn}
                    onChange={(e) => setMessageTextEn(e.target.value)}
                  />
                </div>

              </div>

              <div className="mt-3 d-flex gap-2">

                <button
                  className="btn btn-warning"
                  onClick={saveMessage}
                  disabled={loading}
                >
                  {messageEditId
                    ? "✏ Update Message"
                    : "➕ Publish Message"}
                </button>

                {messageEditId && (
                  <button
                    className="btn btn-secondary"
                    onClick={resetMessageForm}
                  >
                    Cancel Edit
                  </button>
                )}

              </div>
            </div>

            {/* MESSAGE HISTORY */}

            <div className="card shadow-sm">

              <div className="card-header bg-dark text-white">
                <h5 className="mb-0">
                  💬 Published Message History
                </h5>
              </div>

              <div className="card-body">

                <div className="row g-3 mb-3">

                  <div className="col-md-6">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search Bangla or English message..."
                      value={messageSearch}
                      onChange={(e) => setMessageSearch(e.target.value)}
                    />
                  </div>

                  <div className="col-md-6">
                    <input
                      type="date"
                      className="form-control"
                      value={messageDateFilter}
                      onChange={(e) => setMessageDateFilter(e.target.value)}
                    />
                  </div>

                </div>

                <div className="table-responsive">
                  <table className="table table-bordered table-hover align-middle">

                    <thead className="table-dark">
                      <tr>
                        <th>#</th>
                        <th>Date</th>
                        <th>Published Message (বাংলা)</th>
                        <th>Published Message (English)</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredMessages.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="text-center">
                            No Published Message Found
                          </td>
                        </tr>
                      ) : (
                        filteredMessages.map((item, index) => (
                          <tr key={item.id}>
                            <td>{index + 1}</td>
                            <td>{item.date}</td>

                            <td style={{ whiteSpace: "pre-wrap" }}>
                              {item.message}
                            </td>

                            <td style={{ whiteSpace: "pre-wrap" }}>
                              {item.messageEn || "-"}
                            </td>

                            <td>
                              <button
                                className="btn btn-sm btn-warning me-2 mb-1"
                                onClick={() => editMessage(item)}
                              >
                                Edit
                              </button>

                              <button
                                className="btn btn-sm btn-danger mb-1"
                                onClick={() => deleteMessage(item.id)}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>

                  </table>
                </div>

              </div>
            </div>
          </>
        )}

      </div>
    </AdminLayout>
  );
};

export default Expense;

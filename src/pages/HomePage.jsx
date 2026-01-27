// src/pages/HomePage.jsx
import React, { useState, useMemo, useEffect } from "react";
import MainLayout from "../components/MainLayout";
import MemorandumModal from "../components/MemorandumModal";
import "../styles/home.css";
import api from "../api";

const HomePage = () => {

  const [memos, setMemos] = useState([]);
  const [activeTab, setActiveTab] = useState("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMemo, setSelectedMemo] = useState(null);

  const [filters, setFilters] = useState({
    memorandumTo: "ALL",
    committee: "ALL",
    department: "ALL",
    checker: "ALL",
    status: "ALL",
    title: "",
    referenceNumber: "",
    dateFrom: "",
    dateTo: "",
  });

  useEffect(() => {
    loadMemos();
  }, []);

  // =========================
  // LOAD LIST
  // =========================
  const loadMemos = async () => {
    try {
      const token = localStorage.getItem("token");

      const payload = {};

      if (filters.memorandumTo !== "ALL")
        payload.memorandumTo = filters.memorandumTo;

      if (filters.committee !== "ALL")
        payload.committeeName = filters.committee;

      if (filters.department !== "ALL")
        payload.departmentName = filters.department;


      if (filters.checker !== "ALL")
        payload.checkerEin = filters.checker;

      if (filters.status !== "ALL")
        payload.status = filters.status;

      if (filters.title.trim() !== "")
        payload.title = filters.title;

      if (filters.referenceNumber.trim() !== "")
        payload.referenceNo = filters.referenceNumber;

      if (filters.dateFrom)
        payload.dateOfMemorandum = filters.dateFrom;

      console.log("SEARCH PAYLOAD:", payload);

      const res = await api.post(
        "/api/memorandums/criteria/list",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMemos(res.data || []);
    } catch (e) {
      console.error("Search failed", e);
      alert("Failed to load memorandum");
    }
  };


  // =========================
  // VIEW DETAIL
  // =========================
  const openMemo = async (id) => {
    try {
      const token = localStorage.getItem("token");

      const res = await api.post(
        "/api/memorandums/criteria/detail",
        { id: id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSelectedMemo(res.data);
      setIsModalOpen(true);

    } catch (e) {
      console.error("VIEW ERROR:", e.response?.data || e.message);
      alert("Failed to load memorandum");
    }
  };

  // =========================
  // UI HELPERS
  // =========================
  const updateFilter = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const resetFilters = () => {
    setFilters({
      memorandumTo: "ALL",
      committee: "ALL",
      checker: "ALL",
      status: "ALL",
      title: "",
      referenceNumber: "",
      dateFrom: "",
      dateTo: "",
    });
    setTimeout(loadMemos, 0);
  };

  const filteredMemos = useMemo(() => {
    return memos.filter((memo) => {
      const status = (memo.status || "").toLowerCase();
      if (activeTab === "PENDING" && !status.includes("pending")) return false;
      if (activeTab === "DRAFT" && !status.includes("draft")) return false;
      return true;
    });
  }, [memos, activeTab]);

  return (
    <MainLayout>

      {/* FILTER CARD */}
      <section className="cm-home-panel cm-filter-card">

        <div className="cm-filter-header">
          <div>
            <h3 className="cm-filter-title">Filter Memorandums</h3>
            <p className="cm-filter-subtitle">
              Narrow down by recipient, committee, dates, status and more.
            </p>
          </div>

          <button className="cm-filter-reset" onClick={resetFilters}>
            Reset Filters
          </button>
        </div>

        <div className="cm-filter-grid">

          <div className="cm-filter-field">
            <label>Memorandum To</label>
            <select value={filters.memorandumTo}
              onChange={(e) => updateFilter("memorandumTo", e.target.value)}>
              <option value="ALL">All</option>
              {[...new Set(memos.map(m => m.memorandumTo))].map(v =>
                <option key={v}>{v}</option>
              )}
            </select>
          </div>

          <div className="cm-filter-field">
            <label>Committee</label>
            <select value={filters.committee}
              onChange={(e) => updateFilter("committee", e.target.value)}>
              <option value="ALL">All</option>
              {[...new Set(memos.map(m => m.committeeName))].map(v =>
                <option key={v}>{v}</option>
              )}
            </select>
          </div>

          <div className="cm-filter-field">
            <label>Department</label>
            <select value={filters.department || "ALL"}
              onChange={(e) => updateFilter("department", e.target.value)}>
              <option value="ALL">All</option>
              {[...new Set(memos.map(m => m.departmentName))].map(v =>
                <option key={v}>{v}</option>
              )}
            </select>
          </div>


          <div className="cm-filter-field">
            <label>Checker</label>
            <select
              value={filters.checker}
              onChange={(e) => updateFilter("checker", e.target.value)}
            >
              <option value="ALL">All</option>

              {[...new Map(
                memos.map(m => [m.checkerEIN, m.checkerName])
              ).entries()].map(([ein, name]) => (
                <option key={ein} value={ein}>
                  {name}
                </option>
              ))}

            </select>
          </div>


          <div className="cm-filter-field">
            <label>Status</label>
            <select value={filters.status}
              onChange={(e) => updateFilter("status", e.target.value)}>
              <option value="ALL">All</option>
              <option value="Pending">Pending</option>
              <option value="Draft">Draft</option>
            </select>
          </div>

          <div className="cm-filter-field">
            <label>Title Contains</label>
            <input
              type="text"
              placeholder="Search by title..."
              value={filters.title}
              onChange={(e) => updateFilter("title", e.target.value)}
            />
          </div>

          <div className="cm-filter-field">
            <label>Reference No Contains</label>
            <input
              type="text"
              placeholder="Search by reference no..."
              value={filters.referenceNumber}
              onChange={(e) => updateFilter("referenceNumber", e.target.value)}
            />
          </div>

          <div className="cm-filter-field">
            <label>Date From</label>
            <input type="date"
              value={filters.dateFrom}
              onChange={(e) => updateFilter("dateFrom", e.target.value)} />
          </div>

          <div className="cm-filter-field">
            <label>Date To</label>
            <input type="date"
              value={filters.dateTo}
              onChange={(e) => updateFilter("dateTo", e.target.value)} />
          </div>

        </div>

        <div style={{ textAlign: "right", marginTop: "10px" }}>
          <button className="cm-filter-btn" onClick={loadMemos}>
            Search
          </button>
        </div>

      </section>

      {/* TABLE */}
      <section className="cm-home-panel cm-memo-table-card">

        <div className="cm-memo-table-header">
          <div className="cm-memo-table-title">Memorandum List</div>

          <div className="cm-memo-tabs">
            {["ALL", "PENDING", "DRAFT"].map(tab => (
              <button key={tab}
                className={`cm-memo-tab ${activeTab === tab ? "cm-memo-tab--active" : ""}`}
                onClick={() => setActiveTab(tab)}>
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="cm-memo-table-wrapper">
          <table className="cm-memo-table">
            <thead>
              <tr>
                <th>Memorandum To</th>
                <th>Title</th>
                <th>Committee</th>
                <th>Department</th>
                <th>Date</th>
                <th>Checker</th>
                <th>Reference</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredMemos.length === 0 ? (
                <tr>
                  <td colSpan="8" className="cm-memo-empty-row">No records</td>
                </tr>
              ) : filteredMemos.map(memo => (
                <tr key={memo.memorandumId}>
                  <td>{memo.memorandumTo}</td>
                  <td>{memo.title}</td>
                  <td>{memo.committeeName}</td>
                  <td>{memo.departmentName}</td>
                  <td>{memo.memorandumDate}</td>
                  <td>{memo.checkerName}</td>
                  <td>{memo.referenceNo}</td>
                  <td>{memo.status}</td>
                  <td>
                    <button
                      className="cm-memo-table-btn"
                      onClick={() => openMemo(memo.memorandumId)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      </section>

      <MemorandumModal
        isOpen={isModalOpen}
        initialData={selectedMemo}
        onClose={() => setIsModalOpen(false)}
      />

    </MainLayout>
  );
};
export default HomePage;

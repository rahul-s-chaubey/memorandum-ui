// src/pages/DashboardPage.jsx
import React, { useState, useMemo } from "react";
import MainLayout from "../components/MainLayout";
import "../styles/home.css";

// Recharts
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Legend,
    Cell,
} from "recharts";

// Dummy hierarchy data – later replace by API
const ZONES = [
    { code: "ALL", name: "All Zones" },
    { code: "WEST", name: "West Zone" },
    { code: "NORTH", name: "North Zone" },
    { code: "SOUTH", name: "South Zone" },
];

const REGIONS = [
    { code: "ALL", name: "All Regions", zone: "ALL" },
    { code: "MUM", name: "Mumbai Region", zone: "WEST" },
    { code: "PUN", name: "Pune Region", zone: "WEST" },
    { code: "DEL", name: "Delhi Region", zone: "NORTH" },
];

const BRANCHES = [
    { code: "ALL", name: "All Branches", region: "ALL" },
    { code: "MUM-FORT", name: "Mumbai Fort", region: "MUM" },
    { code: "MUM-BKC", name: "Mumbai BKC", region: "MUM" },
    { code: "PUN-SHN", name: "Shivaji Nagar", region: "PUN" },
];

// Dummy memo stats – later come from backend
const DUMMY_MEMOS = [
    {
        id: 1,
        zone: "WEST",
        region: "MUM",
        branch: "MUM-FORT",
        committee: "ALCO",
        status: "Pending Approval",
    },
    {
        id: 2,
        zone: "WEST",
        region: "MUM",
        branch: "MUM-BKC",
        committee: "Credit Committee",
        status: "Draft",
    },
    {
        id: 3,
        zone: "NORTH",
        region: "DEL",
        branch: "DEL-MAIN",
        committee: "ALCO",
        status: "Approved",
    },
];

// Colours for charts (aligned-ish with your theme)
const STATUS_COLORS = ["#f97316", "#3b82f6", "#22c55e", "#6b7280"];
const COMMITTEE_BAR_COLOR = "#e21c34";

const DashboardPage = () => {
    const [selectedZone, setSelectedZone] = useState("ALL");
    const [selectedRegion, setSelectedRegion] = useState("ALL");
    const [selectedBranch, setSelectedBranch] = useState("ALL");

    // Filter regions based on selected zone
    const regionOptions = useMemo(() => {
        if (selectedZone === "ALL") return REGIONS;
        return REGIONS.filter(
            (r) => r.zone === selectedZone || r.code === "ALL"
        );
    }, [selectedZone]);

    // Filter branches based on selected region
    const branchOptions = useMemo(() => {
        if (selectedRegion === "ALL") return BRANCHES;
        return BRANCHES.filter(
            (b) => b.region === selectedRegion || b.code === "ALL"
        );
    }, [selectedRegion]);

    // Filter memos based on hierarchy selection
    const filteredMemos = useMemo(() => {
        return DUMMY_MEMOS.filter((m) => {
            if (selectedZone !== "ALL" && m.zone !== selectedZone) return false;
            if (selectedRegion !== "ALL" && m.region !== selectedRegion) return false;
            if (selectedBranch !== "ALL" && m.branch !== selectedBranch) return false;
            return true;
        });
    }, [selectedZone, selectedRegion, selectedBranch]);

    // === SUMMARY NUMBERS ===
    const total = filteredMemos.length;
    const pending = filteredMemos.filter((m) =>
        (m.status || "").toLowerCase().includes("pending")
    ).length;
    const drafts = filteredMemos.filter((m) =>
        (m.status || "").toLowerCase().includes("draft")
    ).length;
    const approved = filteredMemos.filter((m) =>
        (m.status || "").toLowerCase().includes("approved")
    ).length;

    // === CHART DATA ===

    // 1) Status wise pie
    const statusData = useMemo(() => {
        const counts = {
            Pending: pending,
            Draft: drafts,
            Approved: approved,
        };

        return Object.entries(counts)
            .filter(([, value]) => value > 0)
            .map(([name, value]) => ({ name, value }));
    }, [pending, drafts, approved]);

    // 2) Committee wise bar
    const committeeData = useMemo(() => {
        const map = {};
        filteredMemos.forEach((m) => {
            const key = m.committee || "Others";
            map[key] = (map[key] || 0) + 1;
        });

        return Object.entries(map).map(([name, value]) => ({ name, value }));
    }, [filteredMemos]);

    return (
        <MainLayout>
            {/* TOP – hierarchy filters */}
            <section className="cm-home-panel cm-filter-card">
                <div className="cm-filter-header">
                    <div>
                        <h3 className="cm-filter-title">Dashboard Filters</h3>
                        <p className="cm-filter-subtitle">
                            View memorandum performance by Zone, Region and Branch.
                        </p>
                    </div>
                </div>

                <div className="cm-filter-grid">
                    <div className="cm-filter-field">
                        <label>Zone</label>
                        <select
                            value={selectedZone}
                            onChange={(e) => {
                                setSelectedZone(e.target.value);
                                setSelectedRegion("ALL");
                                setSelectedBranch("ALL");
                            }}
                        >
                            {ZONES.map((z) => (
                                <option key={z.code} value={z.code}>
                                    {z.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="cm-filter-field">
                        <label>Region</label>
                        <select
                            value={selectedRegion}
                            onChange={(e) => {
                                setSelectedRegion(e.target.value);
                                setSelectedBranch("ALL");
                            }}
                        >
                            {regionOptions.map((r) => (
                                <option key={r.code} value={r.code}>
                                    {r.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="cm-filter-field">
                        <label>Branch</label>
                        <select
                            value={selectedBranch}
                            onChange={(e) => setSelectedBranch(e.target.value)}
                        >
                            {branchOptions.map((b) => (
                                <option key={b.code} value={b.code}>
                                    {b.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </section>

            {/* SUMMARY CARDS */}
            <section className="cm-home-cards-row">
                <div className="cm-home-card">
                    <p className="cm-home-card-label">Total Memorandums</p>
                    <p className="cm-home-card-value">{total}</p>
                    <p className="cm-home-card-meta">Across selected hierarchy</p>
                </div>
                <div className="cm-home-card">
                    <p className="cm-home-card-label">Pending Approval</p>
                    <p className="cm-home-card-value">{pending}</p>
                    <p className="cm-home-card-meta">Awaiting checker / committee</p>
                </div>
                <div className="cm-home-card">
                    <p className="cm-home-card-label">Saved as Draft</p>
                    <p className="cm-home-card-value">{drafts}</p>
                    <p className="cm-home-card-meta">Not yet submitted</p>
                </div>
                <div className="cm-home-card">
                    <p className="cm-home-card-label">Approved</p>
                    <p className="cm-home-card-value">{approved}</p>
                    <p className="cm-home-card-meta">Final approvals completed</p>
                </div>
            </section>

            {/* CHARTS ROW */}
            <section className="cm-dashboard-charts-row">
                {/* LEFT: Status Pie */}
                <div className="cm-home-panel cm-dashboard-panel">
                    <div className="cm-dashboard-panel-header">
                        <h3 className="cm-dashboard-panel-title">Status Breakdown</h3>
                        <p className="cm-dashboard-panel-subtitle">
                            Distribution of memorandums by current status.
                        </p>
                    </div>
                    <div className="cm-dashboard-chart-wrapper">
                        <ResponsiveContainer width="100%" height={260}>
                            <PieChart>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={24} />
                                <Pie
                                    data={statusData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={80}
                                    labelLine={false}
                                    label={({ name, percent }) =>
                                        `${name} ${(percent * 100).toFixed(0)}%`
                                    }
                                >
                                    {statusData.map((entry, index) => (
                                        <Cell
                                            key={`status-cell-${index}`}
                                            fill={STATUS_COLORS[index % STATUS_COLORS.length]}
                                        />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* RIGHT: Committee Bar */}
                <div className="cm-home-panel cm-dashboard-panel">
                    <div className="cm-dashboard-panel-header">
                        <h3 className="cm-dashboard-panel-title">Committee-wise Count</h3>
                        <p className="cm-dashboard-panel-subtitle">
                            How many memorandums are tagged to each committee.
                        </p>
                    </div>
                    <div className="cm-dashboard-chart-wrapper">
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart data={committeeData} margin={{ top: 10, right: 10, left: -10, bottom: 10 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                                <Tooltip />
                                <Bar dataKey="value" fill={COMMITTEE_BAR_COLOR} radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </section>

            {/* LATER: you can add a drill-down table under charts using filteredMemos */}
        </MainLayout>
    );
};

export default DashboardPage;
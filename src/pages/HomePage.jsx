
// // src/pages/HomePage.jsx
import React, { useState, useMemo } from "react";
import MainLayout from "../components/MainLayout";
import "../styles/home.css";

const HomePage = () => {
    // 🚩 For now memos in-memory (later: replace with API response)
    const [memos] = useState([
        // Dummy sample rows – remove/replace with API later
        {
            id: 1,
            memorandumTo: "MD & CEO",
            otherRecipient: "",
            title: "Review of Quarterly Performance",
            dateOfMemorandum: "2025-04-10",
            dateOfMeeting: "2025-04-15",
            details: "Quarterly business review and strategic discussion.",
            committee: "ALCO",
            checker: "R. Sharma",
            remarks: "Urgent discussion required.",
            referenceNumber: "IDBI Bank / CORP / ALCO / 001 / 2025-26",
            commonOutwardNumber: "",
            status: "Pending Approval",
        },
        {
            id: 2,
            memorandumTo: "CGM",
            otherRecipient: "",
            title: "New Product Launch",
            dateOfMemorandum: "2025-03-18",
            dateOfMeeting: "2025-03-20",
            details: "Proposal for new retail product.",
            committee: "Credit Committee",
            checker: "A. Patel",
            remarks: "To be placed in next meeting.",
            referenceNumber: "IDBI Bank / RETAIL / Credit Committee / 002 / 2024-25",
            commonOutwardNumber: "",
            status: "Draft",
        },
    ]);

    // active tab: ALL | PENDING | DRAFT
    const [activeTab, setActiveTab] = useState("ALL");

    // filters for card 1
    const [filters, setFilters] = useState({
        memorandumTo: "ALL",
        committee: "ALL",
        checker: "ALL",
        status: "ALL",
        title: "",
        referenceNumber: "",
        dateFrom: "",
        dateTo: "",
    });

    const updateFilter = (field, value) => {
        setFilters((prev) => ({
            ...prev,
            [field]: value,
        }));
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
    };

    // unique values for dropdowns (from memos)
    const getUniqueValues = (field) => {
        const set = new Set();
        memos.forEach((m) => {
            if (m[field]) set.add(m[field]);
        });
        return Array.from(set);
    };

    const memoToOptions = getUniqueValues("memorandumTo");
    const committeeOptions = getUniqueValues("committee");
    const checkerOptions = getUniqueValues("checker");
    const statusOptions = getUniqueValues("status");

    const filteredMemos = useMemo(() => {
        return memos.filter((memo) => {
            const status = (memo.status || "").toLowerCase();

            // tab filter
            if (activeTab === "PENDING") {
                if (!status.includes("pending")) return false;
            } else if (activeTab === "DRAFT") {
                if (!status.includes("draft")) return false;
            }

            // field filters
            if (
                filters.memorandumTo !== "ALL" &&
                memo.memorandumTo !== filters.memorandumTo
            ) {
                return false;
            }

            if (
                filters.committee !== "ALL" &&
                memo.committee !== filters.committee
            ) {
                return false;
            }

            if (
                filters.checker !== "ALL" &&
                memo.checker !== filters.checker
            ) {
                return false;
            }

            if (filters.status !== "ALL") {
                if (status !== filters.status.toLowerCase()) return false;
            }

            if (
                filters.title &&
                !((memo.title || "").toLowerCase().includes(filters.title.toLowerCase()))
            ) {
                return false;
            }

            if (
                filters.referenceNumber &&
                !((memo.referenceNumber || "")
                    .toLowerCase()
                    .includes(filters.referenceNumber.toLowerCase()))
            ) {
                return false;
            }

            if (filters.dateFrom && memo.dateOfMemorandum) {
                if (memo.dateOfMemorandum < filters.dateFrom) return false;
            }

            if (filters.dateTo && memo.dateOfMemorandum) {
                if (memo.dateOfMemorandum > filters.dateTo) return false;
            }

            return true;
        });
    }, [memos, filters, activeTab]);

    return (
        <MainLayout>
            {/* CARD 1 – Filters */}
            <section className="cm-home-panel cm-filter-card">
                <div className="cm-filter-header">
                    <div>
                        <h3 className="cm-filter-title">Filter Memorandums</h3>
                        <p className="cm-filter-subtitle">
                            Narrow down by recipient, committee, dates, status and more.
                        </p>
                    </div>
                    <button
                        type="button"
                        className="cm-filter-reset"
                        onClick={resetFilters}
                    >
                        Reset Filters
                    </button>
                </div>

                <div className="cm-filter-grid">
                    {/* Row 1 */}
                    <div className="cm-filter-field">
                        <label>Memorandum To</label>
                        <select
                            value={filters.memorandumTo}
                            onChange={(e) =>
                                updateFilter("memorandumTo", e.target.value)
                            }
                        >
                            <option value="ALL">All</option>
                            {memoToOptions.map((opt) => (
                                <option key={opt} value={opt}>
                                    {opt}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="cm-filter-field">
                        <label>Committee</label>
                        <select
                            value={filters.committee}
                            onChange={(e) =>
                                updateFilter("committee", e.target.value)
                            }
                        >
                            <option value="ALL">All</option>
                            {committeeOptions.map((opt) => (
                                <option key={opt} value={opt}>
                                    {opt}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="cm-filter-field">
                        <label>Checker</label>
                        <select
                            value={filters.checker}
                            onChange={(e) =>
                                updateFilter("checker", e.target.value)
                            }
                        >
                            <option value="ALL">All</option>
                            {checkerOptions.map((opt) => (
                                <option key={opt} value={opt}>
                                    {opt}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Row 2 */}
                    <div className="cm-filter-field">
                        <label>Status</label>
                        <select
                            value={filters.status}
                            onChange={(e) =>
                                updateFilter("status", e.target.value)
                            }
                        >
                            <option value="ALL">All</option>
                            {statusOptions.map((opt) => (
                                <option key={opt} value={opt}>
                                    {opt}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="cm-filter-field">
                        <label>Title Contains</label>
                        <input
                            type="text"
                            value={filters.title}
                            onChange={(e) =>
                                updateFilter("title", e.target.value)
                            }
                            placeholder="Search by title…"
                        />
                    </div>

                    <div className="cm-filter-field">
                        <label>Reference No. Contains</label>
                        <input
                            type="text"
                            value={filters.referenceNumber}
                            onChange={(e) =>
                                updateFilter("referenceNumber", e.target.value)
                            }
                            placeholder="Search by reference no…"
                        />
                    </div>

                    {/* Row 3 */}
                    <div className="cm-filter-field">
                        <label>Date of Memorandum (From)</label>
                        <input
                            type="date"
                            value={filters.dateFrom}
                            onChange={(e) =>
                                updateFilter("dateFrom", e.target.value)
                            }
                        />
                    </div>

                    <div className="cm-filter-field">
                        <label>Date of Memorandum (To)</label>
                        <input
                            type="date"
                            value={filters.dateTo}
                            onChange={(e) =>
                                updateFilter("dateTo", e.target.value)
                            }
                        />
                    </div>
                </div>
            </section>

            {/* CARD 2 – Table + Tabs */}
            <section className="cm-home-panel cm-memo-table-card">
                <div className="cm-memo-table-header">
                    <div className="cm-memo-table-title">Memorandum List</div>

                    <div className="cm-memo-tabs">
                        <button
                            type="button"
                            className={
                                "cm-memo-tab" +
                                (activeTab === "ALL"
                                    ? " cm-memo-tab--active"
                                    : "")
                            }
                            onClick={() => setActiveTab("ALL")}
                        >
                            All
                        </button>
                        <button
                            type="button"
                            className={
                                "cm-memo-tab" +
                                (activeTab === "PENDING"
                                    ? " cm-memo-tab--active"
                                    : "")
                            }
                            onClick={() => setActiveTab("PENDING")}
                        >
                            Pending
                        </button>
                        <button
                            type="button"
                            className={
                                "cm-memo-tab" +
                                (activeTab === "DRAFT"
                                    ? " cm-memo-tab--active"
                                    : "")
                            }
                            onClick={() => setActiveTab("DRAFT")}
                        >
                            Saved as Draft
                        </button>
                    </div>
                </div>

                <div className="cm-memo-table-wrapper">
                    <table className="cm-memo-table">
                        <thead>
                            <tr>
                                <th>Memorandum To</th>
                                <th>Title</th>
                                <th>Committee</th>
                                <th>Date of Memorandum</th>
                                <th>Checker</th>
                                <th>Reference No.</th>
                                <th>Status</th>
                                <th>Action(s)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredMemos.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="cm-memo-empty-row">
                                        No records match the current filters.
                                    </td>
                                </tr>
                            ) : (
                                filteredMemos.map((memo) => (
                                    <tr key={memo.id}>
                                        <td>
                                            {memo.memorandumTo === "Other"
                                                ? memo.otherRecipient || "Other"
                                                : memo.memorandumTo}
                                        </td>
                                        <td>{memo.title}</td>
                                        <td>{memo.committee}</td>
                                        <td>{memo.dateOfMemorandum}</td>
                                        <td>{memo.checker}</td>
                                        <td>{memo.referenceNumber}</td>
                                        <td>{memo.status}</td>
                                        <td>
                                            <button
                                                type="button"
                                                className="cm-memo-table-btn"
                                                onClick={() => { }}
                                            >
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </MainLayout>
    );
};

export default HomePage;


// src/pages/HomePage.jsx
// import React, { useState, useMemo } from "react";
// import MainLayout from "../components/MainLayout";
// import "../styles/home.css";

// const HomePage = () => {
//     const [memos] = useState([
//         {
//             id: 1,
//             memorandumTo: "MD & CEO",
//             otherRecipient: "",
//             title: "Review of Quarterly Performance",
//             dateOfMemorandum: "2025-04-10",
//             dateOfMeeting: "2025-04-15",
//             details: "Quarterly business review.",
//             committee: "ALCO",
//             checker: "R. Sharma",
//             remarks: "Urgent discussion required.",
//             referenceNumber: "IDBI Bank / CORP / ALCO / 001 / 2025-26",
//             commonOutwardNumber: "",
//             status: "Pending Approval",
//         },
//         {
//             id: 2,
//             memorandumTo: "CGM",
//             otherRecipient: "",
//             title: "New Product Launch",
//             dateOfMemorandum: "2025-03-18",
//             dateOfMeeting: "2025-03-20",
//             details: "Proposal for new retail product.",
//             committee: "Credit Committee",
//             checker: "A. Patel",
//             remarks: "To be placed in next meeting.",
//             referenceNumber:
//                 "IDBI Bank / RETAIL / Credit Committee / 002 / 2024-25",
//             commonOutwardNumber: "",
//             status: "Draft",
//         },
//     ]);

//     const [activeTab, setActiveTab] = useState("ALL");
//     const [isFiltersCollapsed, setIsFiltersCollapsed] = useState(false);

//     const [filters, setFilters] = useState({
//         memorandumTo: "ALL",
//         committee: "ALL",
//         checker: "ALL",
//         status: "ALL",
//         title: "",
//         referenceNumber: "",
//         dateFrom: "",
//         dateTo: "",
//     });

//     const updateFilter = (field, value) => {
//         setFilters((prev) => ({
//             ...prev,
//             [field]: value,
//         }));
//     };

//     const resetFilters = () => {
//         setFilters({
//             memorandumTo: "ALL",
//             committee: "ALL",
//             checker: "ALL",
//             status: "ALL",
//             title: "",
//             referenceNumber: "",
//             dateFrom: "",
//             dateTo: "",
//         });
//     };

//     // unique dropdown options
//     const getUniqueValues = (field) => {
//         const set = new Set();
//         memos.forEach((m) => m[field] && set.add(m[field]));
//         return Array.from(set);
//     };

//     const memoToOptions = getUniqueValues("memorandumTo");
//     const committeeOptions = getUniqueValues("committee");
//     const checkerOptions = getUniqueValues("checker");
//     const statusOptions = getUniqueValues("status");

//     const filteredMemos = useMemo(() => {
//         return memos.filter((memo) => {
//             const status = memo.status.toLowerCase();

//             if (activeTab === "PENDING" && !status.includes("pending"))
//                 return false;
//             if (activeTab === "DRAFT" && !status.includes("draft")) return false;

//             if (
//                 filters.memorandumTo !== "ALL" &&
//                 memo.memorandumTo !== filters.memorandumTo
//             )
//                 return false;

//             if (
//                 filters.committee !== "ALL" &&
//                 memo.committee !== filters.committee
//             )
//                 return false;

//             if (
//                 filters.checker !== "ALL" &&
//                 memo.checker !== filters.checker
//             )
//                 return false;

//             if (filters.status !== "ALL") {
//                 if (status !== filters.status.toLowerCase()) return false;
//             }

//             if (
//                 filters.title &&
//                 !memo.title.toLowerCase().includes(filters.title.toLowerCase())
//             )
//                 return false;

//             if (
//                 filters.referenceNumber &&
//                 !memo.referenceNumber
//                     .toLowerCase()
//                     .includes(filters.referenceNumber.toLowerCase())
//             )
//                 return false;

//             if (filters.dateFrom && memo.dateOfMemorandum) {
//                 if (memo.dateOfMemorandum < filters.dateFrom) return false;
//             }

//             if (filters.dateTo && memo.dateOfMemorandum) {
//                 if (memo.dateOfMemorandum > filters.dateTo) return false;
//             }

//             return true;
//         });
//     }, [memos, filters, activeTab]);

//     return (
//         <MainLayout>
//             {/* FILTER CARD */}
//             {/* FILTER CARD */}
//             <section className="cm-home-panel cm-filter-card">

//                 {/* Header (only title + RESET + Collapse/Expand) */}
//                 <div className="cm-filter-header">
//                     <div>
//                         <h3 className="cm-filter-title">Filter Memorandums</h3>
//                         <p className="cm-filter-subtitle">
//                             Narrow down by recipient, committee, dates, status and more.
//                         </p>
//                     </div>

//                     {/* Right actions */}
//                     <div className="cm-filter-header-actions">
//                         {!isFiltersCollapsed && (
//                             <button
//                                 type="button"
//                                 className="cm-filter-reset"
//                                 onClick={resetFilters}
//                             >
//                                 Reset
//                             </button>
//                         )}

//                         <button
//                             type="button"
//                             className="cm-filter-collapse-btn"
//                             onClick={() => setIsFiltersCollapsed(prev => !prev)}
//                         >
//                             {isFiltersCollapsed ? "Expand" : "Collapse"}
//                         </button>
//                     </div>
//                 </div>

//                 {/* COLLAPSIBLE GRID */}
//                 {!isFiltersCollapsed && (
//                     <>
//                         <div className="cm-filter-grid">
//                             {/* Row 1 */}
//                             <div className="cm-filter-field">
//                                 <label>Memorandum To</label>
//                                 <select
//                                     value={filters.memorandumTo}
//                                     onChange={(e) =>
//                                         updateFilter("memorandumTo", e.target.value)
//                                     }
//                                 >
//                                     <option value="ALL">All</option>
//                                     {memoToOptions.map((opt) => (
//                                         <option key={opt} value={opt}>
//                                             {opt}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </div>

//                             <div className="cm-filter-field">
//                                 <label>Committee</label>
//                                 <select
//                                     value={filters.committee}
//                                     onChange={(e) =>
//                                         updateFilter("committee", e.target.value)
//                                     }
//                                 >
//                                     <option value="ALL">All</option>
//                                     {committeeOptions.map((opt) => (
//                                         <option key={opt} value={opt}>
//                                             {opt}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </div>

//                             <div className="cm-filter-field">
//                                 <label>Checker</label>
//                                 <select
//                                     value={filters.checker}
//                                     onChange={(e) =>
//                                         updateFilter("checker", e.target.value)
//                                     }
//                                 >
//                                     <option value="ALL">All</option>
//                                     {checkerOptions.map((opt) => (
//                                         <option key={opt} value={opt}>
//                                             {opt}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </div>

//                             {/* Row 2 */}
//                             <div className="cm-filter-field">
//                                 <label>Status</label>
//                                 <select
//                                     value={filters.status}
//                                     onChange={(e) =>
//                                         updateFilter("status", e.target.value)
//                                     }
//                                 >
//                                     <option value="ALL">All</option>
//                                     {statusOptions.map((opt) => (
//                                         <option key={opt} value={opt}>
//                                             {opt}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </div>

//                             <div className="cm-filter-field">
//                                 <label>Title Contains</label>
//                                 <input
//                                     type="text"
//                                     value={filters.title}
//                                     onChange={(e) =>
//                                         updateFilter("title", e.target.value)
//                                     }
//                                     placeholder="Search by title…"
//                                 />
//                             </div>

//                             <div className="cm-filter-field">
//                                 <label>Reference No. Contains</label>
//                                 <input
//                                     type="text"
//                                     value={filters.referenceNumber}
//                                     onChange={(e) =>
//                                         updateFilter("referenceNumber", e.target.value)
//                                     }
//                                     placeholder="Search by reference no…"
//                                 />
//                             </div>

//                             {/* Row 3 */}
//                             <div className="cm-filter-field">
//                                 <label>Date From</label>
//                                 <input
//                                     type="date"
//                                     value={filters.dateFrom}
//                                     onChange={(e) =>
//                                         updateFilter("dateFrom", e.target.value)
//                                     }
//                                 />
//                             </div>

//                             <div className="cm-filter-field">
//                                 <label>Date To</label>
//                                 <input
//                                     type="date"
//                                     value={filters.dateTo}
//                                     onChange={(e) =>
//                                         updateFilter("dateTo", e.target.value)
//                                     }
//                                 />
//                             </div>
//                         </div>

//                         {/* Bottom-right buttons */}
//                         <div className="cm-filter-bottom-actions">
//                             <button className="cm-filter-btn">Search</button>
//                             <button className="cm-filter-btn">Add</button>
//                         </div>
//                     </>
//                 )}

//                 {/* When collapsed – show ONLY expand */}
//                 {isFiltersCollapsed && (
//                     <div className="cm-filter-collapsed-footer">
//                         <button
//                             type="button"
//                             className="cm-filter-expand-only-btn"
//                             onClick={() => setIsFiltersCollapsed(false)}
//                         >
//                             Expand
//                         </button>
//                     </div>
//                 )}
//             </section>

//             {/* TABLE CARD */}
//             <section className="cm-home-panel cm-memo-table-card">
//                 <div className="cm-memo-table-header">
//                     <div className="cm-memo-table-title">Memorandum List</div>

//                     <div className="cm-memo-tabs">
//                         <button
//                             type="button"
//                             className={
//                                 "cm-memo-tab" +
//                                 (activeTab === "ALL"
//                                     ? " cm-memo-tab--active"
//                                     : "")
//                             }
//                             onClick={() => setActiveTab("ALL")}
//                         >
//                             All
//                         </button>
//                         <button
//                             type="button"
//                             className={
//                                 "cm-memo-tab" +
//                                 (activeTab === "PENDING"
//                                     ? " cm-memo-tab--active"
//                                     : "")
//                             }
//                             onClick={() => setActiveTab("PENDING")}
//                         >
//                             Pending
//                         </button>
//                         <button
//                             type="button"
//                             className={
//                                 "cm-memo-tab" +
//                                 (activeTab === "DRAFT"
//                                     ? " cm-memo-tab--active"
//                                     : "")
//                             }
//                             onClick={() => setActiveTab("DRAFT")}
//                         >
//                             Saved As Draft
//                         </button>
//                     </div>
//                 </div>

//                 <div className="cm-memo-table-wrapper">
//                     <table className="cm-memo-table">
//                         <thead>
//                             <tr>
//                                 <th>Memorandum To</th>
//                                 <th>Title</th>
//                                 <th>Committee</th>
//                                 <th>Date</th>
//                                 <th>Checker</th>
//                                 <th>Reference No.</th>
//                                 <th>Status</th>
//                                 <th>Action(s)</th>
//                             </tr>
//                         </thead>

//                         <tbody>
//                             {filteredMemos.length === 0 ? (
//                                 <tr>
//                                     <td colSpan={8} className="cm-memo-empty-row">
//                                         No records match your filters.
//                                     </td>
//                                 </tr>
//                             ) : (
//                                 filteredMemos.map((memo) => (
//                                     <tr key={memo.id}>
//                                         <td>{memo.memorandumTo}</td>
//                                         <td>{memo.title}</td>
//                                         <td>{memo.committee}</td>
//                                         <td>{memo.dateOfMemorandum}</td>
//                                         <td>{memo.checker}</td>
//                                         <td>{memo.referenceNumber}</td>
//                                         <td>{memo.status}</td>
//                                         <td>
//                                             <button className="cm-memo-table-btn">
//                                                 View
//                                             </button>
//                                         </td>
//                                     </tr>
//                                 ))
//                             )}
//                         </tbody>
//                     </table>
//                 </div>
//             </section>
//         </MainLayout>
//     );
// };

// export default HomePage;
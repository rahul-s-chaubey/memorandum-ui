// src/pages/MastersPage.jsx
import React, { useState, useMemo, useEffect } from "react";
import MainLayout from "../components/MainLayout";
import "../styles/master.css";
import axios from "axios";
import api from "../api";
import { getLoggedInUser } from "../utils/auth";


// NOTE: Agar tumhara context-path /memorandum hai to yeh sahi hai.
// Agar context-path nahi hai to isko "http://localhost:8077/api/committees" kar dena.
const API_BASE_URL = "http://localhost:8011/api/committees";
const DEPARTMENT_API_BASE_URL = "http://localhost:8011/api/departments";



// ----- helpers -----
const EMPTY_COMMITTEE = {
    id: null,
    committeeCode: "",
    committeeName: "",
    description: "",
    status: "Active", // Active | Inactive (maps to isActive true/false)
};

const EMPTY_DEPARTMENT = {
    id: null,
    departmentCode: "",
    departmentName: "",
    status: "Active",
};

// ----- Committee Modal -----
const CommitteeModal = ({
    open,
    mode, // "ADD" | "VIEW"
    data,
    onClose,
    onSave,   // for ADD
    onUpdate, // for UPDATE
    onDelete, // for DELETE
}) => {
    const [form, setForm] = useState(EMPTY_COMMITTEE);

    // When modal opens or mode/data change, hydrate form
    useEffect(() => {
        if (!open) return;

        if (mode === "ADD") {
            setForm(EMPTY_COMMITTEE);
        } else {
            setForm(data || EMPTY_COMMITTEE);
        }
    }, [open, mode, data]);

    if (!open) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handlePrimaryClick = () => {
        if (mode === "ADD") {
            onSave && onSave(form);
        } else {
            onUpdate && onUpdate(form);
        }
    };

    const handleDelete = () => {
        onDelete && onDelete(form);
    };

    const canSave =
        form.committeeCode.trim() !== "" &&
        form.committeeName.trim() !== "" &&
        form.status.trim() !== "";

    const primaryLabel = mode === "ADD" ? "Save" : "Update";

    return (
        <div className="cm-master-modal-backdrop">
            <div className="cm-master-modal">
                <header className="cm-master-modal-header">
                    <div>
                        <div className="cm-master-modal-title">
                            {mode === "ADD"
                                ? "Add Committee"
                                : "Committee Details"}
                        </div>
                        <div className="cm-master-modal-subtitle">
                            Manage committee code, name and status.
                        </div>
                    </div>
                    <button
                        type="button"
                        className="cm-master-modal-close"
                        onClick={onClose}
                    >
                        ✕
                    </button>
                </header>

                <div className="cm-master-modal-body">
                    <div className="cm-master-modal-grid">
                        <div className="cm-master-field">
                            <label htmlFor="committeeCode">Committee Code</label>
                            <input
                                id="committeeCode"
                                name="committeeCode"
                                type="text"
                                value={form.committeeCode}
                                onChange={handleChange}
                                placeholder="e.g. ALCO, CC, ITSC"
                            />
                        </div>

                        <div className="cm-master-field">
                            <label htmlFor="committeeName">Committee Name</label>
                            <input
                                id="committeeName"
                                name="committeeName"
                                type="text"
                                value={form.committeeName}
                                onChange={handleChange}
                                placeholder="e.g. Asset Liability Committee"
                            />
                        </div>

                        <div className="cm-master-field">
                            <label htmlFor="status">Status</label>
                            <select
                                id="status"
                                name="status"
                                value={form.status}
                                onChange={handleChange}
                            >
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>

                        <div className="cm-master-field cm-master-field--full">
                            <label htmlFor="description">Description</label>
                            <textarea
                                id="description"
                                name="description"
                                value={form.description || ""}
                                onChange={handleChange}
                                placeholder="Optional notes or description…"
                            />
                        </div>
                    </div>
                </div>

                <footer className="cm-master-modal-footer">
                    {mode === "VIEW" && (
                        <button
                            type="button"
                            className="cm-master-btn cm-master-btn--danger"
                            onClick={handleDelete}
                        >
                            Delete
                        </button>
                    )}

                    <div className="cm-master-modal-footer-right">
                        <button
                            type="button"
                            className="cm-master-btn cm-master-btn--ghost"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="cm-master-btn cm-master-btn--primary"
                            onClick={handlePrimaryClick}
                            disabled={!canSave}
                        >
                            {primaryLabel}
                        </button>
                    </div>
                </footer>
            </div>
        </div>
    );
};

// ----- Department Modal (still local only) -----
const DepartmentModal = ({
    open,
    mode, // "ADD" | "VIEW"
    data,
    onClose,
    onSave,
    onUpdate,
    onDelete,
}) => {
    const [form, setForm] = useState(EMPTY_DEPARTMENT);
    const [isEditing, setIsEditing] = useState(mode === "ADD");

    useEffect(() => {
        if (!open) return;
        if (mode === "ADD") {
            setForm(EMPTY_DEPARTMENT);
            setIsEditing(true);
        } else {
            setForm(data || EMPTY_DEPARTMENT);
            setIsEditing(false);
        }
    }, [open, mode, data]);

    if (!open) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = () => {
        if (mode === "ADD") {
            onSave && onSave(form);
        } else if (isEditing) {
            onUpdate && onUpdate(form);
        } else {
            setIsEditing(true);
        }
    };

    const handleDelete = () => {
        if (form.id && onDelete) {
            onDelete(form.id);
        }
    };

    const canSave =
        form.departmentCode.trim() !== "" &&
        form.departmentName.trim() !== "" &&
        form.status.trim() !== "";

    const primaryLabel =
        mode === "ADD" ? "Save" : isEditing ? "Update" : "Edit";

    return (
        <div className="cm-master-modal-backdrop">
            <div className="cm-master-modal">
                <header className="cm-master-modal-header">
                    <div>
                        <div className="cm-master-modal-title">
                            {mode === "ADD"
                                ? "Add Department"
                                : "Department Details"}
                        </div>
                        <div className="cm-master-modal-subtitle">
                            Maintain department code, name and status.
                        </div>
                    </div>
                    <button
                        type="button"
                        className="cm-master-modal-close"
                        onClick={onClose}
                    >
                        ✕
                    </button>
                </header>

                <div className="cm-master-modal-body">
                    <div className="cm-master-modal-grid">
                        <div className="cm-master-field">
                            <label htmlFor="departmentCode">Department Code</label>
                            <input
                                id="departmentCode"
                                name="departmentCode"
                                type="text"
                                value={form.departmentCode}
                                onChange={handleChange}
                                disabled={!isEditing && mode === "VIEW"}
                                placeholder="e.g. CORP, RETAIL, ITD"
                            />
                        </div>

                        <div className="cm-master-field">
                            <label htmlFor="departmentName">Department Name</label>
                            <input
                                id="departmentName"
                                name="departmentName"
                                type="text"
                                value={form.departmentName}
                                onChange={handleChange}
                                disabled={!isEditing && mode === "VIEW"}
                                placeholder="e.g. Corporate Banking Department"
                            />
                        </div>

                        <div className="cm-master-field">
                            <label htmlFor="status">Status</label>
                            <select
                                id="status"
                                name="status"
                                value={form.status}
                                onChange={handleChange}
                                disabled={!isEditing && mode === "VIEW"}
                            >
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>
                    </div>
                </div>

                <footer className="cm-master-modal-footer">
                    {mode === "VIEW" && (
                        <button
                            type="button"
                            className="cm-master-btn cm-master-btn--danger"
                            onClick={handleDelete}
                        >
                            Delete
                        </button>
                    )}

                    <div className="cm-master-modal-footer-right">
                        <button
                            type="button"
                            className="cm-master-btn cm-master-btn--ghost"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="cm-master-btn cm-master-btn--primary"
                            onClick={handleSave}
                            disabled={!canSave}
                        >
                            {primaryLabel}
                        </button>
                    </div>
                </footer>
            </div>
        </div>
    );
};

// ----- MAIN PAGE -----
const MastersPage = () => {
    const [activeTab, setActiveTab] = useState("COMMITTEE"); // COMMITTEE | DEPARTMENT

    // Committees now come from DB
    const [committees, setCommittees] = useState([]);

    // Departments abhi bhi dummy
    const [departments, setDepartments] = useState([]);


    const [committeeFilters, setCommitteeFilters] = useState({
        code: "",
        name: "",
        status: "ALL",
    });

    const [departmentFilters, setDepartmentFilters] = useState({
        code: "",
        name: "",
        status: "ALL",
    });

    const [showCommitteeModal, setShowCommitteeModal] = useState(false);
    const [committeeModalMode, setCommitteeModalMode] = useState("ADD");
    const [selectedCommittee, setSelectedCommittee] = useState(null);

    const [showDepartmentModal, setShowDepartmentModal] = useState(false);
    const [departmentModalMode, setDepartmentModalMode] = useState("ADD");
    const [selectedDepartment, setSelectedDepartment] = useState(null);

    const [loadingCommittees, setLoadingCommittees] = useState(false);
    const [committeeError, setCommitteeError] = useState("");
    const [loadingDepartments, setLoadingDepartments] = useState(false);
    const [departmentError, setDepartmentError] = useState("");


    // ---- API: fetch committees from /criteria/list ----
    const fetchCommittees = async (applyFilters = false) => {
        try {
            setLoadingCommittees(true);
            setCommitteeError("");

            let payload = null;
            if (applyFilters) {
                const filterPayload = {};

                // Map filters -> SearchFilterDTO fields
                if (committeeFilters.name.trim()) {
                    filterPayload.committeeName =
                        committeeFilters.name.trim();
                }

                // Status (ALL / Active / Inactive)
                if (committeeFilters.status !== "ALL") {
                    // Backend SearchFilterDTO has 'status' (String)
                    filterPayload.status = committeeFilters.status;
                }

                // committeeCode ke liye abhi SearchFilterDTO mein field nahi hai,
                // isliye backend filter nahi kar payega. Jab field add ho,
                // yahan map kar dena.

                payload =
                    Object.keys(filterPayload).length > 0
                        ? filterPayload
                        : null;
            }

            const response = await axios.post(
                `${API_BASE_URL}/criteria/list`,
                payload || {}
            );

            const list = response.data || [];

            // Map backend DTO -> UI row
            const mapped = list.map(item => ({
                id: item.committeeId,
                committeeCode: item.committeeCode || "",
                committeeName: item.committeeName || "",
                description: item.description || "",
                status: item.isActive ? "Active" : "Inactive",
            }));


            setCommittees(mapped);
        } catch (err) {
            console.error("Error fetching committees:", err);
            setCommitteeError("Unable to load committee list.");
        } finally {
            setLoadingCommittees(false);
        }
    };
    const fetchDepartments = async (applyFilters = false) => {
        try {
            setLoadingDepartments(true);
            setDepartmentError("");

            let payload = {};

            if (applyFilters) {
                if (departmentFilters.name.trim()) {
                    payload.departmentName = departmentFilters.name.trim();
                }
                if (departmentFilters.status !== "ALL") {
                    payload.status = departmentFilters.status;
                }
            }

            const response = await axios.post(
                `${DEPARTMENT_API_BASE_URL}/criteria/list`,
                payload
            );

            const list = response.data || [];

            const mapped = list.map(item => ({
                id: item.departmentId,
                departmentCode: item.departmentCode || "",
                departmentName: item.departmentName || "",
                status: item.isActive ? "Active" : "Inactive"
            }));

            setDepartments(mapped);

        } catch (err) {
            console.error("Error fetching departments:", err);
            setDepartmentError("Unable to load department list.");
        } finally {
            setLoadingDepartments(false);
        }
    };

    // initial load
    // useEffect(() => {
    //     fetchCommittees(false);
    // }, []);
    useEffect(() => {
        if (activeTab === "COMMITTEE") fetchCommittees(false);
        if (activeTab === "DEPARTMENT") fetchDepartments(false);
    }, [activeTab]);

    // filtered views
    const filteredCommittees = useMemo(() => {
        return committees.filter((c) => {
            if (
                committeeFilters.code &&
                !c.committeeCode
                    .toLowerCase()
                    .includes(committeeFilters.code.toLowerCase())
            ) {
                return false;
            }
            if (
                committeeFilters.name &&
                !c.committeeName
                    .toLowerCase()
                    .includes(committeeFilters.name.toLowerCase())
            ) {
                return false;
            }
            if (
                committeeFilters.status !== "ALL" &&
                c.status !== committeeFilters.status
            ) {
                return false;
            }
            return true;
        });
    }, [committees, committeeFilters]);

    const filteredDepartments = useMemo(() => {
        return departments.filter((d) => {
            if (
                departmentFilters.code &&
                !d.departmentCode
                    .toLowerCase()
                    .includes(departmentFilters.code.toLowerCase())
            ) {
                return false;
            }
            if (
                departmentFilters.name &&
                !d.departmentName
                    .toLowerCase()
                    .includes(departmentFilters.name.toLowerCase())
            ) {
                return false;
            }
            if (
                departmentFilters.status !== "ALL" &&
                d.status !== departmentFilters.status
            ) {
                return false;
            }
            return true;
        });
    }, [departments, departmentFilters]);

    const [filtersCollapsed, setFiltersCollapsed] = useState(false);

    // ---------------- COMMITTEE handlers (with API) ----------------

    const handleCommitteeAddClick = () => {
        setCommitteeModalMode("ADD");
        setSelectedCommittee(null);
        setShowCommitteeModal(true);
    };

    const handleCommitteeRowClick = (row) => {
        setCommitteeModalMode("VIEW");
        setSelectedCommittee(row);
        setShowCommitteeModal(true);
    };

    // CREATE
    const handleCommitteeSave = async (form) => {
        try {
            const user = getLoggedInUser();
            const payload = {
                committeeName: form.committeeName,
                committeeCode: form.committeeCode,
                description: form.description,
                createdBy: user?.ein,
                isActive: form.status !== "Inactive",
            };

            await axios.post(`${API_BASE_URL}/record`, payload);

            await fetchCommittees(true);
            setShowCommitteeModal(false);
        } catch (err) {
            console.error("Error saving committee:", err);
            alert("Error saving committee");
        }
    };

    // UPDATE
    const handleCommitteeUpdate = async (form) => {
        try {
            const payload = {
                committeeId: form.id,
                committeeName: form.committeeName,
                committeeCode: form.committeeCode,
                description: form.description,
                isActive: form.status !== "Inactive",
                updatedBy: "E000000",
            };

            await axios.post(`${API_BASE_URL}/record/state`, payload);

            await fetchCommittees(true);
            setShowCommitteeModal(false);
        } catch (err) {
            console.error("Error updating committee:", err);
            alert("Error updating committee");
        }
    };

    // DELETE (soft delete: isActive = false)
    const handleCommitteeDelete = async (form) => {
        try {
            const payload = {
                committeeId: form.id,
                committeeName: form.committeeName,
                committeeCode: form.committeeCode,
                description: form.description,
                isActive: form.status !== "Inactive",
                updatedBy: "E000000",
            };


            await axios.post(`${API_BASE_URL}/record/state`, payload);

            await fetchCommittees(true);
            setShowCommitteeModal(false);
        } catch (err) {
            console.error("Error deleting committee:", err);
            alert("Error deleting committee");
        }
    };

    // ---------------- DEPARTMENT handlers (still local) ----------------

    const handleDepartmentAddClick = () => {
        setDepartmentModalMode("ADD");
        setSelectedDepartment(null);
        setShowDepartmentModal(true);
    };

    const handleDepartmentRowClick = (row) => {
        setDepartmentModalMode("VIEW");
        setSelectedDepartment(row);
        setShowDepartmentModal(true);
    };
    const handleDepartmentSave = async (form) => {
        try {
            const user = getLoggedInUser();
            const payload = {
                departmentName: form.departmentName,
                departmentCode: form.departmentCode,
                createdBy: user?.ein,
                isActive: form.status !== "Inactive"
            };


            await axios.post(`${DEPARTMENT_API_BASE_URL}/record`, payload);

            await fetchDepartments(true);
            setShowDepartmentModal(false);

        } catch (err) {
            console.error("Error saving department:", err);
            alert("Error saving department");
        }
    };

    const handleDepartmentUpdate = async (form) => {
        try {
            const user = getLoggedInUser();
            const payload = {
                departmentName: form.departmentName,
                departmentCode: form.departmentCode,
                createdBy: user?.ein,
                isActive: form.status !== "Inactive"
            };


            await axios.post(`${DEPARTMENT_API_BASE_URL}/record/state`, payload);

            await fetchDepartments(true);
            setShowDepartmentModal(false);

        } catch (err) {
            console.error("Error updating department:", err);
            alert("Error updating department");
        }
    };
    const handleDepartmentDelete = async (id) => {
        try {
            const payload = {
                departmentId: id,
                isActive: false,
                updatedBy: "E000000"
            };

            await axios.post(`${DEPARTMENT_API_BASE_URL}/record/state`, payload);

            await fetchDepartments(true);
            setShowDepartmentModal(false);

        } catch (err) {
            console.error("Error deleting department:", err);
            alert("Error deleting department");
        }
    };


    return (
        <MainLayout>
            <section className="cm-home-panel cm-master-card">
                {/* Tabs */}
                <div className="cm-master-tabs-header">
                    <div className="cm-master-tabs">
                        <button
                            type="button"
                            className={
                                "cm-master-tab-btn" +
                                (activeTab === "COMMITTEE"
                                    ? " cm-master-tab-btn--active"
                                    : "")
                            }
                            onClick={() => setActiveTab("COMMITTEE")}
                        >
                            Committee
                        </button>
                        <button
                            type="button"
                            className={
                                "cm-master-tab-btn" +
                                (activeTab === "DEPARTMENT"
                                    ? " cm-master-tab-btn--active"
                                    : "")
                            }
                            onClick={() => setActiveTab("DEPARTMENT")}
                        >
                            Department
                        </button>
                    </div>

                    <button
                        type="button"
                        className="cm-master-collapse-toggle"
                        onClick={() =>
                            setFiltersCollapsed((prev) => !prev)
                        }
                    >
                        {filtersCollapsed ? "Expand" : "Collapse"}
                    </button>
                </div>

                {/* FILTER + TABLE AREA */}
                {!filtersCollapsed && (
                    <>
                        {activeTab === "COMMITTEE" ? (
                            <div className="cm-master-filters">
                                <div className="cm-master-filter-grid">
                                    <div className="cm-master-filter-field">
                                        <label>Committee Code</label>
                                        <input
                                            type="text"
                                            value={committeeFilters.code}
                                            onChange={(e) =>
                                                setCommitteeFilters(
                                                    (prev) => ({
                                                        ...prev,
                                                        code: e.target.value,
                                                    }),
                                                )
                                            }
                                            placeholder="Search by code…"
                                        />
                                    </div>
                                    <div className="cm-master-filter-field">
                                        <label>Committee Name</label>
                                        <input
                                            type="text"
                                            value={committeeFilters.name}
                                            onChange={(e) =>
                                                setCommitteeFilters(
                                                    (prev) => ({
                                                        ...prev,
                                                        name: e.target.value,
                                                    }),
                                                )
                                            }
                                            placeholder="Search by name…"
                                        />
                                    </div>
                                    <div className="cm-master-filter-field">
                                        <label>Status</label>
                                        <select
                                            value={committeeFilters.status}
                                            onChange={(e) =>
                                                setCommitteeFilters(
                                                    (prev) => ({
                                                        ...prev,
                                                        status: e.target.value,
                                                    }),
                                                )
                                            }
                                        >
                                            <option value="ALL">
                                                All
                                            </option>
                                            <option value="Active">
                                                Active
                                            </option>
                                            <option value="Inactive">
                                                Inactive
                                            </option>
                                        </select>
                                    </div>
                                </div>

                                <div className="cm-master-actions-row">
                                    <button
                                        type="button"
                                        className="cm-master-btn cm-master-btn--ghost"
                                        onClick={() =>
                                            setCommitteeFilters({
                                                code: "",
                                                name: "",
                                                status: "ALL",
                                            })
                                        }
                                    >
                                        Reset Filters
                                    </button>
                                    <div className="cm-master-actions-right">
                                        <button
                                            type="button"
                                            className="cm-master-btn cm-master-btn--secondary"
                                            onClick={() =>
                                                fetchCommittees(true)
                                            }
                                        >
                                            Search
                                        </button>
                                        <button
                                            type="button"
                                            className="cm-master-btn cm-master-btn--primary"
                                            onClick={handleCommitteeAddClick}
                                        >
                                            Add Committee
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="cm-master-filters">
                                <div className="cm-master-filter-grid">
                                    <div className="cm-master-filter-field">
                                        <label>Department Code</label>
                                        <input
                                            type="text"
                                            value={departmentFilters.code}
                                            onChange={(e) =>
                                                setDepartmentFilters(
                                                    (prev) => ({
                                                        ...prev,
                                                        code: e.target.value,
                                                    }),
                                                )
                                            }
                                            placeholder="Search by code…"
                                        />
                                    </div>
                                    <div className="cm-master-filter-field">
                                        <label>Department Name</label>
                                        <input
                                            type="text"
                                            value={departmentFilters.name}
                                            onChange={(e) =>
                                                setDepartmentFilters(
                                                    (prev) => ({
                                                        ...prev,
                                                        name: e.target.value,
                                                    }),
                                                )
                                            }
                                            placeholder="Search by name…"
                                        />
                                    </div>
                                    <div className="cm-master-filter-field">
                                        <label>Status</label>
                                        <select
                                            value={departmentFilters.status}
                                            onChange={(e) =>
                                                setDepartmentFilters(
                                                    (prev) => ({
                                                        ...prev,
                                                        status: e.target.value,
                                                    }),
                                                )
                                            }
                                        >
                                            <option value="ALL">
                                                All
                                            </option>
                                            <option value="Active">
                                                Active
                                            </option>
                                            <option value="Inactive">
                                                Inactive
                                            </option>
                                        </select>
                                    </div>
                                </div>

                                <div className="cm-master-actions-row">
                                    <button
                                        type="button"
                                        className="cm-master-btn cm-master-btn--ghost"
                                        onClick={() =>
                                            setDepartmentFilters({
                                                code: "",
                                                name: "",
                                                status: "ALL",
                                            })
                                        }
                                    >
                                        Reset Filters
                                    </button>
                                    <div className="cm-master-actions-right">
                                        <button
                                            type="button"
                                            className="cm-master-btn cm-master-btn--secondary"
                                            //onClick={() => { }}
                                            onClick={() => fetchDepartments(true)}

                                        >
                                            Search
                                        </button>
                                        <button
                                            type="button"
                                            className="cm-master-btn cm-master-btn--primary"
                                            onClick={handleDepartmentAddClick}
                                        >
                                            Add Department
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* TABLE SECTION */}
                <div className="cm-master-table-wrapper">
                    {activeTab === "COMMITTEE" ? (
                        <table className="cm-master-table">
                            <thead>
                                <tr>
                                    <th>Committee Code</th>
                                    <th>Committee Name</th>
                                    <th>Description</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loadingCommittees ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="cm-master-empty-row"
                                        >
                                            Loading committees…
                                        </td>
                                    </tr>
                                ) : committeeError ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="cm-master-empty-row"
                                        >
                                            {committeeError}
                                        </td>
                                    </tr>
                                ) : filteredCommittees.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="cm-master-empty-row"
                                        >
                                            No committee records found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredCommittees.map((c) => (
                                        <tr
                                            key={c.id}
                                            className="cm-master-row"
                                            onClick={() =>
                                                handleCommitteeRowClick(c)
                                            }
                                        >
                                            <td>{c.committeeCode}</td>
                                            <td>{c.committeeName}</td>
                                            <td>{c.description}</td>
                                            <td>{c.status}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    ) : (
                        <table className="cm-master-table">
                            <thead>
                                <tr>
                                    <th>Department Code</th>
                                    <th>Department Name</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredDepartments.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={3}
                                            className="cm-master-empty-row"
                                        >
                                            No department records found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredDepartments.map((d) => (
                                        <tr
                                            key={d.id}
                                            className="cm-master-row"
                                            onClick={() =>
                                                handleDepartmentRowClick(d)
                                            }
                                        >
                                            <td>{d.departmentCode}</td>
                                            <td>{d.departmentName}</td>
                                            <td>{d.status}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </section>

            {/* MODALS */}
            <CommitteeModal
                open={showCommitteeModal}
                mode={committeeModalMode}
                data={selectedCommittee}
                onClose={() => setShowCommitteeModal(false)}
                onSave={handleCommitteeSave}
                onUpdate={handleCommitteeUpdate}
                onDelete={handleCommitteeDelete}
            />

            <DepartmentModal
                open={showDepartmentModal}
                mode={departmentModalMode}
                data={selectedDepartment}
                onClose={() => setShowDepartmentModal(false)}
                onSave={handleDepartmentSave}
                onUpdate={handleDepartmentUpdate}
                onDelete={handleDepartmentDelete}
            />
        </MainLayout>
    );
};

export default MastersPage;
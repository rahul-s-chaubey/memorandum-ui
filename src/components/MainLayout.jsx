// // src/components/MainLayout.jsx
// import React, { useState, useEffect, useRef } from "react";
// import Navbar from "./Navbar";
// import MemorandumModal from "./MemorandumModal";
// import "../styles/home.css";

// const MainLayout = ({ children }) => {
//     const [isMemoOpen, setIsMemoOpen] = useState(false);
//     const [isMemoMinimized, setIsMemoMinimized] = useState(false);
//     const [dockX, setDockX] = useState(24);
//     const [dragging, setDragging] = useState(false);
//     const dragRef = useRef({ startX: 0, startLeft: 24 });

//     // Drag logic for bottom dock chip
//     useEffect(() => {
//         if (!dragging) return;

//         const handleMove = (e) => {
//             const dx = e.clientX - dragRef.current.startX;
//             const newLeft = dragRef.current.startLeft + dx;
//             const min = 8;
//             const max = window.innerWidth - 180; // chip width + padding
//             setDockX(Math.max(min, Math.min(max, newLeft)));
//         };

//         const handleUp = () => {
//             setDragging(false);
//         };

//         window.addEventListener("mousemove", handleMove);
//         window.addEventListener("mouseup", handleUp);

//         return () => {
//             window.removeEventListener("mousemove", handleMove);
//             window.removeEventListener("mouseup", handleUp);
//         };
//     }, [dragging]);

//     const handleDockMouseDown = (e) => {
//         setDragging(true);
//         dragRef.current = {
//             startX: e.clientX,
//             startLeft: dockX,
//         };
//     };

//     return (
//         <div className="cm-home-page">
//             {/* Floating FAB Navbar */}
//             <Navbar
//                 onOpenMemo={() => {
//                     setIsMemoOpen(true);
//                     setIsMemoMinimized(false);
//                 }}
//             />

//             {/* Main content area */}
//             <main className="cm-home-main">{children}</main>

//             {/* Memorandum Modal */}
//             <MemorandumModal
//                 isOpen={isMemoOpen}
//                 onClose={() => {
//                     setIsMemoOpen(false);
//                     setIsMemoMinimized(false);
//                 }}
//                 onMinimize={() => {
//                     setIsMemoOpen(false);
//                     setIsMemoMinimized(true);
//                 }}
//                 onSubmitDraft={(data) => {
//                     console.log("Draft saved (MainLayout):", data);
//                     // future: propagate to context / backend here
//                 }}
//             />

//             {/* Bottom dock chip when minimized */}
//             {isMemoMinimized && !isMemoOpen && (
//                 <div
//                     className="cm-memo-docked"
//                     style={{ left: dockX }}
//                     onMouseDown={handleDockMouseDown}
//                     onClick={() => {
//                         // click se restore; drag ke time ignore
//                         if (!dragging) {
//                             setIsMemoOpen(true);
//                             setIsMemoMinimized(false);
//                         }
//                     }}
//                     role="button"
//                 >
//                     <span className="cm-memo-docked-title">Memo Form</span>
//                     <span className="cm-memo-docked-hint">
//                         Drag · Click to restore
//                     </span>
//                 </div>
//             )}
//         </div>
//     );
// };

// export default MainLayout;

// src/components/MainLayout.jsx
import React, { useState, useEffect, useRef } from "react";
import Navbar from "./Navbar";
import MemorandumModal from "./MemorandumModal";
import "../styles/home.css";

const MainLayout = ({ children }) => {
    const [isMemoOpen, setIsMemoOpen] = useState(false);
    const [isMemoMinimized, setIsMemoMinimized] = useState(false);
    const [dockX, setDockX] = useState(24);
    const [dragging, setDragging] = useState(false);
    const dragRef = useRef({ startX: 0, startLeft: 24 });

    // Drag logic for bottom dock chip
    useEffect(() => {
        if (!dragging) return;

        const handleMove = (e) => {
            const dx = e.clientX - dragRef.current.startX;
            const newLeft = dragRef.current.startLeft + dx;
            const min = 8;
            const max = window.innerWidth - 180; // chip width + padding
            setDockX(Math.max(min, Math.min(max, newLeft)));
        };

        const handleUp = () => {
            setDragging(false);
        };

        window.addEventListener("mousemove", handleMove);
        window.addEventListener("mouseup", handleUp);

        return () => {
            window.removeEventListener("mousemove", handleMove);
            window.removeEventListener("mouseup", handleUp);
        };
    }, [dragging]);

    const handleDockMouseDown = (e) => {
        setDragging(true);
        dragRef.current = {
            startX: e.clientX,
            startLeft: dockX,
        };
    };

    return (
        <div className="cm-home-page">
            {/* Floating FAB Navbar (top-right) */}
            <Navbar
                onOpenMemo={() => {
                    setIsMemoOpen(true);
                    setIsMemoMinimized(false);
                }}
            />

            {/* TOP HEADER – logo + application title */}
            <header className="cm-home-header">
                <div className="cm-home-header-inner">
                    <div className="cm-home-header-left">
                        <img
                            src="/assets/IDBI_Logo.jpg"
                            alt="IDBI Bank"
                            className="cm-home-header-logo"
                        />
                        <div className="cm-home-header-text">

                            <h1 className="cm-home-header-title">
                                Centralized Memorandum Reference Number
                            </h1>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main content area */}
            <main className="cm-home-main">{children}</main>

            {/* Memorandum Modal */}
            <MemorandumModal
                isOpen={isMemoOpen}
                onClose={() => {
                    setIsMemoOpen(false);
                    setIsMemoMinimized(false);
                }}
                onMinimize={() => {
                    setIsMemoOpen(false);
                    setIsMemoMinimized(true);
                }}
                onSubmitDraft={(data) => {
                    console.log("Draft saved (MainLayout):", data);
                    // future: propagate to context / backend here
                }}
            />

            {/* Bottom dock chip when minimized */}
            {isMemoMinimized && !isMemoOpen && (
                <div
                    className="cm-memo-docked"
                    style={{ left: dockX }}
                    onMouseDown={handleDockMouseDown}
                    onClick={() => {
                        // click se restore; drag ke time ignore
                        if (!dragging) {
                            setIsMemoOpen(true);
                            setIsMemoMinimized(false);
                        }
                    }}
                    role="button"
                >
                    <span className="cm-memo-docked-title">Memo Form</span>
                    <span className="cm-memo-docked-hint">
                        Drag · Click to restore
                    </span>
                </div>
            )}
        </div>
    );
};

export default MainLayout;
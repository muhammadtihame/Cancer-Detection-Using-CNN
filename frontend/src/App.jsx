import { useState, useCallback } from 'react';
import axios from 'axios';
import { useDropzone } from 'react-dropzone';

const API_URL = 'http://localhost:8000';

// Icons (inline SVG components)
const Icons = {
    Logo: () => (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
    ),
    Upload: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
    ),
    Worklist: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
    ),
    Patients: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
    ),
    History: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    ),
    Reports: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
    ),
    Settings: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
    ),
    Search: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
    ),
    Moon: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
    ),
    User: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
    ),
    Bell: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
    ),
    ChevronLeft: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
    ),
    ChevronRight: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
    ),
    ZoomIn: () => (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
        </svg>
    ),
    Move: () => (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
        </svg>
    ),
    Ruler: () => (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16M9 3v18M15 3v18" />
        </svg>
    ),
    Brain: () => (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
    ),
    Check: () => (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
    ),
    Alert: () => (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
    ),
    Plus: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
    ),
};

// Header Component
function Header() {
    return (
        <header className="h-14 bg-[var(--bg-secondary)] border-b border-[var(--border)] flex items-center justify-between px-4">
            {/* Left: Logo & Title */}
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-[var(--accent)]">
                    <Icons.Logo />
                    <span className="font-semibold text-lg">AI Chest CT Diagnostic</span>
                </div>
                <div className="h-6 w-px bg-[var(--border)]" />
                <div className="flex items-center gap-4 text-sm">
                    <span className="text-[var(--text-primary)] font-medium">Patient: Smith, Mary</span>
                    <span className="text-[var(--text-muted)]">•</span>
                    <span className="text-[var(--text-secondary)]">DOB: 12/05/1978</span>
                    <span className="text-[var(--text-muted)]">•</span>
                    <span className="text-[var(--text-secondary)]">MRN: 00819702</span>
                </div>
            </div>

            {/* Right: Controls */}
            <div className="flex items-center gap-3">
                <button className="icon-button relative">
                    <Icons.Bell />
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center text-white font-bold">7</span>
                </button>
                <button className="icon-button">
                    <Icons.Search />
                </button>
                <button className="icon-button">
                    <Icons.Moon />
                </button>
                <button className="icon-button">
                    <Icons.User />
                </button>
            </div>
        </header>
    );
}

// Sidebar Component
function Sidebar({ isCollapsed, onToggle, activeTab, onTabChange }) {
    const navItems = [
        { id: 'worklist', icon: <Icons.Worklist />, label: 'Worklist' },
        { id: 'upload', icon: <Icons.Upload />, label: 'Upload New' },
        { id: 'patients', icon: <Icons.Patients />, label: 'Patients' },
        { id: 'history', icon: <Icons.History />, label: 'History' },
        { id: 'reports', icon: <Icons.Reports />, label: 'Reports' },
        { id: 'settings', icon: <Icons.Settings />, label: 'Settings' },
    ];

    return (
        <aside className={`bg-[var(--bg-secondary)] border-r border-[var(--border)] transition-all duration-300 flex flex-col ${isCollapsed ? 'w-16' : 'w-56'}`}>
            <nav className="flex-1 p-2 space-y-1">
                {navItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => onTabChange(item.id)}
                        className={`nav-item w-full ${activeTab === item.id ? 'active' : ''}`}
                        title={isCollapsed ? item.label : undefined}
                    >
                        {item.icon}
                        {!isCollapsed && <span>{item.label}</span>}
                    </button>
                ))}
            </nav>

            <button
                onClick={onToggle}
                className="p-3 border-t border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors flex justify-center"
            >
                {isCollapsed ? <Icons.ChevronRight /> : <Icons.ChevronLeft />}
            </button>
        </aside>
    );
}

// Upload Zone Component
function UploadZone({ onFileAccepted, isLoading }) {
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        accept: {
            'image/jpeg': ['.jpg', '.jpeg'],
            'image/png': ['.png'],
            'image/webp': ['.webp'],
        },
        maxFiles: 1,
        disabled: isLoading,
        onDrop: (acceptedFiles) => {
            if (acceptedFiles.length > 0) {
                onFileAccepted(acceptedFiles[0]);
            }
        },
    });

    return (
        <div
            {...getRootProps()}
            className={`dropzone h-full flex flex-col items-center justify-center rounded-xl cursor-pointer
        ${isDragActive ? 'dropzone-active' : ''}
        ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center gap-4 text-center">
                <div className="w-20 h-20 rounded-2xl bg-[var(--accent)]/20 flex items-center justify-center">
                    <Icons.Plus />
                </div>
                <div>
                    <p className="text-lg font-medium text-[var(--text-primary)]">
                        {isDragActive ? 'Drop CT scan here' : 'Upload CT Scan'}
                    </p>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                        Drag & drop or click to browse
                    </p>
                    <p className="mt-2 text-xs text-[var(--text-muted)]">
                        JPEG, PNG, WebP supported
                    </p>
                </div>
            </div>
        </div>
    );
}

// Viewer Controls
function ViewerControls() {
    const tools = [
        { icon: <Icons.ZoomIn />, label: 'WW/WL' },
        { icon: <Icons.ZoomIn />, label: 'Zoom' },
        { icon: <Icons.Move />, label: 'Pan' },
        { icon: <Icons.Ruler />, label: 'Measure' },
        { icon: <Icons.Brain />, label: 'AI Tools', active: true },
    ];

    return (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 p-2 glass-card">
            {tools.map((tool, idx) => (
                <button key={idx} className={`tool-button ${tool.active ? 'active' : ''}`}>
                    {tool.icon}
                    <span className="text-xs">{tool.label}</span>
                </button>
            ))}
        </div>
    );
}

// Confidence Bar
function ConfidenceBar({ label, value, color = 'accent' }) {
    const colorClasses = {
        accent: 'bg-[var(--accent)]',
        success: 'bg-[var(--success)]',
        warning: 'bg-[var(--warning)]',
        danger: 'bg-[var(--danger)]',
    };

    return (
        <div className="space-y-1">
            <div className="flex justify-between text-xs">
                <span className="text-[var(--text-secondary)]">{label}</span>
                <span className="text-[var(--text-primary)] font-medium">{value.toFixed(1)}%</span>
            </div>
            <div className="confidence-bar-container">
                <div
                    className={`confidence-bar-fill ${colorClasses[color]}`}
                    style={{ width: `${value}%` }}
                />
            </div>
        </div>
    );
}

// AI Insights Panel
function AIInsightsPanel({ result, isLoading }) {
    if (isLoading) {
        return (
            <div className="glass-card p-6 space-y-4">
                <h3 className="font-semibold text-[var(--accent)] flex items-center gap-2">
                    <Icons.Brain />
                    AI Analysis
                </h3>
                <div className="flex flex-col items-center py-8">
                    <div className="spinner" />
                    <p className="mt-4 text-sm text-[var(--text-secondary)] animate-pulse">
                        Analyzing CT scan...
                    </p>
                </div>
            </div>
        );
    }

    if (!result) {
        return (
            <div className="glass-card p-6 space-y-4">
                <h3 className="font-semibold text-[var(--accent)] flex items-center gap-2">
                    <Icons.Brain />
                    AI Insights
                </h3>
                <p className="text-sm text-[var(--text-muted)]">
                    Upload a CT scan to receive AI-powered diagnostic insights.
                </p>
            </div>
        );
    }

    const isNormal = result.diagnosis === 'Normal';
    const urgency = result.confidence > 80 && !isNormal ? 'high' : result.confidence > 50 && !isNormal ? 'medium' : 'low';

    return (
        <div className="glass-card p-6 space-y-5">
            <h3 className="font-semibold text-[var(--accent)] flex items-center gap-2">
                <Icons.Brain />
                AI Insights
            </h3>

            {/* Primary Diagnosis */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <span className="text-sm text-[var(--text-secondary)]">Diagnosis</span>
                    <span className={`badge ${isNormal ? 'badge-success' : 'badge-danger'}`}>
                        {isNormal ? <Icons.Check /> : <Icons.Alert />}
                        {result.diagnosis}
                    </span>
                </div>

                {/* Confidence */}
                <div>
                    <span className="text-sm text-[var(--text-secondary)]">Malignancy Probability</span>
                    <div className="mt-2 flex items-center gap-3">
                        <span className={`text-3xl font-bold ${isNormal ? 'text-[var(--success)]' : 'text-[var(--danger)]'}`}>
                            {isNormal ? (100 - result.confidence).toFixed(0) : result.confidence.toFixed(0)}%
                        </span>
                        {!isNormal && urgency === 'high' && (
                            <span className="badge badge-danger animate-pulse-glow">Urgent</span>
                        )}
                    </div>
                </div>

                {/* Recommendations */}
                <div className="flex flex-wrap gap-2">
                    {!isNormal && (
                        <>
                            <span className="badge badge-warning">Follow-up: 3-6 months</span>
                            <span className="badge badge-info">Biopsy recommended</span>
                        </>
                    )}
                    {isNormal && (
                        <span className="badge badge-success">No immediate action</span>
                    )}
                </div>
            </div>

            {/* All Predictions */}
            {result.all_predictions && (
                <div className="space-y-3 pt-3 border-t border-[var(--border)]">
                    <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider">All Classes</span>
                    {Object.entries(result.all_predictions).map(([label, conf]) => (
                        <ConfidenceBar
                            key={label}
                            label={label}
                            value={conf}
                            color={label === 'Normal' ? 'success' : conf > 50 ? 'danger' : 'accent'}
                        />
                    ))}
                </div>
            )}

            {/* Action Button */}
            <button className="w-full tool-button justify-center mt-2">
                <Icons.Reports />
                Add to Report
            </button>

            {/* Disclaimer */}
            <p className="text-[10px] text-[var(--text-muted)] leading-relaxed">
                ⚠️ AI analysis for informational purposes only. Consult a qualified healthcare provider for diagnosis.
            </p>
        </div>
    );
}

// Thumbnail Strip
function ThumbnailStrip({ images, activeIndex, onSelect }) {
    const placeholders = images.length === 0 ? [1, 2, 3, 4, 5] : [];

    return (
        <div className="bg-[var(--bg-tertiary)] border-t border-[var(--border)] p-3">
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
                <span className="text-xs text-[var(--text-muted)] whitespace-nowrap">Series:</span>
                {placeholders.map((_, idx) => (
                    <div key={idx} className="thumbnail bg-[var(--bg-secondary)] flex items-center justify-center">
                        <span className="text-xs text-[var(--text-muted)]">---</span>
                    </div>
                ))}
                {images.map((img, idx) => (
                    <div
                        key={idx}
                        onClick={() => onSelect(idx)}
                        className={`thumbnail ${idx === activeIndex ? 'active' : ''}`}
                    >
                        <img src={img} alt={`Slice ${idx + 1}`} className="w-full h-full object-cover" />
                    </div>
                ))}
            </div>
        </div>
    );
}

// Main Viewer
function MainViewer({ imagePreview, isLoading }) {
    return (
        <div className="viewer-container flex-1 relative flex items-center justify-center">
            {!imagePreview && !isLoading && (
                <div className="text-center text-[var(--text-muted)]">
                    <p className="text-lg">No image loaded</p>
                    <p className="text-sm mt-1">Upload a CT scan to begin analysis</p>
                </div>
            )}

            {isLoading && (
                <div className="flex flex-col items-center">
                    <div className="spinner" />
                    <p className="mt-4 text-[var(--text-secondary)]">Processing...</p>
                </div>
            )}

            {imagePreview && !isLoading && (
                <>
                    <img
                        src={imagePreview}
                        alt="CT Scan"
                        className="max-h-full max-w-full object-contain"
                    />
                    <ViewerControls />

                    {/* Overlay info */}
                    <div className="absolute top-3 left-3 text-xs text-[var(--text-muted)] space-y-1">
                        <p>WW: 1500 / WL: -500</p>
                        <p>Slice: 128 / 256</p>
                    </div>
                    <div className="absolute top-3 right-3 text-xs text-right text-[var(--text-muted)] space-y-1">
                        <p>Axial View</p>
                        <p>512 x 512</p>
                    </div>
                </>
            )}
        </div>
    );
}

// Main App Component
function App() {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [activeTab, setActiveTab] = useState('upload');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [images, setImages] = useState([]);

    const handleFileAccepted = useCallback(async (file) => {
        setError(null);
        setResult(null);
        setIsLoading(true);

        // Create preview
        const reader = new FileReader();
        reader.onload = (e) => {
            setImagePreview(e.target.result);
            setImages([e.target.result]);
        };
        reader.readAsDataURL(file);

        // Send to API
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await axios.post(`${API_URL}/predict`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setResult(response.data);
        } catch (err) {
            const errorMessage = err.response?.data?.detail || err.message || 'Failed to analyze image';
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    }, []);

    return (
        <div className="h-screen flex flex-col">
            <Header />

            <div className="flex-1 flex overflow-hidden">
                <Sidebar
                    isCollapsed={sidebarCollapsed}
                    onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                />

                <main className="flex-1 flex flex-col overflow-hidden">
                    <div className="flex-1 flex p-4 gap-4 overflow-hidden">
                        {/* Main Viewer Area */}
                        <div className="flex-1 flex flex-col gap-4">
                            {activeTab === 'upload' && !imagePreview ? (
                                <UploadZone onFileAccepted={handleFileAccepted} isLoading={isLoading} />
                            ) : (
                                <MainViewer imagePreview={imagePreview} isLoading={isLoading} />
                            )}
                        </div>

                        {/* Right Panel: AI Insights */}
                        <div className="w-80 flex-shrink-0 overflow-y-auto">
                            <AIInsightsPanel result={result} isLoading={isLoading} />

                            {error && (
                                <div className="mt-4 glass-card p-4 border-l-4 border-[var(--danger)]">
                                    <p className="text-sm text-[var(--danger)]">{error}</p>
                                    <button
                                        onClick={() => { setError(null); setImagePreview(null); setActiveTab('upload'); }}
                                        className="mt-2 text-xs text-[var(--accent)] hover:underline"
                                    >
                                        Try again
                                    </button>
                                </div>
                            )}

                            {result && (
                                <button
                                    onClick={() => { setResult(null); setImagePreview(null); setImages([]); }}
                                    className="mt-4 w-full tool-button justify-center"
                                >
                                    <Icons.Upload />
                                    Analyze New Scan
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Thumbnail Strip */}
                    <ThumbnailStrip
                        images={images}
                        activeIndex={0}
                        onSelect={(idx) => console.log('Selected:', idx)}
                    />
                </main>
            </div>
        </div>
    );
}

export default App;

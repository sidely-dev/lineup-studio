import React from 'react';

export default function TacticalTools({
    overlays = {},
    onToggleOverlay,
    formations = [],
    oppFormation,
    onSelectOppFormation,
    activeTool,
    onSelectTool,
    onClearDrawings,
    drawingCount = 0,
}) {
    const overlayItems = [
        {   key: 'openSpaces', 
            label: '◎ Auto Open Spaces', 
            color: '#f43f5e',
            desc: 'Largest unguarded pockets', 
        },

        {
            key: 'delaunay',
            label: 'Triangles',
            icon: '△',
            color: '#06b6d4',
            desc: 'Passing network',
        },
        {
            key: 'halfSpaces',
            label: 'Half-Spaces',
            icon: '▯',
            color: '#f59e0b',
            desc: 'Inside Vertical Channels',
        },
        {
            key: 'unitLines',
            label: 'Formation Lines',
            icon: '||',
            color: '#10b981',
            desc: 'DEF | MID | ATT',
        },
        {
            key: 'opposition',
            label: 'Opposition XI',
            icon: '⚔',
            color: '#a855f7',
            desc: 'Defending block & press',
        },
        {
            key: 'ball',
            label: 'Match Ball',
            icon: '⚽',
            color: '#f8fafc',
            desc: 'Draggable match ball',
        },
    ];

    const toggleTool = (toolName) => {
        onSelectTool?.(activeTool === toolName ? 'none' : toolName);
    };

    return (
        <div
            style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '20px',
            }}
        >
            {/* Tactical overlays */}
            <section>
                <span className="section-label">Tactical Overlays</span>

                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                    }}
                >
                    {overlayItems.map((item) => {
                        const isActive = Boolean(overlays[item.key]);

                        return (

                            <button
                                key={item.key}
                                type="button"
                                onClick={() => onToggleOverlay?.(item.key)}
                                aria-pressed={isActive}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '10px 12px',
                                    borderRadius: '10px',
                                    border: isActive
                                        ? `1px solid ${item.color}`
                                        : '1px solid #334155',
                                    backgroundColor: isActive
                                        ? 'rgba(15, 23, 42, 0.85)'
                                        : '#0f172a',
                                    color: '#f8fafc',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                    transition: 'all 0.18s ease',
                                }}
                            >
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                    }}
                                >
                                    <span
                                        style={{
                                            width: '28px',
                                            height: '28px',
                                            borderRadius: '7px',
                                            backgroundColor: isActive
                                                ? item.color
                                                : '#1e293b',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: 'bold',
                                            fontSize: '14px',
                                        }}
                                    >
                                        {item.icon}
                                    </span>

                                    <div>
                                        <div
                                            style={{
                                                fontSize: '13px',
                                                fontWeight: '600',
                                            }}
                                        >
                                            {item.label}
                                        </div>
                                        <div
                                            style={{
                                                fontSize: '11px',
                                                color: '#94a3b8',
                                            }}
                                        >
                                            {item.desc}
                                        </div>
                                    </div>
                                </div>

                                <span
                                    style={{
                                        fontSize: '10px',
                                        fontWeight: '700',
                                        padding: '3px 7px',
                                        borderRadius: '99px',
                                        backgroundColor: isActive
                                            ? item.color
                                            : '#1e293b',
                                        color: isActive
                                            ? '#0f172a'
                                            : '#64748b',
                                    }}
                                >
                                    {isActive ? 'ON' : 'OFF'}
                                </span>
                            </button>

                        );
                    })}
                </div>
            </section>

            {/* Opposition formation selector */}
            {overlays.opposition && (
                <section
                    style={{
                        marginTop: '10px',
                        padding: '10px',
                        borderRadius: '10px',
                        backgroundColor: '#0f172a',
                        border: '1px solid #1d4ed8',
                    }}
                >
                    <span
                        className="section-label"
                        style={{
                            color: '#60a5fa',
                            marginBottom: '6px',
                        }}
                    >
                        Opposition Shape
                    </span>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(3, 1fr)',
                            gap: '6px',
                        }}
                    >
                        {formations.map((formation) => {
                            const isSelected = oppFormation === formation;

                            return (
                                <button
                                    key={formation}
                                    type="button"
                                    onClick={() =>
                                        onSelectOppFormation?.(formation)
                                    }
                                    aria-pressed={isSelected}
                                    style={{
                                        padding: '6px',
                                        borderRadius: '6px',
                                        border: 'none',
                                        backgroundColor: isSelected
                                            ? '#3b82f6'
                                            : '#1e293b',
                                        color: isSelected
                                            ? '#ffffff'
                                            : '#94a3b8',
                                        fontSize: '12px',
                                        fontWeight: '700',
                                        cursor: 'pointer',
                                    }}
                                >
                                    {formation}
                                </button>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Drawing and space-highlight tools */}
            <section>
                <span className="section-label">
                    Drawings &amp; Space Pockets
                </span>

                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                    }}
                >
                    <button
                        type="button"
                        onClick={() => toggleTool('pass')}
                        aria-pressed={activeTool === 'pass'}
                        style={{
                            width: '100%',
                            padding: '10px 12px',
                            borderRadius: '10px',
                            border:
                                activeTool === 'pass'
                                    ? '1px solid #ef4444'
                                    : '1px solid #334155',
                            backgroundColor:
                                activeTool === 'pass'
                                    ? 'rgba(239, 68, 68, 0.18)'
                                    : '#0f172a',
                            color:
                                activeTool === 'pass'
                                    ? '#fca5a5'
                                    : '#f8fafc',
                            fontWeight: '600',
                            fontSize: '13px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                        }}
                    >
                        <span>↗</span>
                        <span>
                            {activeTool === 'pass'
                                ? 'Active: Drag Arrow on Pitch'
                                : 'Line-Breaking Pass'}
                        </span>
                    </button>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '8px',
                        }}
                    >
                        <button
                            type="button"
                            onClick={() => toggleTool('zoneRed')}
                            aria-pressed={activeTool === 'zoneRed'}
                            style={{
                                padding: '10px 8px',
                                borderRadius: '10px',
                                border:
                                    activeTool === 'zoneRed'
                                        ? '1px dashed #ef4444'
                                        : '1px solid #334155',
                                backgroundColor:
                                    activeTool === 'zoneRed'
                                        ? 'rgba(239, 68, 68, 0.18)'
                                        : '#0f172a',
                                color:
                                    activeTool === 'zoneRed'
                                        ? '#fca5a5'
                                        : '#e2e8f0',
                                fontWeight: '600',
                                fontSize: '12px',
                                cursor: 'pointer',
                            }}
                        >
                            ◌ Red Space
                        </button>

                        <button
                            type="button"
                            onClick={() => toggleTool('zoneYellow')}
                            aria-pressed={activeTool === 'zoneYellow'}
                            style={{
                                padding: '10px 8px',
                                borderRadius: '10px',
                                border:
                                    activeTool === 'zoneYellow'
                                        ? '1px dashed #facc15'
                                        : '1px solid #334155',
                                backgroundColor:
                                    activeTool === 'zoneYellow'
                                        ? 'rgba(250, 204, 21, 0.18)'
                                        : '#0f172a',
                                color:
                                    activeTool === 'zoneYellow'
                                        ? '#fef08a'
                                        : '#e2e8f0',
                                fontWeight: '600',
                                fontSize: '12px',
                                cursor: 'pointer',
                            }}
                        >
                            ◌ Yellow Space
                        </button>
                    </div>

                    {drawingCount > 0 && (
                        <button
                            type="button"
                            onClick={onClearDrawings}
                            style={{
                                width: '100%',
                                padding: '8px 12px',
                                borderRadius: '8px',
                                border: '1px solid #475569',
                                backgroundColor: 'transparent',
                                color: '#94a3b8',
                                fontSize: '12px',
                                fontWeight: '600',
                                cursor: 'pointer',
                            }}
                        >
                            Clear All Drawings ({drawingCount})
                        </button>
                    )}
                </div>
            </section>
        </div>
    );
}

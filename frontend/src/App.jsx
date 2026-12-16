import React, { useState, useRef, useEffect } from 'react';
import Pitch from './components/Pitch.jsx';
import PlayerToken from './components/PlayerToken.jsx';
import FormationSelector  from './components/FormationSelector.jsx';
import TacticalTools from './components/TacticalTools.jsx';
import PlayerInspector from './components/PlayerInspector.jsx';
import { exportPitchAsPng } from './utils/exportImage.js';

import ReplayBar from './components/ReplayBar.jsx';
import { KIT_PRESETS } from './data/kits.js';
import {  calculateDelaunayTriangles, findOpenSpace } from './utils/geometry.js';
import { FORMATIONS } from './data/formations.js';
import './index.css';



//Staring XI From Left to Right
const baseSquad = [
    { id:1, number: 1, name: 'Alisson', x: 90, y: 340, color:'#fcb02d'}, //GK
    { id:2, number: 2, name: 'Walker', x: 260, y: 110 }, //RB
    { id:3, number: 3, name: 'Van Dijk', x: 230, y: 260 }, //CB
    { id:4, number: 4, name: 'Senesi', x: 230, y: 420 }, //CB
    { id:5, number: 5, name: 'Robertson', x: 260, y: 570 }, //LB
    { id:6, number: 6, name: 'Tonali', x: 430, y: 340 }, //CDM
    { id:7, number: 8, name: 'Fernades', x: 560, y: 200 }, //CM
    { id:8, number: 10, name: 'Maddison', x: 560, y: 480 }, //CM
    { id:9, number: 17, name: 'Rodrigo', x: 800, y: 130 }, //RW
    { id:10, number: 9, name: 'Halaand', x: 860, y: 340 }, //ST
    { id:11, number: 7, name: 'Mbappe', x: 800, y: 550 }, //LW
    
];

const oppositionBaseSquad = [
  { id: 101, number: 1, name: 'Courtois', color: '#7c3aed' }, // Opp GK
  { id: 102, number: 2, name: 'Carvajal', color: '#2563eb' },
  { id: 103, number: 4, name: 'Rudiger', color: '#2563eb' },
  { id: 104, number: 3, name: 'Militao', color: '#2563eb' },
  { id: 105, number: 23, name: 'Mendy', color: '#2563eb' },
  { id: 106, number: 8, name: 'Valverde', color: '#2563eb' },
  { id: 107, number: 14, name: 'Tchouameni', color: '#2563eb' },
  { id: 108, number: 5, name: 'Bellingham', color: '#2563eb' },
  { id: 109, number: 11, name: 'Rodrygo', color: '#2563eb' },
  { id: 110, number: 9, name: 'Endrick', color: '#2563eb' },
  { id: 111, number: 7, name: 'Vini Jr', color: '#2563eb' },
];


//Function that attaches formation coordinates to all players
function applyFormation(squad, formationName, isAway = false){
    const positions = FORMATIONS[formationName];

    if(!positions){
        console.warn(`Formation "${formationName}" not found in Formations`);
        return squad; // Keep existing players instead of returning null/undefined
    }

    return squad.map((player, index) => ({
        ...player, 
        x: isAway ?  1050 - positions[index].x : positions[index].x,
        y: isAway ? 680 - positions[index].y : positions[index].y,
    }));

}


// Smoothly blends coordinates between two captured keyFrames (t goes from 0.0 to 1.0)
function lerp(start, end, t) {
  return start + (end - start) * t;
}


export default function App(){
    const [selectedFormation, setSelectedFormation] = useState('4-3-3');
    const [players, setPlayers] = useState(() => applyFormation(baseSquad, '4-3-3'));
    const [draggedPlayerID, setDraggedPlayerID] = useState(null);
    const svgRef = useRef(null);
    const [oppFormation, setOppFomration] = useState('4-4-2');
    const [oppPlayers, setOppPlayers] = useState(() => applyFormation(oppositionBaseSquad, '4-4-2', true));
    const [homeKits, setHomeKits] =useState(KIT_PRESETS[0]);
    const [oppKits, setOppKits] = useState(KIT_PRESETS[1]);
    const gkKits = KIT_PRESETS.find((k) => k.id === 'gk-volt');
    const [selectedPlayerId, setSelectedPlayerId] = useState(null);

    //Tactical Overlays Toggles
    const [overlays, setOverlays] = useState({
        delaunay: false,
        halfSpaces: false,
        unitLines: false,
        openSpaces: false,
        opposition: false,
        ball: true,
    });

    //LINE BREAKING PASS ARROW STATE
    const [passArrows, setPassArrows] = useState([]);
    const [draftArrow, setDraftArrow] = useState(null);

    //Active drawing tool
    const [activeTool, setActiveTool] = useState('none');

    //Dashed Space Highlights
    const [spaceZones, setSpaceZones] = useState([]);
    const [draftZone, setDraftZone] = useState(null);

    //Draggable Ball
    const [ballPosition, setBallPosition] = useState({x: 525, y: 340});
    const [isDraggingBall, setIsDraggingBall] = useState(false);

    // Tactical Replay Studio State
    const [keyFrames, setkeyFrames] = useState([]);
    const [currentTime, setCurrentTime] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [playDirection, setPlayDirection] = useState(1); // 1 = forward, -1 = rewind
    const [playBackSpeed, setplayBackSpeed] = useState(1);

    // Updates players, opposition, and ball positions for any decimal timestamp
    function applyFrameAtTime(timeVal, framesList) {
    if (!framesList || framesList.length === 0) return;

    const maxIdx = framesList.length - 1;
    const clamped = Math.max(0, Math.min(maxIdx, timeVal));
    const idxA = Math.floor(clamped);
    const idxB = Math.min(maxIdx, idxA + 1);
    const t = clamped - idxA;

    const frameA = framesList[idxA];
    const frameB = framesList[idxB];

    setPlayers((prev) =>
        prev.map((p, i) => ({
        ...p,
        x: lerp(frameA.players[i].x, frameB.players[i].x, t),
        y: lerp(frameA.players[i].y, frameB.players[i].y, t),
        }))
    );

    setOppPlayers((prev) =>
        prev.map((p, i) => ({
        ...p,
        x: lerp(frameA.oppPlayers[i].x, frameB.oppPlayers[i].x, t),
        y: lerp(frameA.oppPlayers[i].y, frameB.oppPlayers[i].y, t),
        }))
    );

    setBallPosition({
        x: lerp(frameA.ball.x, frameB.ball.x, t),
        y: lerp(frameA.ball.y, frameB.ball.y, t),
    });
    }

    // 60fps Playback & Rewind Animation Loop
    useEffect(() => {
    if (!isPlaying || keyFrames.length < 2) return;

    let animationFrameId;
    let lastTimestamp = performance.now();

    const tick = (now) => {
        const deltaSeconds = (now - lastTimestamp) / 1000;
        lastTimestamp = now;

        setCurrentTime((prevTime) => {
        const nextTime = prevTime + deltaSeconds * playBackSpeed * playDirection;
        const maxTime = keyFrames.length - 1;

        if (playDirection === 1 && nextTime >= maxTime) {
            setIsPlaying(false);
            applyFrameAtTime(maxTime, keyFrames);
            return maxTime;
        }
        if (playDirection === -1 && nextTime <= 0) {
            setIsPlaying(false);
            applyFrameAtTime(0, keyFrames);
            return 0;
        }

        applyFrameAtTime(nextTime, keyFrames);
        return nextTime;
        });

        animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrameId);
    }, [isPlaying, playBackSpeed, playDirection, keyFrames]);



    function toggleOverlay(key){
        setOverlays((prev) => ({...prev, [key]: !prev[key]}));

    }

    function handleOppFormationChange(newFormation){
        setOppFomration(newFormation);
        setOppPlayers((prev) => applyFormation( prev || oppositionBaseSquad, newFormation, true));
    }

    //Switch Formation & Reset Players to new Formation coordinates
    function handleFormationChange(newFormation){
        setSelectedFormation(newFormation);
        setPlayers((prevPlayers) => {
            const safeSquad = prevPlayers || baseSquad;
            return applyFormation(safeSquad, newFormation);
        });
        
    }

    function handleUpdatePlayer(id, updates){
        if(id >=100){
            setOppPlayers((prev) => prev.map((p) => (p.id === id ? {...p, ...updates } : p)));
        }else{
            setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
        }

        

    }

    //Convert Screen Cursor Coordinates into Svg Coordinates
    function getPitchCoordinate(e){
        const svg = svgRef.current;
        const point = svg.createSVGPoint();
        point.x = e.clientX;
        point.y = e.clientY;
        const svgPoint = point.matrixTransform(svg.getScreenCTM().inverse());

        //To keep players inside the white lines
        const stuckX = Math.max(35, Math.min(1015, svgPoint.x));
        const stuckY = Math.max(35, Math.min(645, svgPoint.y));

        return{x: stuckX, y: stuckY};
    }

    

    function handlePointerUp(){
        setDraggedPlayerID(null);
        setIsDraggingBall(false);

        if(draftArrow !== null){
            //Only save arrow if dragged aleast 20 UNITS.
            const distance = Math.hypot(draftArrow.x2 - draftArrow.x1, draftArrow.y2 -draftArrow.y1);

            if(distance > 20){
                setPassArrows((prev) => [...prev ,{ ...draftArrow, id: Date.now()}])
            }
        }
        if(draftZone !== null){
            if( draftZone.r >= 20){
                setSpaceZones((prev) => [...(prev || []), { ...draftZone, id: Date.now() }]);
            }
        }
        setDraftArrow(null);
        setDraftZone(null); 
    }

    //CALCULATE DELAUNCY TRIANGLE FOR OUTFIELD PLAYERS (GOALKEEPER IS INDEX 0)
    const outFieldPlayer = players.slice(1);
    const triangles = overlays.delaunay ? calculateDelaunayTriangles(outFieldPlayer) :  [];


    //CALCUALATE TACTICAL FROM PLAYER POSITIONS
    // Safely split formation string (fallback to if anything unexpected happens)
    function getUnitLines(squad, formationStr, palette){
        const counts = String(formationStr || '4-3-3')
        .split('-')
        .map(Number)
        .filter((n) => n > 0);

        let cursor = 1; // Skip goalkeeper at index 0
        return counts.map((count, idx) => {
        const group = (squad || []).slice(cursor, cursor + count);
        cursor += count;

        const sortedGroup = [...group].sort((a, b) => a.y - b.y);
        const points = sortedGroup.map((p) => `${p.x},${p.y}`).join(' ');
        const labels = ['DEFENSIVE LINE', 'MIDFIELD LINE', 'ATTACKING LINE'];

        return {
        label: labels[idx] || `LINE ${idx + 1}`,
        points,
        color: palette[idx] || '#ffffff',
        topPlayer: sortedGroup[0] || null,
        };
        });
    }
    // Home team chains (Green / Cyan / Amber)
    const homeUnitLines = getUnitLines(players, selectedFormation, [
    '#69f0ae',
    '#40c4ff',
    '#ffab40',
    ]);

    // Opposition team chains (Rose / Violet / Coral)
    const oppUnitLines = overlays.opposition
    ? getUnitLines(oppPlayers, oppFormation, ['#fb7185', '#c084fc', '#f97316'])
    : [];

    // Auto-detect top 3 open spaces (analyzes opposition block when active, else home shape)
    const spaceTargetPlayers = overlays.opposition
    ? oppPlayers.slice(1)
    : players.slice(1);
    const openSpaces = overlays.openSpaces
    ? findOpenSpace(spaceTargetPlayers, 3)
    : [];
 
    const parsedCounts = String(selectedFormation || '4-3-3')
        .split('-')
        .map(Number)
        .filter((n) => n > 0);

    const unitCounts = selectedFormation.split('-').map(Number);
    const defEnd = 1 + unitCounts[0];
    const midEnd = defEnd + unitCounts[1];

    const defensePlayers = players.slice(1, defEnd);
    const midfieldPlayers = players.slice(defEnd, midEnd);
    const attackPlayers = players.slice(midEnd);

    let cursor = 1; // Skip goalkeeper at index 0
    const unitLinesData = unitCounts.map((count, idx) => {
    const group = (players || []).slice(cursor, cursor + count);
    cursor += count;

    const rawAvg =
        group.length > 0
        ? group.reduce((sum, p) => sum + p.x, 0) / group.length : 0;

    // Guarantee x is always a finite number (never Infinity or NaN)
    const safeX = Number.isFinite(rawAvg) ? rawAvg : 525;

    const sortedGroup = [...group].sort((a, b) => a.y - b.y);

    const points = sortedGroup.map((p) => `${p.x},${p.y}`).join(' ');

    const labels = ['DEFENSIVE LINE', 'MIDFIELD LINE', 'ATTACKING LINE'];

    const colors = ['#69f0ae', '#40c4ff', '#ffab40'];

    return {
        label: labels[idx] || `LINE ${idx + 1}`,
        x: safeX,
        points, 
        color: colors[idx]  || '#ffffff',
        topPlayer: sortedGroup[0] || null,
    };
    });


    const selectedPlayer =
            players.find((p) => p.id === selectedPlayerId) ||
            oppPlayers.find((p) => p.id === selectedPlayerId) ||
            null;

    //HANDLE CLICKING ON THE PITCH GRASS
    function handlePitchPointerDown(e){
        if(activeTool === 'none') return;
        const coords = getPitchCoordinate(e);
        if(activeTool === 'pass'){
            setDraftArrow({ x1: coords.x, y1: coords.y, x2: coords.x, y2: coords.y});
        }else if(activeTool === 'zoneRed' || activeTool === 'zoneYellow'){
            const color = activeTool === 'zoneRed' ? '#ef4444' : '#facc15';
            setDraftZone({ cx: coords.x, cy: coords.y, r: 10, color})
        }
        

    }

    function handlePointerMove(e){
        const coords = getPitchCoordinate(e);

        //Dragging MAtch Ball
        if(isDraggingBall){
            setBallPosition({ x: coords.x, y: coords.y});
            return;
        }

        //Update Dragged Player Position
        if(draggedPlayerID !== null){
            if(draggedPlayerID >= 100){
                setOppPlayers((prev) => 
                    prev.map((p) => (p.id === draggedPlayerID ? { ...p, x: coords.x, y: coords.y } : p))
                );
                
            }else{
                setPlayers((prev) => 
                    prev.map((p) => (p.id === draggedPlayerID ? { ...p, x: coords.x, y:coords.y} : p))
                );
            }
            
            return;
        }

        //Update Pass Arrow Endpoint
        if(draftArrow !== null){
            setDraftArrow((prev) => ({ ...prev, x2: coords.x, y2: coords.y }));
        }

        //Resizing Draft Zone
        if(draftZone !== null){
            const radius = Math.hypot(coords.x - draftZone.cx, coords.y - draftZone.cy);
            setDraftZone((prev) => ({ ...prev, r: Math.max(15, radius) }));
        }

    }

    function handleCaptureFrame() {
    const snapshot = {
        players: players.map((p) => ({ x: p.x, y: p.y })),
        oppPlayers: oppPlayers.map((p) => ({ x: p.x, y: p.y })),
        ball: { x: ballPosition.x, y: ballPosition.y },
    };
    setkeyFrames((prev) => {
        const updated = [...prev, snapshot];
        setCurrentTime(updated.length - 1);
        return updated;
    });
    }

    function handleTogglePlay() {
    if (currentTime >= keyFrames.length - 1) {
        setCurrentTime(0);
        applyFrameAtTime(0, keyFrames);
    }
    setPlayDirection(1);
    setIsPlaying((prev) => !prev);
    }

    function handleRewind() {
    if (currentTime <= 0) {
        const end = keyFrames.length - 1;
        setCurrentTime(end);
        applyFrameAtTime(end, keyFrames);
    }
    setPlayDirection(-1);
    setIsPlaying(true);
    }

    function handleScrub(newTime) {
    setIsPlaying(false);
    setCurrentTime(newTime);
    applyFrameAtTime(newTime, keyFrames);
    }


return (
    <div className="studio-shell">
        {/* 1. TOP STUDIO HEADER BAR */}
        <header
            className="bento-card"
            style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', padding: '14px 20px',
            }}
        >

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                    style={{
                        width: '34px', height: '34px', borderRadius: '8px', backgroundColor: '#10b981', color: '#062c1e', fontWeight: '900',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px',
                    }}
                >
                    LS
                </div>

                <div>
                    <h1 style={{ fontSize: '17px', fontWeight: '700', letterSpacing: '-0.01em' }}>
                        LineUP Studio
                    </h1>
                    <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                        Interactive Tactical Board & Spatial Analysis
                    </p>
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span
                    style={{
                        padding: '6px 12px', borderRadius: '99px', backgroundColor: '#0f172a', border: '1px solid #334155',
                        fontSize: '12px', fontWeight: '600', color: '#10b981',
                    }}
                >
                    Active Shape: {selectedFormation}
                </span>
                <button
                    type="button"
                    onClick={() =>
                        exportPitchAsPng(svgRef.current, `lineup-${selectedFormation}.png`)
                    }
                    style={{
                        padding: '7px 14px',
                        borderRadius: '8px',
                        border: '1px solid #10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.15)',
                        color: '#34d399',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                    }}
                    >
                    ↓ Export PNG
                    </button>

                <button
                    type="button"
                    onClick={() => {setBallPosition({ x: 525, y: 340 }); handleFormationChange(selectedFormation); handleOppFormationChange(oppFormation);}}
                    style={{
                        padding: '7px 14px', borderRadius: '8px', border: '1px solid #334155', backgroundColor: '#0f172a',
                        color: '#e2e8f0', fontSize: '12px', fontWeight: '600', cursor: 'pointer',
                    }}
                >
                    ↺ Reset Positions
                </button>
            </div>
        </header>

        {/* 2. MAIN BENTO WORKSPACE */}
        <main className="bento-workspace">

            {/* LEFT CARD: TACTICAL PITCH */}
            <section className="bento-card" style={{ padding: '16px' }}>
                <div
                    style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px',
                    }}
                >
                    <span className="section-label" style={{ marginBottom: 0 }}>
                        Tactical Pitch View
                    </span>


                </div>

                <Pitch
                    svgRef={svgRef}
                    onPointerDown={handlePitchPointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                >
                    {/* SVG ARROWHEAD */}
                    <defs>
                        <marker
                            id="pass-arrowhead" markerWidth="10" markerHeight="7" refX="8" refY="3.5" orient="auto"
                        >
                            <polygon
                                points="0 0, 10 3.5, 0 7" fill="#ff5252"
                            />
                        </marker>
                    </defs>

                    {/* 1. HALF-SPACES OVERLAY */}
                    {overlays.halfSpaces && (
                        <g pointerEvents="none">
                            <rect
                                x="25" y="138.5" width="1000" height="110" fill="rgba(255, 202, 40, 0.16)" stroke="rgba(255, 202, 40, 0.5)"
                                strokeDasharray="6 4"
                            />

                            <text
                                x="40" y="160" fill="#ffca28" fontSize="12" fontWeight="bold" opacity="0.85"
                            >
                                LEFT HALF-SPACE
                            </text>

                            <rect
                                x="25" y="431.5" width="1000" height="110" fill="rgba(255, 202, 40, 0.16)" stroke="rgba(255, 202, 40, 0.5)"
                                strokeDasharray="6 4"
                            />

                            <text
                                x="40" y="530" fill="#ffca28" fontSize="12" fontWeight="bold" opacity="0.85"
                            >
                                RIGHT HALF-SPACE
                            </text>
                        </g>
                    )}


                    {/* 3. FORMATION UNIT LINES */}
                    {overlays.unitLines && (
                    <g pointerEvents="none">
                        {[...homeUnitLines, ...oppUnitLines].map((unit, idx) => (
                        <g key={`${unit.label}-${idx}`}>
                            <polyline
                            points={unit.points}
                            fill="none"
                            stroke={unit.color}
                            strokeWidth="6"
                            strokeOpacity="0.25"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            />
                            <polyline
                            points={unit.points}
                            fill="none"
                            stroke={unit.color}
                            strokeWidth="3"
                            strokeDasharray="8 5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            />
                            {unit.topPlayer && (
                            <text
                                x={unit.topPlayer.x}
                                y={unit.topPlayer.y - 32}
                                textAnchor="middle"
                                fill={unit.color}
                                fontSize="11"
                                fontWeight="bold"
                                letterSpacing="0.8"
                            >
                                {unit.label}
                            </text>
                            )}
                        </g>
                        ))}
                    </g>
                    )}

                    {/* 4C. AUTOMATIC OPEN-SPACE DETECTION POCKETS */}
                    {overlays.openSpaces && (
                    <g pointerEvents="none">
                        {openSpaces.map((space, idx) => {
                        // Cap visual ring radius so it highlights the pocket cleanly
                        const displayRadius = Math.min(space.r * 0.65, 78);
                        return (
                            <g key={idx}>
                            {/* Outer dashed tactical radar zone */}
                            <circle
                                cx={space.x}
                                cy={space.y}
                                r={displayRadius}
                                fill="rgba(244, 63, 94, 0.16)"
                                stroke="#fb7185"
                                strokeWidth="2.5"
                                strokeDasharray="6 4"
                            />
                            {/* Inner target bullseye */}
                            <circle
                                cx={space.x}
                                cy={space.y}
                                r="6"
                                fill="#fb7185"
                                stroke="#ffffff"
                                strokeWidth="2"
                            />
                            {/* Space ranking badge */}
                            <text
                                x={space.x}
                                y={space.y - displayRadius - 8}
                                textAnchor="middle"
                                fill="#fda4af"
                                fontSize="11"
                                fontWeight="bold"
                                letterSpacing="0.6"
                            >
                                SPACE #{idx + 1}
                            </text>
                            </g>
                        );
                        })}
                    </g>
                    )}
                    {/* 4. DELAUNAY TRIANGULATION */}
                    {overlays.delaunay && (
                        <g pointerEvents="none">
                            {(triangles || []).map((tri, idx) => (
                                <polygon
                                    key={idx}
                                    points={`${tri[0].x},${tri[0].y} ${tri[1].x},${tri[1].y} ${tri[2].x},${tri[2].y}`}
                                    fill="rgba(0, 229, 255, 0.1)"
                                    stroke="#00e5ff"
                                    strokeWidth="2"
                                />
                            ))}
                        </g>
                    )}

                    {/* 4B. DASHED SPACE HIGHLIGHT CIRCLES */}
                    <g pointerEvents="none">
                        {(spaceZones || []).map((zone) => (
                            <circle
                                key={zone.id}
                                cx={zone.cx}
                                cy={zone.cy}
                                r={zone.r}
                                fill={zone.color === '#ef4444' ? 'rgba(239, 68, 68, 0.14)' : 'rgba(250, 204, 21, 0.14)'}
                                stroke={zone.color}
                                strokeWidth="3"
                                strokeDasharray="8 6"
                            />
                        ))}
                        {draftZone && (
                            <circle
                                cx={draftZone.cx}
                                cy={draftZone.cy}
                                r={draftZone.r}
                                fill={draftZone.color === '#ef4444' ? 'rgba(239, 68, 68, 0.18)' : 'rgba(250, 204, 21, 0.18)'}
                                stroke={draftZone.color}
                                strokeWidth="3"
                                strokeDasharray="8 6"
                            />
                        )}
                    </g>

                    {/* 5. PASS ARROWS */}
                    <g pointerEvents="none">
                        {(passArrows || []).map((arrow) => (
                            <line
                                key={arrow.id}
                                x1={arrow.x1}
                                y1={arrow.y1}
                                x2={arrow.x2}
                                y2={arrow.y2}
                                stroke="#ff5252"
                                strokeWidth="4"
                                strokeDasharray="8 4"
                                markerEnd="url(#pass-arrowhead)"
                            />
                        ))}

                        {draftArrow && (
                            <line
                                x1={draftArrow.x1}
                                y1={draftArrow.y1}
                                x2={draftArrow.x2}
                                y2={draftArrow.y2}
                                stroke="#ff8a80"
                                strokeWidth="4"
                                strokeDasharray="6 4"
                                markerEnd="url(#pass-arrowhead)"
                            />
                        )}
                    </g>

                    {/* 6. PLAYER TOKENS */}
                    {/* 6. HOME PLAYER TOKENS */}
                    {(players || []).map((player, index) => (
                        <PlayerToken
                            key={player.id}
                            number={player.number}
                            name={player.name}
                            x={player.x}
                            y={player.y}
                            kit={index === 0 ? gkKits : homeKits}
                            isSelected={selectedPlayerId === player.id}
                            color={player.color}
                            isDragging={draggedPlayerID === player.id}
                            onClick={(e) => {
                                e.stopPropagation();
                                setSelectedPlayerId(player.id);
                            }}
                            onPointerDown={(e) => {
                                if (activeTool !== 'none') return;
                                e.stopPropagation();
                                setSelectedPlayerId(player.id);
                                setDraggedPlayerID(player.id);
                            }}
                        />
                    ))}

                    {/*Opposition Team*/}
                    {overlays.opposition && 
                        (oppPlayers || []).map((player) => (
                            <PlayerToken
                                key={player.id}
                                number={player.number}
                                name={player.name}
                                x={player.x}
                                y={player.y}
                                kit={player.isGK ? { primary: '#455a64', secondary: '#cfd8dc', pattern: 'solid' } : oppKits}
                                color={player.isGK ? '#455a64' : oppKits.primary}

                                isDragging={draggedPlayerID === player.id}
                                onPointerDown={(e) => {
                                    if (activeTool !== 'none') return;

                                    e.stopPropagation();
                                    setDraggedPlayerID(player.id);
                                }}
                            />
                        ))}
                        {/* 8. DRAGGABLE MATCH BALL */}
                        {overlays.ball && (
                            <g
                                transform={`translate(${ballPosition.x}, ${ballPosition.y})`}
                                onPointerDown={(e) => {
                                    if (activeTool !== 'none') return;
                                    e.stopPropagation();
                                    setIsDraggingBall(true);
                                }}
                                style={{ cursor: isDraggingBall ? 'grabbing' : 'grab' }}
                            >
                                {/* Subtle drop shadow under the ball */}
                                <circle cx="2" cy="4" r="11" fill="rgba(0, 0, 0, 0.45)" />
                                {/* White football base */}
                                <circle cx="0" cy="0" r="11" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
                                {/* Classic center pentagon pattern */}
                                <polygon points="0,-5 4.8,-1.5 3,4 -3,4 -4.8,-1.5" fill="#0f172a" />
                            </g>
                        )}
                    
                </Pitch>
                <ReplayBar
                     keyFrames={keyFrames}
                        currentTime={currentTime}
                        isPlaying={isPlaying}
                        playBackSpeed={playBackSpeed}
                        onCaptureFrame={handleCaptureFrame}
                        onTogglePlay={handleTogglePlay}
                        onRewind={handleRewind}
                        onScrub={handleScrub}
                        onChangeSpeed={setplayBackSpeed}
                            onClearFrame={() => {
                            setIsPlaying(false);
                            setkeyFrames([]);
                            setCurrentTime(0);
                        }}
                
                />
        
                                       
                
                               
            
            </section>

            {/* RIGHT CARD: TACTICAL CONTROLS */}
            <aside className="bento-card">
                <FormationSelector
                    selectedFormation={selectedFormation}
                    onSelectFormation={handleFormationChange}
                    formations={Object.keys(FORMATIONS)}
                />
                <PlayerInspector
                    isPlaying={isPlaying}
                    homeKit={homeKits}
                    onChangeHomeKit={setHomeKits}
                    oppKit={oppKits}
                    onChangeOppKit={setOppKits}
                    selectedPlayer={selectedPlayer}
                    onUpdatePlayer={handleUpdatePlayer}
                    onClosePlayer={() => setSelectedPlayerId(null)}
                />

                <TacticalTools
                    overlays={overlays}
                    onToggleOverlay={toggleOverlay}
                    oppFormation={oppFormation}
                    onSelectOppFormation={handleOppFormationChange}
                    activeTool={activeTool}
                    onSelectTool={setActiveTool}
                    formations={Object.keys(FORMATIONS)}
                    onClearDrawings={() => {
                        setPassArrows([]);
                        setSpaceZones([]);
                    }}
                    drawingCount={(passArrows?.length || 0) + (spaceZones?.length || 0)}                />
            </aside>
        </main>

        {/* 3. STARTING XI ROSTER */}
        <footer
            className="bento-card"
            style={{ padding: '14px 18px' }}
        >
            <div
                style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px',
                }}
            >
                {(players || []).map((player) => (
                    <div
                        key={player.id}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 10px', borderRadius: '8px',
                            backgroundColor: '#0f172a', border: '1px solid #334155',fontSize: '12px',
                        }}
                    >
                        <span
                            style={{
                                fontWeight: '700', color: player.color || '#ef4444',
                            }}
                        >
                            #{player.number}
                        </span>

                        <span
                            style={{
                                color: '#e2e8f0',fontWeight: '500',
                            }}
                        >
                            {player.name}
                        </span>
                    </div>
                ))}
            </div>
        </footer>
    </div> 
);
}

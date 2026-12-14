import React from 'react';

export default function ReplayBar({
    keyframes = [],
    currentTime = 0,
    isPlaying = false,
    playbackSpeed = 1,
    onCaptureFrame,
    onTogglePlay,
    onRewind,
    onScrub,
    onChangeSpeed,
    onClearFrames,
}){
    const maxTime = Math.max(0, keyFrames.length - 1);

    return (

        <section
            className='bento-card'
            style={{
                marginTop: "14px", padding: "14px 18px", display: "flex",  flexDirection: "column", gap: "12px",
            }}
        >
            {/*Transport Controls & Frame Capture */}
            <div
                style={{
                    display: 'flex', justifyContent: "space-between", alignItems: 'center', flexWrap: 'wrap', gap: '10px',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px'}}>
                    <span className="section-label" style={{ marginBottom: '0px'}}>
                        Tactical Replay Studio
                    </span>
                    <span
                        styel={{
                            fontSize: '11px', padding: '2px 8px', borderRadius: '99px', backgroundColor: '#0f172a',
                            borderRadius: '1px solid #334155',color: '#94a3b8',
                        }}
                    >
                        {keyFrames.length} {keyFrames.length == 1 ? 'Frame' : 'Frames'}
                    </span>
                </div>


                {/*Playback & Capture Buttons */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', }}>
                    <button
                        type="button"
                        onClick= {onCaptureFrame}
                        style={{
                            padding: '7px 12px', borderRadius: '8px', border: '1px solid #10b981',
                            backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#34d399', fontSize: '12px', 
                            fontWeight: '700', cursor: 'pointer',
                        }}
                    >
                        + Capture Frame
                    </button>
                    <button
                        type='button'
                        onClick={onRewind}
                        style={{
                            padding: '7px 12px', borderRadius: '8px', border: '1px solid #10b981',
                            backgroundColor: 'rgba(16, 185, 129, 0.15)', color: keyFrames.length < 2 ? '#475569' : '#e2e8f0', 
                            fontSize: '12px', 
                            fontWeight: '700', cursor: keyFrames.length > 2 ? 'not-allowed' : 'pointer',
                        }}
                    >
                        ⏮ Rewind
                    </button>

                    <button
                        type='button'
                        onClick={onTogglePlay}
                        style={{
                            padding: '7px 12px', borderRadius: '8px', border: '1px solid #10b981',
                            backgroundColor: keyFrames.length < 2 ? '#1e293b' : '#3b82f6',
                            color: keyFrames.length < 2 ? '#475569' : '#ffffff', fontSize: '12px', 
                            fontWeight: '700', cursor: keyFrames.length > 2 ? 'not-allowed' : 'pointer',
                        }}
                    >
                        {isPlaying ? '⏸ Pause' : '▶ Play'}
                    </button>

                    {/*Playback Selector */}
                    <select
                        value={playBackSpeed}
                        onChange={(e) => onChangeSpeed(Number(e.target.value))}
                        style={{
                            padding: '6px 8px', borderRadius: '8px', border: '1px solid #334155', backgroundColor: '#0f172a',
                            color: '#cbd5e1', fontSize: '12px', cursor: 'pointer',
                        }}
                    >
                        <option value={0.5}>0.5x slow speed</option>
                        <option value={1}>1.0x Normal speed</option>
                        <option value={1.5}>1.5x Fast</option>
                    </select>

                    {keyFrames.length > 0 && (
                        <button
                            type='button'
                            onClick={onClearFrame}    
                            style={{
                                padding: '7px 10px', borderRadius: '8px', border: '1px solid #475569',
                                backgroundColor: 'transparent', color: '#94a3b8', fontSize: '12px', cursor: 'pointer' 
                            }}
                        >
                            Clear
                        </button>
                    )}
                </div>
            </div>

            {/*Timeline Scrubnbber */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px'}}>

                <span style={{ fontSize: '11px', minWidth: '58px', color: '#94a3b8'}}> 
                    Phase {keyFrames.length === 0 ? 0: Math.floor(currentTime) + 1} / {keyFrames.length}
                </span>

                <input
                    type='range'
                    min={0}
                    max={maxTime}
                    step={0.01}
                    value={currentTime}
                    disabled={keyFrames.length < 2}
                    onChange={(e) => onScrub(Number(e.target.value))}
                    style={{
                        flex: 1, accentColor: '#3b82f6', cursor: keyFrames.length < 2 ? 'not-allowed' : 'pointer',
                    }}
                />

            </div>

        </section>

    );

}
}){
    const maxTime = Math.max(0, keyFrames.length - 1);

    return (

        <section
            className='bento-card'
            style={{
                marginTop: "14px", padding: "14px 18px", display: "flex",  flexDirection: "column", gap: "12px",
            }}
        >
            {/*Transport Controls & Frame Capture */}
            <div
                style={{
                    display: 'flex', justifyContent: "space-between", alignItems: 'center', flexWrap: 'wrap', gap: '10px',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px'}}>
                    <span className="section-label" style={{ marginBottom: '0px'}}>
                        Tactical Replay Studio
                    </span>
                    <span
                        styel={{
                            fontSize: '11px', padding: '2px 8px', borderRadius: '99px', backgroundColor: '#0f172a',
                            borderRadius: '1px solid #334155',color: '#94a3b8',
                        }}
                    >
                        {keyFrames.length} {keyFrames.length == 1 ? 'Frame' : 'Frames'}
                    </span>
                </div>


                {/*Playback & Capture Buttons */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', }}>
                    <button
                        type="button"
                        onClick= {onCaptureFrame}
                        style={{
                            padding: '7px 12px', borderRadius: '8px', border: '1px solid #10b981',
                            backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#34d399', fontSize: '12px', 
                            fontWeight: '700', cursor: 'pointer',
                        }}
                    >
                        + Capture Frame
                    </button>
                    <button
                        type='button'
                        onClick={onRewind}
                        style={{
                            padding: '7px 12px', borderRadius: '8px', border: '1px solid #10b981',
                            backgroundColor: 'rgba(16, 185, 129, 0.15)', color: keyFrames.length < 2 ? '#475569' : '#e2e8f0', 
                            fontSize: '12px', 
                            fontWeight: '700', cursor: keyFrames.length > 2 ? 'not-allowed' : 'pointer',
                        }}
                    >
                        ⏮ Rewind
                    </button>

                    <button
                        type='button'
                        onClick={onTogglePlay}
                        style={{
                            padding: '7px 12px', borderRadius: '8px', border: '1px solid #10b981',
                            backgroundColor: keyFrames.length < 2 ? '#1e293b' : '#3b82f6',
                            color: keyFrames.length < 2 ? '#475569' : '#ffffff', fontSize: '12px', 
                            fontWeight: '700', cursor: keyFrames.length > 2 ? 'not-allowed' : 'pointer',
                        }}
                    >
                        {isPlaying ? '⏸ Pause' : '▶ Play'}
                    </button>

                    {/*Playback Selector */}
                    <select
                        value={playBackSpeed}
                        onChange={(e) => onChangeSpeed(Number(e.target.value))}
                        style={{
                            padding: '6px 8px', borderRadius: '8px', border: '1px solid #334155', backgroundColor: '#0f172a',
                            color: '#cbd5e1', fontSize: '12px', cursor: 'pointer',
                        }}
                    >
                        <option value={0.5}>0.5x slow speed</option>
                        <option value={1}>1.0x Normal speed</option>
                        <option value={1.5}>1.5x Fast</option>
                    </select>

                    {keyFrames.length > 0 && (
                        <button
                            type='button'
                            onClick={onClearFrame}    
                            style={{
                                padding: '7px 10px', borderRadius: '8px', border: '1px solid #475569',
                                backgroundColor: 'transparent', color: '#94a3b8', fontSize: '12px', cursor: 'pointer' 
                            }}
                        >
                            Clear
                        </button>
                    )}
                </div>
            </div>

            {/*Timeline Scrubnbber */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px'}}>

                <span style={{ fontSize: '11px', minWidth: '58px', color: '#94a3b8'}}> 
                    Phase {keyFrames.length === 0 ? 0: Math.floor(currentTime) + 1} / {keyFrames.length}
                </span>

                <input
                    type='range'
                    min={0}
                    max={maxTime}
                    step={0.01}
                    value={currentTime}
                    disabled={keyFrames.length < 2}
                    onChange={(e) => onScrub(Number(e.target.value))}
                    style={{
                        flex: 1, accentColor: '#3b82f6', cursor: keyFrames.length < 2 ? 'not-allowed' : 'pointer',
                    }}
                />

            </div>

        </section>

    );

}
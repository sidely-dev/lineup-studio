import React from 'react';
import { KIT_PRESETS } from '../data/kits.js';

export default function PlayerInspector({
  homeKit,
  onChangeHomeKit,
  oppKit,
  onChangeOppKit,
  selectedPlayer,
  onUpdatePlayer,
  onClosePlayer,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* 1. Team Kit Swatches (Compact, Zero-Clutter) */}
      <div>
        <span className="section-label">Home Team Kit</span>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {KIT_PRESETS.filter((k) => k.id !== 'gk-volt').map((preset) => {
            const isSelected = homeKit.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                title={preset.name}
                onClick={() => onChangeHomeKit(preset)}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  border: isSelected ? '2px solid #38bdf8' : '1px solid #334155',
                  background:
                    preset.pattern === 'solid'
                      ? preset.primary
                      : `linear-gradient(135deg, ${preset.primary} 50%, ${preset.secondary} 50%)`,
                  cursor: 'pointer',
                  transform: isSelected ? 'scale(1.1)' : 'scale(1)',
                  transition: 'all 0.15s ease',
                }}
              />
            );
          })}
        </div>
      </div>

      <div>
        <span className="section-label">Opposition Kit</span>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {KIT_PRESETS.filter((k) => k.id !== 'gk-volt').map((preset) => {
            const isSelected = oppKit.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                title={preset.name}
                onClick={() => onChangeOppKit(preset)}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  border: isSelected ? '2px solid #38bdf8' : '1px solid #334155',
                  background:
                    preset.pattern === 'solid'
                      ? preset.primary
                      : `linear-gradient(135deg, ${preset.primary} 50%, ${preset.secondary} 50%)`,
                  cursor: 'pointer',
                  transform: isSelected ? 'scale(1.1)' : 'scale(1)',
                  transition: 'all 0.15s ease',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* 2. Contextual Player Editor (Appears ONLY when you click a player) */}
      {selectedPlayer && (
        <div
          style={{
            padding: '12px',
            borderRadius: '10px',
            backgroundColor: '#0f172a',
            border: '1px solid #38bdf8',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: '#38bdf8' }}>
              EDIT PLAYER #{selectedPlayer.number}
            </span>
            <button
              type="button"
              onClick={onClosePlayer}
              style={{
                background: 'none',
                border: 'none',
                color: '#94a3b8',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              ✕
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '64px 1fr', gap: '8px' }}>
            <div>
              <label style={{ fontSize: '10px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                NO.
              </label>
              <input
                type="number"
                min="1"
                max="99"
                value={selectedPlayer.number}
                onChange={(e) =>
                  onUpdatePlayer(selectedPlayer.id, { number: Number(e.target.value) })
                }
                style={{
                  width: '100%',
                  padding: '6px 8px',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                  backgroundColor: '#1e293b',
                  color: '#f8fafc',
                  fontSize: '13px',
                  fontWeight: '700',
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '10px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                NAME
              </label>
              <input
                type="text"
                maxLength={14}
                value={selectedPlayer.name}
                onChange={(e) =>
                  onUpdatePlayer(selectedPlayer.id, { name: e.target.value })
                }
                style={{
                  width: '100%',
                  padding: '6px 8px',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                  backgroundColor: '#1e293b',
                  color: '#f8fafc',
                  fontSize: '13px',
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

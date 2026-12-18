import createMatchSimModule from '../wasm/match_sim.mjs';

let modulePromise = null;

export async function loadMatchSim() {
  if (!modulePromise) {
    modulePromise = createMatchSimModule();
  }
  const Module = await modulePromise;
  const sim = new Module.MatchSim();

  return {
    syncState(homePlayers, oppPlayers, ballPosition, ballVelocity = { x: 0, y: 0 }) {
      const vec = new Module.PlayerStateVector();

      for (const p of homePlayers) {
        vec.push_back({
          id: p.id,
          isAway: false,
          anchor: { x: p.x, y: p.y },
          position: { x: p.x, y: p.y },
        });
      }

      for (const p of oppPlayers) {
        vec.push_back({
          id: p.id,
          isAway: true,
          anchor: { x: p.x, y: p.y },
          position: { x: p.x, y: p.y },
        });
      }

      sim.setPlayers(vec);
      vec.delete();

      sim.setBall({
        position: { x: ballPosition.x, y: ballPosition.y },
        velocity: ballVelocity,
      });
    },

    step(dtSeconds, ballPull = 0.18, springRate = 4.0) {
      sim.step(dtSeconds, ballPull, springRate);

      const vec = sim.players();
      const updatedPlayers = [];
      for (let i = 0; i < vec.size(); i += 1) {
        updatedPlayers.push(vec.get(i));
      }
      vec.delete();

      return {
        players: updatedPlayers,
        ball: sim.ball(),
      };
    },

    dispose() {
      sim.delete();
    },
  };
}

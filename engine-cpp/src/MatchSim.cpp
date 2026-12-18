#include "MatchSim.hpp"

#include <algorithm>
#include <cmath>
#include <utility>

namespace lineup {

Vec2 MatchSim::clampToPitch(Vec2 point) {
    return {
        std::clamp(point.x, kMinX, kMaxX),
        std::clamp(point.y, kMinY, kMaxY)
    };
}

Vec2 MatchSim::lerp(Vec2 start, Vec2 end, double t) {
    const double clampedT = std::clamp(t, 0.0, 1.0);
    return {
        start.x + (end.x - start.x) * clampedT,
        start.y + (end.y - start.y) * clampedT
    };
}

void MatchSim::setPlayers(std::vector<PlayerState> players) {
    players_ = std::move(players);
    for (auto& player : players_) {
        player.anchor = clampToPitch(player.anchor);
        player.position = clampToPitch(player.position);
    }
}

void MatchSim::setBall(BallState ball) {
    ball_.position = clampToPitch(ball.position);
    ball_.velocity = ball.velocity;
}

void MatchSim::step(double dtSeconds, double ballPull, double springRate) {
    if (dtSeconds <= 0.0) {
        return;
    }

    ball_.position = clampToPitch({
        ball_.position.x + ball_.velocity.x * dtSeconds,
        ball_.position.y + ball_.velocity.y * dtSeconds
    });

    // Exponential damping gives identical motion across 30Hz, 60Hz, and 144Hz ticks
    const double alpha = 1.0 - std::exp(-springRate * dtSeconds);
    const double clampedPull = std::clamp(ballPull, 0.0, 1.0);

    for (auto& player : players_) {
        const Vec2 target = clampToPitch(lerp(player.anchor, ball_.position, clampedPull));
        player.position = clampToPitch(lerp(player.position, target, alpha));
    }
}

} // namespace lineup

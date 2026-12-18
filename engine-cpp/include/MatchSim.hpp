#pragma once

#include <vector>

namespace lineup {

struct Vec2 {
    double x = 0.0;
    double y = 0.0;
};

struct PlayerState {
    int id = 0;
    bool isAway = false;
    Vec2 anchor;   // Formation home slot on the 1050x680 pitch
    Vec2 position; // Current simulated position
};

struct BallState {
    Vec2 position{525.0, 340.0};
    Vec2 velocity{0.0, 0.0};
};

class MatchSim {
public:
    static constexpr double kMinX = 35.0;
    static constexpr double kMaxX = 1015.0;
    static constexpr double kMinY = 35.0;
    static constexpr double kMaxY = 645.0;

    static Vec2 clampToPitch(Vec2 point);
    static Vec2 lerp(Vec2 start, Vec2 end, double t);

    void setPlayers(std::vector<PlayerState> players);
    void setBall(BallState ball);

    // Advances ball motion and shifts off-ball players toward the ball while keeping shape
    void step(double dtSeconds, double ballPull = 0.18, double springRate = 4.0);

    const std::vector<PlayerState>& players() const { return players_; }
    const BallState& ball() const { return ball_; }

private:
    std::vector<PlayerState> players_;
    BallState ball_;
};

} // namespace lineup

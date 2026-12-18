#include "MatchSim.hpp"

#include <emscripten/bind.h>

using namespace emscripten;

EMSCRIPTEN_BINDINGS(lineup_match_sim) {
    value_object<lineup::Vec2>("Vec2")
        .field("x", &lineup::Vec2::x)
        .field("y", &lineup::Vec2::y);

    value_object<lineup::PlayerState>("PlayerState")
        .field("id", &lineup::PlayerState::id)
        .field("isAway", &lineup::PlayerState::isAway)
        .field("anchor", &lineup::PlayerState::anchor)
        .field("position", &lineup::PlayerState::position);

    value_object<lineup::BallState>("BallState")
        .field("position", &lineup::BallState::position)
        .field("velocity", &lineup::BallState::velocity);

    register_vector<lineup::PlayerState>("PlayerStateVector");

    class_<lineup::MatchSim>("MatchSim")
        .constructor<>()
        .class_function("clampToPitch", &lineup::MatchSim::clampToPitch)
        .class_function("lerp", &lineup::MatchSim::lerp)
        .function("setPlayers", &lineup::MatchSim::setPlayers)
        .function("setBall", &lineup::MatchSim::setBall)
        .function("step", &lineup::MatchSim::step)
        .function("players", &lineup::MatchSim::players)
        .function("ball", &lineup::MatchSim::ball);
}

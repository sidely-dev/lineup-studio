#include "MatchSim.hpp"

#include <iomanip>
#include <iostream>

int main() {
    lineup::MatchSim sim;
    sim.setPlayers({
        {6, false, {430.0, 340.0}, {430.0, 340.0}},
        {8, false, {560.0, 480.0}, {560.0, 480.0}},
    });
    sim.setBall({{525.0, 340.0}, {120.0, -40.0}});

    std::cout << std::fixed << std::setprecision(1);
    for (int tick = 1; tick <= 5; ++tick) {
        sim.step(0.2);
        const auto& b = sim.ball().position;
        const auto& cdm = sim.players()[0].position;
        std::cout << "t=" << (tick * 0.2) << "s"
                  << " | ball=(" << b.x << ", " << b.y << ")"
                  << " | #6=(" << cdm.x << ", " << cdm.y << ")\n";
    }
    return 0;
}

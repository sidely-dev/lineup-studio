cmake_minimum_required(VERSION 3.16)
project(lineup_match_sim LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_library(match_sim src/MatchSim.cpp)
target_include_directories(match_sim PUBLIC include)

add_executable(match_sim_cli src/main.cpp)
target_link_libraries(match_sim_cli PRIVATE match_sim)

s/const lane = lanes\.get\(id\) \?\? createLane\(\);\n            lanes\.set\(id, lane\);/const lane = lanes.get(0) ?? createLane();\n            lanes.set(0, lane);/;

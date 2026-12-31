---
title: Coordinated Transport in a Multi-Robot System
summary: Two LEGO EV3 robots locate a large object and cooperatively push it to a target zone, using leader-follower control on ROS.
tags: [ROS, C++, Nonlinear MPC, OpenCV, AprilTag]
cover: ./cover.jpg
coverAlt: Two LEGO EV3 robots with AprilTag markers on top and static grippers at the front, standing on a table.
repo: hirschlersim/MultiRobot-CargoTransport
featured: true
order: 2
draft: false
---

This is a completed university lab project at the Institute of Control Systems, RPTU Kaiserslautern-Landau, supervised by Prof. Dr.-Ing. Steven Liu and M.Sc. Chen Cai. The repository holds the experimental code used in the lab and is a showcase rather than a ready-to-run package.

## Overview

Standard single-robot solutions break down once an object gets too large or heavy for one machine. Instead of one large, expensive robot, this project explores a team: two smaller robots combine their force and coordinate their movement to move an object neither could handle alone.

Starting from a dynamic position, the robots locate the object, align themselves against it, and push it as a coordinated pair to a fixed destination zone.

![Sketch of the task: both robots drive to the two ends of the object on separate paths, then push it together around a wall to the goal.](./concept-sketch.png)

![The real workspace: taped field on the floor with the goal zone, a dividing wall, both robots and the object.](./setup.jpg)

## Demo

![Four frames of the demo: the robots drive to the two ends of the object, line up and push it across the field together.](./demo-frames.png)

Videos on GitHub:

- [Leader pushing a single object](https://github.com/hirschlersim/MultiRobot-CargoTransport/blob/main/media/demos/LeaderSingleObj.mp4)
- [Leader pushing two objects](https://github.com/hirschlersim/MultiRobot-CargoTransport/blob/main/media/demos/LeaderDoubleObj.mp4)
- [Leader and follower pushing two objects](https://github.com/hirschlersim/MultiRobot-CargoTransport/blob/main/media/demos/LeaderFollowerDoubleObj.mp4)

## System architecture

The system is layered into perception, control and actuation, connected over ROS.

![Flow chart: the camera feeds image processing and AprilTag detection. Both feed the leader, AprilTags also feed the follower. The leader informs the follower, and each controls one robot.](./flow-chart.png)

- **Perception:** color-based detection with OpenCV estimates the object's position and orientation from an overhead camera. AprilTags on the robots localize them in the workspace.
- **Leader:** fuses the perception outputs, plans the trajectory toward the object and the goal zone, and computes control commands with a nonlinear model predictive controller.
- **Follower:** reacts to the leader's motion and holds a fixed relative distance and orientation, so the pair pushes as one rigid unit.
- **Actuation:** two differential-drive LEGO EV3 robots, commanded over WiFi via `rpyc`.

## Software stack

- **ROS 1 (catkin):** communication between perception, control and robot nodes
- **C++:** leader control node with the nonlinear MPC (CppAD, Ipopt, Eigen)
- **Python and OpenCV:** object detection
- **apriltag_ros:** robot pose estimation
- **video_stream_opencv:** camera streaming into the ROS graph

## Future extensions

- The approach angle is currently hardcoded from the object's known orientation. A separate coordinate frame for the object, for example from its own AprilTag, would let the follower track the object's actual extent and help avoid asynchronous pushing at the start of a run.
- Obstacle avoidance and a dynamic end zone are natural next steps.

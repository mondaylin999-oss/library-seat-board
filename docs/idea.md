# Library Seat Board

**Hackathon:** CodeOrCope  
**Round 1 idea brief**  
**Prepared for:** Monday Lin Paing Kee  
**Note:** Local prototype packaging only. This document is not a submission.

## Problem

On a busy campus day, students walk floor to floor looking for a free library seat. Occupied desks, reserved tables, and broken chairs are hard to see from the entrance. People lose study time, crowd quiet zones, and leave bags on seats they are not using. Library staff answer the same question again and again: “Is anything free upstairs?”

## Who faces it

- Undergraduate and postgraduate students who need a desk between classes or before exams
- Study groups looking for a collaboration table without taking over the quiet floor
- Library staff who manage holds, broken desks, and peak-hour crowding
- Evening readers who arrive after the popular window seats are already taken

## How the idea helps

Library Seat Board shows a live map of seats by floor and zone. A student can filter for a power outlet, a quiet desk, a window carrel, or a computer bay, then claim a free seat under their name. When they leave, they release the seat so the next person can see it. Staff can keep a desk on hold or mark it offline. The board turns a walk-around search into a short check before anyone climbs the stairs.

## What will be built

A working local web prototype with:

- A two-floor seat map with quiet, collaboration, window, and computer zones
- Seat states: free, occupied, held, and offline
- Filters for floor, amenity, and free seats
- Claim and release actions using seeded campus demo data
- Occupancy counts and a short activity log
- A README so a reviewer can install, start, and try the main workflow on localhost

The prototype runs with Node.js and seeded JSON data. It does not need a paid API key, a campus login, or a live sensor network. A later version could connect to real desk sensors or student ID check-in, but the first build proves the core board: see a free seat, claim it, and free it for the next reader.

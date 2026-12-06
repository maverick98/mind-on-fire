# Day 3: written exercises

## 1. Derive Little’s law using the area beneath an occupancy-time curve.

Rubric / worked answer:

Over a finite observation window the area counts each item’s time inside the system, with boundary corrections for unfinished items. Divide by duration; average occupancy equals completed arrival rate times mean residence time when stable limits and boundary conditions apply.

## 2. Draw a cancellation race in which the caller sees cancellation but the operation may have committed.

Rubric / worked answer:

Order dispatch, external commit, cancellation observation and response delivery. If the response is lost after commit, the caller lacks definitive outcome knowledge; retry needs idempotence or reconciliation.

The five objective items and adaptive transfer questions run in lesson.html. Written work needs review; an objective quiz score does not grade these answers.

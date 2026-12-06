# Day 43: written exercises

## 1. Derive the roofline bound from FLOPs and byte transfer.

Rubric / worked answer:

Runtime is at least F/Ppeak and at least M/BW, hence at least their maximum. Divide F by that bound to obtain attainable throughput ≤min(Ppeak,BW·F/M). State the memory level and overlap assumptions.

## 2. Compare data, tensor and pipeline parallelism.

Rubric / worked answer:

Data parallelism splits examples/batches with replicated or sharded training state as designed; tensor parallelism splits operations/weights; pipeline parallelism splits stages. Explain communication and workload dependencies rather than treating them as synonyms.

The five objective items and adaptive transfer questions run in lesson.html. Written work needs review; an objective quiz score does not grade these answers.

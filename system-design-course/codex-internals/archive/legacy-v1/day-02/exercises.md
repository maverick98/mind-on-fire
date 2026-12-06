# Day 2: written exercises

## 1. Explain Arc<RwLock<HashMap<Id, Arc<Thread>>>> from outermost to innermost.

Rubric / worked answer:

Shared ownership of the lock-protected map; read/write synchronization around membership and lookup; per-thread shared ownership that can outlive a temporary map guard. A map lock does not automatically protect all mutable fields inside each thread.

## 2. Give a memory-safe design that fails to terminate.

Rubric / worked answer:

Two tasks acquire mutexes in opposite order and wait forever, or a strong Arc cycle retains resources. Show the wait-for or ownership cycle explicitly.

The five objective items and adaptive transfer questions run in lesson.html. Written work needs review; an objective quiz score does not grade these answers.

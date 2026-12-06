# Day 16 lab — App Server as a bidirectional protocol

## Prediction

Can a client stop reading after receiving the turn/start response?

## Procedure

1. Read the local App Server README lifecycle section.
2. Build a paper transcript with request/response IDs and notifications.
3. Add a server-initiated approval exchange.
4. Locate initialization guards in the message processor.

## Expected reasoning

A start response does not exhaust the interaction. Continuing to consume events is necessary for progress and final outcome.

## Extension

Design version negotiation and unsupported-method handling without guessing a universal protocol version.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.

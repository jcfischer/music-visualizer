# App Context: music-visualizer

A web app that show a music visualizer (like the WinAmp player in the 1990/2000). It should listen to music through the microphone and show colorful 3d animations. It must run fully standalone from a static html page and load the necessary 3d code (shaders/ WASM) as appropriate. Create a number of different animations and allow the user to switch between them or change automatically

## Problem Statement

**What's the real problem you're trying to solve?**
Visualize music during parties

**Why is this problem important to solve now?**
There isn't anything I have available right now

**What happens if we don't solve it?**
no fancy animations to the music

## Users & Stakeholders

**Who are the primary users of this solution?**
Somebody downloading it from Github and running it or me locally

**What is their technical level?**
end user

**What constraints do users have?**
should be super easy to use

## Current State

**What already exists that this builds on or replaces?**
I have nothing

**What integration points are needed?**
maybe look at existing shaders on the internet to integrate?

## Constraints & Requirements

**What's more important: speed, quality, or cost?**
quality

**What are the performance requirements?**
needs to run realtime 3d animations and analyse the music

**What security considerations apply?**
none

## User Experience

**How will users discover and start using this?**
Open the file from a static web server (for example: music.invisible.ch) - actually, that's a great idea, it should be deployed on netlify

**What mental model should users have?**
turning music into sound

## Edge Cases & Error Handling

**What's the worst case scenario?**
music isn't visualised

**How should the system behave under load or stress?**
everything should run in the users browser

**How should external failures be handled?**
n/a

## Success Criteria

**What defines success for this project?**
page is loaded a lot, viral on social media

**What's the minimum viable version?**
one visualizer

## Scope

**What might change or evolve over time?**
adding more visualizers

**What is explicitly out of scope?**
user management

Build a Browser-Based AKAI MPD218-Style Pad Controller
Create browser-based virtual drum pad controller inspired by the AKAI MPD218 hardware.
Use common960.md for visual style.

The application should recreate the experience of using a physical MIDI pad controller, but entirely inside a web browser.

1. Visual Design
Recreate the general layout and aesthetic of the AKAI MPD218.
Dark charcoal/black hardware-style interface.
16 velocity-sensitive drum pads arranged in a 4×4 grid.
Pads should be large, square, and visually prominent.
Each pad should have a subtle glow when activated.
Include realistic hardware-inspired controls, knobs, buttons, and labels.
Use a clean, professional, minimal design.
Make the interface responsive while preserving the controller's proportions.
2. Drum Pads
Implement 16 fully functional pads.

Each pad should:

Trigger a sound when clicked.
Trigger a sound when pressed using an assigned computer keyboard key.
Support simultaneous pad triggering.
Have visual feedback when activated.
Support velocity sensitivity based on mouse or keyboard interaction where possible.
Allow individual sample assignment.
Support loading custom audio samples.
3. Audio Engine
Use the Web Audio API for low-latency audio playback.

Features:

Load and play WAV, MP3, and other browser-supported audio formats.
Assign a different sample to each pad.
Support overlapping sounds and polyphonic playback.
Individual volume control for each pad.
Master volume control.
Optional pitch adjustment.
Optional sample trimming and playback settings.
4. MIDI Support
Implement Web MIDI API support where available.

Detect connected MIDI devices.
Receive MIDI note messages.
Map incoming MIDI notes to the 16 pads.
Support velocity-sensitive MIDI input.
Allow MIDI note mapping configuration.
Display the connected MIDI device and connection status.
The application should also work without a physical MIDI controller.

5. Keyboard Mapping
Assign keyboard keys to the 16 pads.

Suggested layout:

Q W E R
A S D F
Z X C V

Allow users to customize keyboard assignments.

6. Sample Management
Allow users to upload their own samples.
Display the sample name assigned to each pad.
Provide a sample browser.
Allow replacing and removing samples.
Include a few default demo drum sounds.
Save sample assignments locally.
7. Additional Controls
Include:

Master volume.
Pad sensitivity.
Sample pitch.
Sample playback mode.
Metronome.
BPM control.
Basic recording and playback of pad sequences.
8. Technical Requirements
Build using HTML, CSS, and JavaScript, or React.
Use Web Audio API for audio processing.
Use Web MIDI API for hardware MIDI connectivity.
No backend required.
Store user settings and pad configurations in browser storage.
Optimize for low latency and responsive interaction.
Ensure all 16 pads work independently and simultaneously.
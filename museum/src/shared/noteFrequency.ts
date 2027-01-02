/** The pitch of a MIDI note, in hertz. */
export const noteFrequency = (note: number) => 440 * 2 ** ((note - 69) / 12);

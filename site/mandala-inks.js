// On a pale sea a light pen can't be seen, so there the mandala is drawn with the dark one.
const PALE_SEAS = ['daylight', 'travel-journal', 'old-atlas', 'soft-clay', 'bidri'];

export const mandalaInks = ({ id, inks: [a, b, light, dark] }) => [a, b, PALE_SEAS.includes(id) ? dark : light, dark];

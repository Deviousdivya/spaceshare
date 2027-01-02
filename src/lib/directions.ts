/** A Google Maps link that opens directions to the space from wherever the visitor is. */
export const directionsUrl = (lat: number, lng: number) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

/** Blurs for the shadows under an artifact: a wide soft one, and a tighter one where it touches down. */
export function ShadowFilters({id}: {id: string}) {
  return (
    <>
      <filter id={`${id}contact`} x="-20%" y="-80%" width="140%" height="260%">
        <feGaussianBlur stdDeviation="4" />
      </filter>
      <filter id={`${id}contact-close`} x="-20%" y="-100%" width="140%" height="300%">
        <feGaussianBlur stdDeviation="1.4" />
      </filter>
    </>
  );
}

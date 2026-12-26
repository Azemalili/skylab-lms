export default function Logo({ compact = false, official = false, onDark = false, tone }) {
  if (official) {
    return <span className="official-logo-wrap"><img className="official-logo" src={onDark ? '/skylab-logo-dark.png' : '/skylab-logo-transparent.png'} alt="SkyLab Education Center" /></span>;
  }
  return (
    <div className={`brand ${tone ? `brand-${tone}` : ''}`} aria-label="SkyLab Education Center">
      <span className="brand-mark"><i /><i /><i /></span>
      {!compact && (
        <span className="brand-copy">
          <strong>SkyLab</strong>
          <small>Education Center</small>
        </span>
      )}
    </div>
  );
}

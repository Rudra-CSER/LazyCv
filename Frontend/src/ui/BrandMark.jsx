/** The LazyCv mark: a page with one highlighted line. */
const BrandMark = ({ size = 30 }) => (
  <svg className="brand__mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="8" className="brand__tile" />
    <path d="M10 6.5h9.5l5 5V25a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V7.5a1 1 0 0 1 1-1z" fill="#fff" />
    <path d="M19.5 6.5v5h5" fill="none" stroke="#15172b" strokeWidth="1.4" strokeLinejoin="round" />
    <rect x="11.5" y="15" width="10" height="3.4" rx="1" fill="#ffd43b" />
    <rect x="12.2" y="15.9" width="7.6" height="1.6" rx=".8" fill="#15172b" />
    <rect x="12.2" y="20.4" width="6" height="1.6" rx=".8" fill="#15172b" opacity=".45" />
  </svg>
);
export default BrandMark;

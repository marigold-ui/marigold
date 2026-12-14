export const DataListAnatomy = () => (
  <svg
    role="img"
    aria-label="Anatomy of a data list: a list of items, each pairing a label with a value"
    viewBox="0 40 660 200"
    className="mx-auto h-auto w-full max-w-[90%]"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect
      x="166"
      y="92"
      width="328"
      height="100"
      rx="8"
      className="stroke-fd-border transition-colors duration-300"
      fill="none"
      strokeWidth="1.5"
      strokeDasharray="6 4"
    />
    <rect
      x="178"
      y="127"
      width="304"
      height="30"
      rx="6"
      className="fill-fd-muted stroke-fd-border transition-colors duration-300"
      strokeWidth="1.5"
      strokeDasharray="6 4"
    />

    <g className="fill-fd-muted-foreground transition-colors duration-300">
      <rect x="190" y="106" width="70" height="12" rx="5" />
      <rect x="190" y="136" width="96" height="12" rx="5" />
      <rect x="190" y="166" width="58" height="12" rx="5" />
    </g>
    <g className="fill-fd-foreground transition-colors duration-300">
      <rect x="388" y="105" width="82" height="14" rx="5" />
      <rect x="410" y="135" width="60" height="14" rx="5" />
      <rect x="366" y="165" width="104" height="14" rx="5" />
    </g>

    <g
      className="stroke-fd-primary transition-colors duration-300"
      fill="none"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M 166 142 L 126 142" />
      <path d="M 225 106 L 225 74" />
      <path d="M 482 142 L 530 142" />
      <path d="M 418 179 L 418 210" />
    </g>

    <g className="fill-fd-primary transition-colors duration-300">
      <circle cx="166" cy="142" r="4" />
      <circle cx="225" cy="106" r="4" />
      <circle cx="482" cy="142" r="4" />
      <circle cx="418" cy="179" r="4" />
    </g>

    <g
      fontFamily="ui-sans-serif, system-ui, sans-serif"
      fontSize="14"
      fontWeight="600"
      className="fill-fd-primary transition-colors duration-300"
    >
      <text x="116" y="147" textAnchor="end">
        List
      </text>
      <text x="225" y="62" textAnchor="middle">
        Label
      </text>
      <text x="540" y="147">
        Item
      </text>
      <text x="418" y="228" textAnchor="middle">
        Value
      </text>
    </g>
  </svg>
);

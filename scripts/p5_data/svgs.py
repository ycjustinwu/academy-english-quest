"""10 original white-background offline SVG diagrams for I.10 Labelling (HK Primary 5)."""

SVG_SCHOOL_MAP = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
  <rect width="320" height="200" fill="#FFFFFF" rx="10"/>
  <rect x="12" y="12" width="296" height="176" fill="#F4F8FF" stroke="#334E68" stroke-width="2" rx="8"/>
  <rect x="26" y="24" width="110" height="60" fill="#DCEBFF" stroke="#2B6CB0" stroke-width="2" rx="6"/>
  <text x="81" y="59" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#1A365D">Pin A</text>
  <rect x="184" y="24" width="110" height="60" fill="#E6FFFA" stroke="#2C7A7B" stroke-width="2" rx="6"/>
  <text x="239" y="59" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#234E52">Pin B</text>
  <rect x="26" y="114" width="110" height="58" fill="#FEFCBF" stroke="#B7791F" stroke-width="2" rx="6"/>
  <text x="81" y="148" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#744210">Pin C</text>
  <rect x="184" y="114" width="110" height="58" fill="#FED7E2" stroke="#B83280" stroke-width="2" rx="6"/>
  <text x="239" y="148" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#702459">Pin D</text>
  <line x1="160" y1="12" x2="160" y2="188" stroke="#A0AEC0" stroke-width="4" stroke-dasharray="6 4"/>
  <text x="160" y="102" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="bold" fill="#4A5568">CENTRAL CORRIDOR</text>
</svg>"""

SVG_PLANT = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
  <rect width="320" height="200" fill="#FFFFFF" rx="10"/>
  <rect x="12" y="140" width="296" height="48" fill="#E9D8C4" stroke="#8D6E63" stroke-width="1.5" rx="6"/>
  <path d="M160 140 C152 156, 132 168, 120 176 M160 140 C168 158, 190 168, 204 176 M160 140 L160 178" stroke="#6D4C41" stroke-width="3.5" stroke-linecap="round" fill="none"/>
  <rect x="155" y="64" width="10" height="78" fill="#2F855A" rx="4"/>
  <ellipse cx="122" cy="104" rx="28" ry="12" transform="rotate(-24 122 104)" fill="#48BB78" stroke="#22543D" stroke-width="1.8"/>
  <ellipse cx="198" cy="96" rx="28" ry="12" transform="rotate(24 198 96)" fill="#48BB78" stroke="#22543D" stroke-width="1.8"/>
  <circle cx="160" cy="40" r="14" fill="#F6AD55" stroke="#C05621" stroke-width="1.8"/>
  <circle cx="160" cy="22" r="11" fill="#F687B3"/><circle cx="178" cy="36" r="11" fill="#F687B3"/>
  <circle cx="172" cy="56" r="11" fill="#F687B3"/><circle cx="148" cy="56" r="11" fill="#F687B3"/>
  <circle cx="142" cy="36" r="11" fill="#F687B3"/>
  <circle cx="160" cy="40" r="11" fill="#ECC94B"/>
  <circle cx="222" cy="34" r="13" fill="#B83280"/><text x="222" y="39" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">A</text>
  <circle cx="250" cy="96" r="13" fill="#2F855A"/><text x="250" y="101" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">B</text>
  <circle cx="106" cy="128" r="13" fill="#2B6CB0"/><text x="106" y="133" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">C</text>
  <circle cx="236" cy="166" r="13" fill="#6D4C41"/><text x="236" y="171" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">D</text>
  <line x1="186" y1="36" x2="209" y2="34" stroke="#B83280" stroke-width="2"/>
  <line x1="226" y1="96" x2="237" y2="96" stroke="#2F855A" stroke-width="2"/>
  <line x1="155" y1="126" x2="119" y2="128" stroke="#2B6CB0" stroke-width="2"/>
  <line x1="204" y1="166" x2="223" y2="166" stroke="#6D4C41" stroke-width="2"/>
</svg>"""

SVG_BICYCLE = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
  <rect width="320" height="200" fill="#FFFFFF" rx="10"/>
  <rect x="10" y="164" width="300" height="24" fill="#EDF2F7" rx="4"/>
  <circle cx="84" cy="134" r="34" fill="none" stroke="#2D3748" stroke-width="5"/>
  <circle cx="84" cy="134" r="5" fill="#4A5568"/>
  <circle cx="230" cy="134" r="34" fill="none" stroke="#2D3748" stroke-width="5"/>
  <circle cx="230" cy="134" r="5" fill="#4A5568"/>
  <polyline points="84,134 148,134 198,84 124,84 84,134" fill="none" stroke="#3182CE" stroke-width="4" stroke-linejoin="round"/>
  <line x1="148" y1="134" x2="120" y2="70" stroke="#3182CE" stroke-width="4"/>
  <line x1="230" y1="134" x2="196" y2="62" stroke="#3182CE" stroke-width="4"/>
  <rect x="104" y="64" width="34" height="10" rx="5" fill="#1A202C"/>
  <path d="M182 62 L214 62 Q222 62 222 72" fill="none" stroke="#1A202C" stroke-width="5" stroke-linecap="round"/>
  <circle cx="148" cy="134" r="10" fill="#718096" stroke="#1A202C" stroke-width="2"/>
  <line x1="84" y1="134" x2="148" y2="142" stroke="#4A5568" stroke-width="2" stroke-dasharray="3 2"/>
  <line x1="214" y1="62" x2="256" y2="42" stroke="#B83280" stroke-width="2"/>
  <circle cx="268" cy="36" r="13" fill="#B83280"/><text x="268" y="41" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">A</text>
  <line x1="112" y1="64" x2="72" y2="42" stroke="#2F855A" stroke-width="2"/>
  <circle cx="60" cy="36" r="13" fill="#2F855A"/><text x="60" y="41" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">B</text>
  <line x1="148" y1="146" x2="148" y2="174" stroke="#B7791F" stroke-width="2"/>
  <circle cx="148" cy="180" r="13" fill="#B7791F"/><text x="148" y="185" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">C</text>
  <line x1="262" y1="140" x2="282" y2="140" stroke="#2B6CB0" stroke-width="2"/>
  <circle cx="294" cy="140" r="13" fill="#2B6CB0"/><text x="294" y="145" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">D</text>
</svg>"""

SVG_WEATHER_STATION = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
  <rect width="320" height="200" fill="#FFFFFF" rx="10"/>
  <rect x="12" y="12" width="296" height="176" fill="#F0F7FF" stroke="#90CDF4" stroke-width="1.5" rx="8"/>
  <rect x="12" y="156" width="296" height="32" fill="#CBD5E0" rx="4"/>
  <!-- A: Wind Vane -->
  <line x1="68" y1="156" x2="68" y2="66" stroke="#4A5568" stroke-width="4"/>
  <line x1="42" y1="74" x2="94" y2="74" stroke="#B83280" stroke-width="3"/>
  <polygon points="94,68 106,74 94,80" fill="#B83280"/>
  <text x="42" y="64" font-family="sans-serif" font-size="10" font-weight="bold" fill="#2D3748">N  S</text>
  <circle cx="68" cy="36" r="13" fill="#B83280"/><text x="68" y="41" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">A</text>
  <line x1="68" y1="49" x2="68" y2="66" stroke="#B83280" stroke-width="2"/>
  <!-- B: Anemometer -->
  <line x1="146" y1="156" x2="146" y2="78" stroke="#4A5568" stroke-width="4"/>
  <line x1="120" y1="84" x2="172" y2="84" stroke="#2F855A" stroke-width="3"/>
  <circle cx="118" cy="84" r="7" fill="#48BB78" stroke="#22543D" stroke-width="1.5"/>
  <circle cx="174" cy="84" r="7" fill="#48BB78" stroke="#22543D" stroke-width="1.5"/>
  <circle cx="146" cy="36" r="13" fill="#2F855A"/><text x="146" y="41" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">B</text>
  <line x1="146" y1="49" x2="146" y2="76" stroke="#2F855A" stroke-width="2"/>
  <!-- C: Thermometer Box -->
  <rect x="200" y="96" width="42" height="60" fill="#FFFFFF" stroke="#2B6CB0" stroke-width="2" rx="4"/>
  <rect x="217" y="106" width="8" height="32" fill="#E2E8F0" rx="4"/>
  <rect x="218" y="118" width="6" height="22" fill="#E53E3E" rx="3"/>
  <circle cx="221" cy="142" r="7" fill="#E53E3E"/>
  <circle cx="221" cy="36" r="13" fill="#2B6CB0"/><text x="221" y="41" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">C</text>
  <line x1="221" y1="49" x2="221" y2="96" stroke="#2B6CB0" stroke-width="2"/>
  <!-- D: Rain Gauge -->
  <rect x="266" y="102" width="24" height="54" fill="#BEE3F8" stroke="#B7791F" stroke-width="2" rx="3"/>
  <rect x="268" y="130" width="20" height="24" fill="#3182CE"/>
  <line x1="266" y1="116" x2="274" y2="116" stroke="#2D3748" stroke-width="1.2"/>
  <line x1="266" y1="128" x2="274" y2="128" stroke="#2D3748" stroke-width="1.2"/>
  <line x1="266" y1="140" x2="274" y2="140" stroke="#2D3748" stroke-width="1.2"/>
  <circle cx="278" cy="36" r="13" fill="#B7791F"/><text x="278" y="41" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">D</text>
  <line x1="278" y1="49" x2="278" y2="102" stroke="#B7791F" stroke-width="2"/>
</svg>"""

SVG_WATER_CYCLE = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
  <rect width="320" height="200" fill="#FFFFFF" rx="10"/>
  <rect x="10" y="10" width="300" height="180" fill="#EBF8FF" stroke="#90CDF4" stroke-width="1.5" rx="8"/>
  <!-- Sun -->
  <circle cx="58" cy="48" r="22" fill="#ECC94B" stroke="#D69E2E" stroke-width="2"/>
  <!-- Cloud -->
  <ellipse cx="204" cy="48" rx="38" ry="18" fill="#CBD5E0" stroke="#718096" stroke-width="1.8"/>
  <circle cx="182" cy="44" r="14" fill="#CBD5E0"/><circle cx="212" cy="38" r="16" fill="#CBD5E0"/>
  <!-- Mountain & River -->
  <polygon points="154,158 242,78 308,158" fill="#A0AEC0" stroke="#4A5568" stroke-width="1.8"/>
  <rect x="10" y="150" width="300" height="40" fill="#4299E1" rx="4"/>
  <!-- Evaporation arrows -->
  <path d="M56 144 C50 124, 66 108, 58 84" stroke="#DD6B20" stroke-width="3" fill="none" stroke-dasharray="4 3"/>
  <path d="M84 144 C78 124, 94 108, 86 84" stroke="#DD6B20" stroke-width="3" fill="none" stroke-dasharray="4 3"/>
  <!-- Rain drops -->
  <line x1="184" y1="68" x2="178" y2="86" stroke="#2B6CB0" stroke-width="3" stroke-linecap="round"/>
  <line x1="204" y1="70" x2="198" y2="88" stroke="#2B6CB0" stroke-width="3" stroke-linecap="round"/>
  <line x1="224" y1="68" x2="218" y2="86" stroke="#2B6CB0" stroke-width="3" stroke-linecap="round"/>
  <!-- Pins -->
  <circle cx="110" cy="112" r="13" fill="#DD6B20"/><text x="110" y="117" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">A</text>
  <circle cx="264" cy="44" r="13" fill="#4A5568"/><text x="264" y="49" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">B</text>
  <circle cx="152" cy="92" r="13" fill="#2B6CB0"/><text x="152" y="97" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">C</text>
  <circle cx="220" cy="170" r="13" fill="#2C7A7B"/><text x="220" y="175" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">D</text>
</svg>"""

SVG_RECYCLING_CORNER = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
  <rect width="320" height="200" fill="#FFFFFF" rx="10"/>
  <rect x="12" y="12" width="296" height="176" fill="#F7FAFC" stroke="#CBD5E0" stroke-width="2" rx="8"/>
  <rect x="12" y="156" width="296" height="32" fill="#E2E8F0" rx="4"/>
  <!-- Bin A: Blue Paper -->
  <rect x="26" y="76" width="56" height="82" fill="#3182CE" stroke="#1A365D" stroke-width="2" rx="6"/>
  <rect x="22" y="66" width="64" height="14" fill="#2B6CB0" rx="4"/>
  <text x="54" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#FFF">BLUE</text>
  <circle cx="54" cy="40" r="13" fill="#2B6CB0"/><text x="54" y="45" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">A</text>
  <!-- Bin B: Yellow Aluminium Cans -->
  <rect x="98" y="76" width="56" height="82" fill="#ECC94B" stroke="#975A16" stroke-width="2" rx="6"/>
  <rect x="94" y="66" width="64" height="14" fill="#D69E2E" rx="4"/>
  <text x="126" y="122" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="bold" fill="#744210">YELLOW</text>
  <circle cx="126" cy="40" r="13" fill="#B7791F"/><text x="126" y="45" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">B</text>
  <!-- Bin C: Brown Plastic Bottles -->
  <rect x="170" y="76" width="56" height="82" fill="#9C6644" stroke="#5C3A21" stroke-width="2" rx="6"/>
  <rect x="166" y="66" width="64" height="14" fill="#7F4F24" rx="4"/>
  <text x="198" y="122" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="bold" fill="#FFF">BROWN</text>
  <circle cx="198" cy="40" r="13" fill="#7F4F24"/><text x="198" y="45" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">C</text>
  <!-- Bin D: Green Glass / Food -->
  <rect x="242" y="76" width="56" height="82" fill="#38A169" stroke="#22543D" stroke-width="2" rx="6"/>
  <rect x="238" y="66" width="64" height="14" fill="#2F855A" rx="4"/>
  <text x="270" y="122" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="bold" fill="#FFF">GREEN</text>
  <circle cx="270" cy="40" r="13" fill="#2F855A"/><text x="270" y="45" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFF">D</text>
</svg>"""

SVG_COMMUNITY_MAP = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
  <rect width="320" height="200" fill="#FFFFFF" rx="10"/>
  <rect x="12" y="12" width="296" height="176" fill="#F0FFF4" stroke="#48BB78" stroke-width="2" rx="8"/>
  <!-- Cross Roads -->
  <rect x="142" y="12" width="36" height="176" fill="#CBD5E0"/>
  <rect x="12" y="84" width="296" height="32" fill="#CBD5E0"/>
  <text x="160" y="104" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="bold" fill="#2D3748">HARBOUR ROAD</text>
  <!-- MTR badge -->
  <rect x="140" y="160" width="40" height="18" fill="#C53030" rx="4"/>
  <text x="160" y="173" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="bold" fill="#FFF">MTR</text>
  <!-- North arrow -->
  <polygon points="292,22 286,34 298,34" fill="#1A365D"/>
  <text x="292" y="45" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="bold" fill="#1A365D">N</text>
  <!-- Blocks A-D -->
  <rect x="26" y="24" width="102" height="48" fill="#DCEBFF" stroke="#2B6CB0" stroke-width="2" rx="6"/>
  <text x="77" y="53" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#1A365D">Pin A</text>
  <rect x="192" y="24" width="90" height="48" fill="#FEFCBF" stroke="#B7791F" stroke-width="2" rx="6"/>
  <text x="237" y="53" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#744210">Pin B</text>
  <rect x="26" y="128" width="102" height="48" fill="#FED7E2" stroke="#B83280" stroke-width="2" rx="6"/>
  <text x="77" y="157" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#702459">Pin C</text>
  <rect x="192" y="128" width="102" height="48" fill="#E6FFFA" stroke="#2C7A7B" stroke-width="2" rx="6"/>
  <text x="243" y="157" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#234E52">Pin D</text>
</svg>"""

SVG_CLASSROOM_PLAN = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
  <rect width="320" height="200" fill="#FFFFFF" rx="10"/>
  <rect x="12" y="12" width="296" height="176" fill="#FFFAF0" stroke="#9C6644" stroke-width="2" rx="8"/>
  <!-- Whiteboard -->
  <rect x="90" y="20" width="140" height="18" fill="#FFFFFF" stroke="#2D3748" stroke-width="2" rx="3"/>
  <text x="160" y="33" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="bold" fill="#2D3748">WHITEBOARD (FRONT)</text>
  <!-- Zones A-D -->
  <rect x="24" y="50" width="96" height="54" fill="#DCEBFF" stroke="#2B6CB0" stroke-width="2" rx="6"/>
  <text x="72" y="82" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#1A365D">Pin A</text>
  <rect x="200" y="50" width="96" height="54" fill="#E6FFFA" stroke="#2C7A7B" stroke-width="2" rx="6"/>
  <text x="248" y="82" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#234E52">Pin B</text>
  <rect x="24" y="120" width="96" height="54" fill="#FEFCBF" stroke="#B7791F" stroke-width="2" rx="6"/>
  <text x="72" y="152" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#744210">Pin C</text>
  <rect x="200" y="120" width="96" height="54" fill="#FED7E2" stroke="#B83280" stroke-width="2" rx="6"/>
  <text x="248" y="152" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#702459">Pin D</text>
  <!-- Center pupil desks -->
  <rect x="136" y="64" width="48" height="22" fill="#E2E8F0" stroke="#718096" rx="3"/>
  <rect x="136" y="96" width="48" height="22" fill="#E2E8F0" stroke="#718096" rx="3"/>
  <rect x="136" y="128" width="48" height="22" fill="#E2E8F0" stroke="#718096" rx="3"/>
  <text x="160" y="172" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="bold" fill="#4A5568">BACK WALL · WINDOWS ON RIGHT</text>
</svg>"""

SVG_HARBOUR_PROMENADE = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
  <rect width="320" height="200" fill="#FFFFFF" rx="10"/>
  <!-- Harbour Water -->
  <rect x="12" y="12" width="296" height="58" fill="#63B3ED" rx="6"/>
  <text x="160" y="42" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="bold" fill="#FFFFFF">VICTORIA HARBOUR</text>
  <!-- Promenade Strip -->
  <rect x="12" y="70" width="296" height="22" fill="#EDF2F7" stroke="#A0AEC0"/>
  <text x="160" y="85" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="bold" fill="#4A5568">WATERFRONT PROMENADE</text>
  <!-- Pier sticking into harbour -->
  <rect x="200" y="46" width="52" height="24" fill="#B7791F" rx="3"/>
  <!-- 4 Landmarks A-D -->
  <rect x="20" y="102" width="64" height="72" fill="#FED7E2" stroke="#B83280" stroke-width="2" rx="6"/>
  <text x="52" y="143" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#702459">Pin A</text>
  <rect x="94" y="102" width="64" height="72" fill="#DCEBFF" stroke="#2B6CB0" stroke-width="2" rx="6"/>
  <text x="126" y="143" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1A365D">Pin B</text>
  <rect x="168" y="102" width="64" height="72" fill="#FEFCBF" stroke="#B7791F" stroke-width="2" rx="6"/>
  <text x="200" y="143" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#744210">Pin C</text>
  <rect x="242" y="102" width="64" height="72" fill="#E6FFFA" stroke="#2C7A7B" stroke-width="2" rx="6"/>
  <text x="274" y="143" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#234E52">Pin D</text>
  <text x="160" y="190" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="bold" fill="#4A5568">WEST &larr; &mdash;&mdash;&mdash;&mdash;&mdash;&mdash; &rarr; EAST</text>
</svg>"""

SVG_CAMPSITE_MAP = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
  <rect width="320" height="200" fill="#FFFFFF" rx="10"/>
  <rect x="12" y="12" width="296" height="176" fill="#E6FFFA" stroke="#2F855A" stroke-width="2" rx="8"/>
  <!-- Stream curving vertically -->
  <path d="M160 12 C142 62, 178 118, 158 188" stroke="#4299E1" stroke-width="18" fill="none"/>
  <text x="160" y="102" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF" transform="rotate(-90 160 102)">STREAM</text>
  <!-- Zones A-D -->
  <rect x="24" y="26" width="108" height="62" fill="#FEFCBF" stroke="#B7791F" stroke-width="2" rx="8"/>
  <text x="78" y="62" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#744210">Pin A</text>
  <rect x="188" y="26" width="108" height="62" fill="#C6F6D5" stroke="#2F855A" stroke-width="2" rx="8"/>
  <text x="242" y="62" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#22543D">Pin B</text>
  <rect x="24" y="114" width="108" height="60" fill="#FED7E2" stroke="#B83280" stroke-width="2" rx="8"/>
  <text x="78" y="149" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#702459">Pin C</text>
  <rect x="188" y="114" width="108" height="60" fill="#DCEBFF" stroke="#2B6CB0" stroke-width="2" rx="8"/>
  <text x="242" y="149" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#1A365D">Pin D</text>
</svg>"""

ALL_SVGS = [
    ("SVG_SCHOOL_MAP", "School Floor Plan", SVG_SCHOOL_MAP),
    ("SVG_PLANT", "Flowering Plant Parts", SVG_PLANT),
    ("SVG_BICYCLE", "Bicycle Parts", SVG_BICYCLE),
    ("SVG_WEATHER_STATION", "School Roof Weather Station", SVG_WEATHER_STATION),
    ("SVG_WATER_CYCLE", "Nature Water Cycle", SVG_WATER_CYCLE),
    ("SVG_RECYCLING_CORNER", "HK Eco Recycling Station", SVG_RECYCLING_CORNER),
    ("SVG_COMMUNITY_MAP", "HK District Street Map", SVG_COMMUNITY_MAP),
    ("SVG_CLASSROOM_PLAN", "Primary 5 Classroom Layout", SVG_CLASSROOM_PLAN),
    ("SVG_HARBOUR_PROMENADE", "Victoria Harbour Waterfront", SVG_HARBOUR_PROMENADE),
    ("SVG_CAMPSITE_MAP", "Sai Kung Country Park Campsite", SVG_CAMPSITE_MAP),
]

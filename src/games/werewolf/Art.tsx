export function WerewolfArt() {
  return <div className="performers" aria-hidden="true">
    <svg className="stage-lights" viewBox="0 0 420 190">
      <defs>
        <linearGradient id="moonlight" x2="0" y2="1">
          <stop stopColor="#fffbe4"/><stop offset="1" stopColor="#82dcff"/>
        </linearGradient>
        <path id="pine" d="M0 0L-19 44H-11L-30 75H-17L-42 110H42L17 75H30L11 44H19Z"/>
      </defs>
      <circle cx="281" cy="78" r="67" fill="#a0edff" opacity=".15"/>
      <circle cx="281" cy="78" r="59" fill="url(#moonlight)"/>
      <g fill="#203883"><use href="#pine" x="111" y="82"/><use href="#pine" x="331" y="95"/></g>
      <g fill="#162065"><use href="#pine" x="68" y="98"/><use href="#pine" x="367" y="69"/></g>
      <path fill="#defaff" d="M88 22Q90 43 104 44Q89 45 88 65Q86 45 72 44Q86 43 88 22M359 32Q360 44 369 45Q360 46 359 58Q357 46 349 45Q357 44 359 32"/>
    </svg>
    <svg className="wolf-cub" viewBox="0 0 200 180">
      <defs>
        <radialGradient id="fur" cx=".3" cy=".1" r=".97">
          <stop stopColor="#c6eaff"/><stop offset=".5" stopColor="#7da1fc"/><stop offset="1" stopColor="#4742b9"/>
        </radialGradient>
        <g id="ear">
          <path d="M32 80Q18 38 28 7Q33-4 81 40" fill="#8fb6ff" stroke="#d4faff" strokeWidth="3"/>
          <path d="M41 67Q33 46 37 21Q53 28 65 46" fill="#6c439d"/>
          <path d="M45 62L42 35L60 50" fill="#ffa3ca"/>
        </g>
      </defs>
      <use href="#ear"/><use href="#ear" transform="translate(200 0) scale(-1 1)"/>
      <path d="M28 86Q32 31 92 33L87 20L109 32L122 23L121 36Q169 45 172 86L191 102L175 106L193 123L170 126Q195 190 155 166L139 157Q132 154 120 165Q99 184 81 165Q65 152 55 162Q3 198 30 126L7 123L25 106L9 102Z" stroke="#cceaff" strokeWidth="3" fill="url(#fur)" strokeLinejoin="round"/>
      <path d="M43 83Q76 62 100 106Q124 62 157 83Q164 132 100 141Q36 132 43 83" fill="#ecf6ff"/>
      <path d="M48 80L84 95Q59 120 48 80M152 80L116 95Q141 120 152 80" fill="#271c55"/>
      <path d="M57 90L74 97Q63 105 57 90M143 90L126 97Q137 105 143 90" fill="#ffcf4f"/>
      <path d="M87 110Q100 104 113 110Q108 121 100 121Q92 121 87 110M77 119Q100 129 123 119Q100 154 77 119" fill="#271c55"/>
      <path d="M83 122L92 124L88 132M117 122L108 124L112 132" fill="white"/>
    </svg>
  </div>
}

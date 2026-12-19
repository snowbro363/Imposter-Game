import { useId } from 'react'

const colors = [
  ['#dec4ff','#a66aff','#6336da'], ['#97fff2','#31dec9','#118b9d'],
  ['#ffd1e7','#ff81b1','#d43b7f'], ['#fff29c','#ffbd4a','#ef782f'],
  ['#a2eaff','#60adff','#4451ed'], ['#befc99','#68d96f','#23905a'],
  ['#ffb991','#ff694e','#d03951'], ['#f5acff','#da65f4','#8935bf'],
  ['#c5f7ff','#79dfef','#3895c6'], ['#ffdfbd','#e7a87e','#b3746c'],
  ['#fff','#dedcfe','#878ac3'], ['#dffe93','#bbdf42','#6eaf3d'],
]

export function Ghost({ id, angry = false }: { id: number; angry?: boolean }) {
  const uid = useId().replace(/:/g, '')
  const [top, mid, end] = colors[id]!
  return <svg className="ghost" aria-hidden="true" viewBox="0 0 100 100">
    <defs>
      <radialGradient id={uid} cx=".34" cy=".12" r=".94">
        <stop stopColor={top}/><stop offset=".56" stopColor={mid}/><stop offset="1" stopColor={end}/>
      </radialGradient>
    </defs>
    <path d="M8 81Q11 68 11 48C10-7 89-7 89 48Q89 67 93 80C96 94 86 98 76 90L70 85Q66 82 60 90C54 97 45 98 38 89Q33 82 29 85L21 92C11 99 5 92 8 81Z" fill={'url(#'+uid+')'} stroke={top} strokeWidth="1.6"/>
    <path d="M23 30Q31 13 52 14" fill="none" stroke="white" opacity=".48" strokeWidth="5" strokeLinecap="round"/>
    <g fill="#1c133a">
      {angry ? <path d="M23 35L44 45Q42 60 30 55Q23 52 23 35M77 35L56 45Q58 60 70 55Q77 52 77 35"/> :
        <><ellipse cx="33" cy="48" rx="5.7" ry="9"/><ellipse cx="67" cy="48" rx="5.7" ry="9"/></>}
      <path d="M44 58Q50 65 56 58" stroke="#1c133a" strokeWidth="4" strokeLinecap="round" fill="none"/>
    </g>
    <g fill="#ff6385" opacity=".56"><ellipse cx="24" cy="60" rx="7" ry="4"/><ellipse cx="76" cy="60" rx="7" ry="4"/></g>
  </svg>
}

export function Spark() {
  return <svg className="spark" viewBox="0 0 50 46" aria-hidden="true" fill="#ffd66c">
    <path d="M16 6Q18 24 32 25Q18 27 16 44Q14 27 0 25Q14 23 16 6M37 0Q39 10 47 11Q39 12 37 22Q36 12 28 11Q36 10 37 0"/>
  </svg>
}

export function Mascots() {
  return <div className="mascots" aria-hidden="true">
    <svg viewBox="0 0 430 176" className="orbit">
      <path d="M8 142C15 80 110 76 90 116S-10 83 168 56M262 116C329 145 441 85 394 59Q366 48 371 82T432 99" fill="none" stroke="#b39bff" opacity=".56" strokeWidth="2" strokeDasharray="5 7" strokeLinecap="round"/>
      <g fill="#ffce67"><path d="M134 12Q136 27 146 29Q135 30 134 46Q132 30 122 29Q132 28 134 12M363 105Q364 119 375 120Q365 121 363 135Q361 121 351 120Q361 119 363 105"/></g>
      <path fill="#bfaaff" d="M49 40Q51 52 60 53Q51 54 49 65Q47 54 38 53Q47 52 49 40M307 14Q308 23 316 24Q308 25 307 34Q306 25 298 24Q306 23 307 14"/>
      <g stroke="#ffd475" strokeWidth="5" strokeLinecap="round"><path d="m164 30-5-13m17 10 3-16m8 20 9-10"/></g>
    </svg>
    <div className="side mint"><Ghost id={1}/></div>
    <div className="side pink"><Ghost id={2}/></div>
    <svg className="boss" viewBox="0 0 206 190">
      <defs>
        <radialGradient id="plum" cx=".35" cy=".1" r=".96">
          <stop stopColor="#debdff"/><stop offset=".35" stopColor="#ad79ff"/><stop offset=".66" stopColor="#8442ff"/><stop offset="1" stopColor="#4714aa"/>
        </radialGradient>
        <linearGradient id="horn" x2=".4" y2="1"><stop stopColor="#ffb8ff"/><stop offset=".5" stopColor="#da61fc"/><stop offset="1" stopColor="#7425d6"/></linearGradient>
      </defs>
      <g strokeLinejoin="round">
        <path d="M56 62Q21 57 37 11Q41 4 45 13Q52 29 76 33M143 55Q181 54 167 4Q164-2 160 5Q150 25 127 29" fill="url(#horn)" stroke="#e7abff" strokeWidth="2"/>
        <path d="M16 157Q25 140 27 96C26-12 177-14 177 97Q177 130 191 153C203 179 176 192 154 172Q143 162 130 176C114 195 93 194 76 177Q63 162 49 175C27 195 2 182 16 157Z" stroke="#c9a1ff" strokeWidth="2.5" fill="url(#plum)"/>
        <path d="M47 60Q68 23 113 30" fill="none" stroke="#fceaff" opacity=".53" strokeWidth="7" strokeLinecap="round"/>
        <path d="M50 78Q100 64 151 77C175 83 159 141 123 121Q102 108 84 121C49 143 27 85 50 78Z" fill="#21103e" stroke="#6331b4" strokeWidth="3"/>
        <path d="M56 88L90 99C85 120 59 116 56 88M147 86L113 99C119 120 144 113 147 86" fill="#ffed99"/>
        <path d="M87 126Q102 133 118 124Q113 142 100 140Q93 139 87 126" fill="#2c114f"/>
        <path d="M106 128L114 126L111 134Z" fill="#fff"/>
        <path d="M55 124l-3 6m10-6-3 6m83-7-3 6m10-6-3 6" stroke="#ff94cd" strokeWidth="4" strokeLinecap="round"/>
      </g>
    </svg>
  </div>
}

export function Background() {
  return <div className="sky" aria-hidden="true">
    {Array.from({ length: 86 }, (_, i) => <i key={i} style={{
      left: (i * 61.803 % 100) + '%', top: ((i * i * 7.39 + 13) % 100) + '%',
      animationDelay: -(i % 13) + 's', animationDuration: 6 + i % 9 + 's',
    }} />)}
  </div>
}

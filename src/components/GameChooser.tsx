import { Ghost, Mascots, Spark } from './Background'
import { Button, Icon } from './UI'
import type { CharadesVariant } from '../data/charades'

export type GameName = 'imposter' | CharadesVariant

function Mime() {
  return <div className="performers" aria-hidden="true">
    <svg className="stage-lights" viewBox="0 0 420 190">
      <path d="M160 0H260L374 190H46Z" fill="#ffdf92" opacity=".25"/>
      <path d="M81 38Q83 60 99 61Q83 62 81 84Q79 62 63 61Q79 60 81 38M325 14Q327 33 340 34Q327 35 325 54Q323 35 310 34Q323 33 325 14" fill="#fff3b3"/>
      <path d="M95 108l-17-5m21-5L87 85m236 68 17 3m-10-16 13-5" stroke="#ffd48b" strokeWidth="6" strokeLinecap="round"/>
    </svg>
    <div className="cast mime">
      <Ghost id={3}/>
      <svg className="costume" viewBox="0 0 160 180">
        <g transform="rotate(-14 76 39)">
          <path d="M74 22q4-14 14-12" stroke="#322449" strokeWidth="7" fill="none" strokeLinecap="round"/>
          <path d="M32 48C-26 14 119 0 130 34Q133 42 122 48Z" stroke="#ffb1ab" strokeWidth="2" fill="#392447"/>
          <path d="M25 33Q39 21 65 22" stroke="#755579" strokeWidth="5" strokeLinecap="round" fill="none"/>
          <path d="M30 42H124V52H30Z" fill="#231a3b"/>
        </g>
        <path d="M20 137Q76 150 140 137L145 173Q81 159 15 173Z" fill="#fff6e9"/>
        <path d="M18 153Q80 161 142 153" stroke="#342546" strokeWidth="8" fill="none"/>
        <path d="M17 128Q73 144 142 128L141 140Q74 155 17 140Z" fill="#eb305f"/>
        <path d="M107 141q23-12 53 6l-10 3 4 10q-16-12-47-19" fill="#ff4f73"/>
      </svg>
    </div>
    <svg className="stage-lights" viewBox="0 0 420 190">
      <defs>
        <path id="glove" d="M-15 24Q-29 13-30-3T-19-4L-16 0V-21Q-12-32-6-22V-29Q0-40 5-29V-23Q13-34 16-18V-12Q26-19 25-4Q25 15 14 24Z" fill="#fffaf3" stroke="#f4c5cb" strokeWidth="3" strokeLinejoin="round"/>
      </defs>
      <use href="#glove" transform="translate(117 147) rotate(-26) scale(-1 1)"/>
      <use href="#glove" transform="translate(303 98) rotate(27)"/>
    </svg>
  </div>
}

function Performers() {
  return <div className="performers" aria-hidden="true">
    <svg className="stage-lights" viewBox="0 0 420 202">
      <defs>
        <linearGradient id="spot" x2="0" y2="1">
          <stop stopColor="#aefff3" stopOpacity=".45"/><stop offset="1" stopColor="#66edd4" stopOpacity="0"/>
        </linearGradient>
      </defs>
      <path d="M27 0H64L340 201H106ZM354 0H391L313 201H75Z" fill="url(#spot)"/>
      <g fill="#fff7af">
        <path d="M82 43Q83 61 96 62Q83 63 82 81Q81 63 68 62Q81 61 82 43M343 83Q345 99 356 100Q345 101 343 117Q342 101 330 100Q342 99 343 83"/>
        <circle cx="42" cy="120" r="3"/><circle cx="372" cy="128" r="3"/>
      </g>
      <path d="M301 21q30-12 36 9t-25 29l-6 14-9-14q-24 1-23-17t27-21" fill="#d3fff5"/>
      <path d="M299 36c0-11 19-11 16-1q-2 5-8 8m0 7v1" stroke="#096257" strokeWidth="5" fill="none" strokeLinecap="round"/>
      <path d="m112 38 11 10m-23 1 13 7m11-26 5 12" stroke="#ffcc6e" strokeWidth="5" fill="none" strokeLinecap="round"/>
    </svg>
    <div className="cast cast-left"><Ghost id={2}/></div>
    <div className="cast cast-right"><Ghost id={3}/></div>
    <div className="cast lead">
      <Ghost id={1}/>
      <svg viewBox="0 0 160 193" className="costume">
        <g transform="rotate(-10 75 45)">
          <path d="M43 9Q82-3 119 9L110 54Q82 64 51 54Z" fill="#271c49" stroke="#aa91ff" strokeWidth="2"/>
          <path d="M51 15L61 14 65 41 57 41Z" fill="#584582"/>
          <path d="M49 39Q82 48 113 39L111 52Q81 61 51 52Z" fill="#ff709e"/>
          <path d="M29 48Q80 59 131 48Q135 62 82 64T29 48Z" fill="#171535" stroke="#9777da" strokeWidth="2"/>
        </g>
        <path d="M80 143Q48 126 55 149L53 162Q56 171 80 155Q110 172 107 157L105 139Q104 131 80 143" fill="#f54b88" stroke="#ffb4d4" strokeWidth="2"/>
        <circle cx="80" cy="149" r="9" fill="#ff96b4"/>
        <path d="M80 121C59 103 60 133 43 118Q49 140 80 128Q111 140 117 118C100 133 101 103 80 121" fill="#172543"/>
      </svg>
    </div>
  </div>
}

export function GameChooser({ choose }: { choose: (name: GameName) => void }) {
  return <div className="chooser">
    <div className="chooser-title">
      <h1>Choose a game <Spark/></h1>
      <p>One phone. A room full of friends.</p>
    </div>
    <div className="game-cards">
      <article className="game-card bluff">
        <div className="game-art"><Mascots/></div>
        <div className="game-copy">
          <span className="capacity"><Icon name="users" size={17}/>3–12 players</span>
          <h2>Imposter</h2>
          <p>Give clues and vote out the imposter.</p>
          <Button className="primary" onClick={() => choose('imposter')} aria-label="Play Imposter">Play Imposter <Icon name="arrow"/></Button>
        </div>
      </article>
      <article className="game-card classic">
        <div className="game-art"><Mime/></div>
        <div className="game-copy">
          <span className="capacity"><Icon name="users" size={17}/>4–12 players</span>
          <h2>Charades</h2>
          <p>One player acts. Their teammates guess.</p>
          <Button className="primary" onClick={() => choose('classic')} aria-label="Play Charades">Play Charades <Icon name="arrow"/></Button>
        </div>
      </article>
      <article className="game-card act">
        <div className="game-art"><Performers/></div>
        <div className="game-copy">
          <span className="capacity"><Icon name="users" size={17}/>6–12 players</span>
          <h2>Reverse Charades</h2>
          <p>The team acts together. One player guesses.</p>
          <Button className="primary" onClick={() => choose('reverse')} aria-label="Play Reverse Charades">Play Reverse Charades <Icon name="arrow"/></Button>
        </div>
      </article>
    </div>
  </div>
}

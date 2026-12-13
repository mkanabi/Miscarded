// src/components/PlayerList.jsx
const AVATAR_COLORS = ['#ff5a5f', '#3d8bff', '#22b573', '#ff9f1c', '#9b5de5', '#00b8d9', '#f15bb5', '#8ac926'];

const colorFor = (name) => {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.codePointAt(0)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

export const Avatar = ({ name, size }) => (
  <span
    className={`player__avatar${size === 'lg' ? ' player__avatar--lg' : ''}`}
    style={{ background: colorFor(name) }}
    aria-hidden="true"
  >
    {[...name][0]?.toUpperCase()}
  </span>
);

// `scores` shows a points pill; `extra(player)` renders anything else at the end of the row.
const PlayerList = ({ players, host, me, hostLabel, youLabel, scores, ptsLabel, extra, highlight }) => (
  <ul className="player-list">
    {players.map((player) => (
      <li
        key={player}
        className={`player${player === me ? ' player--me' : ''}${highlight === player ? ' player--highlight' : ''}`}
      >
        <span className="player__avatar-wrap">
          <Avatar name={player} />
          {player === host && (
            <span className="player__crown" title={hostLabel}>
              👑<span className="visually-hidden">{hostLabel}</span>
            </span>
          )}
        </span>
        <span className="player__name" dir="auto">{player}</span>
        {player === me && <span className="tag tag--you">{youLabel}</span>}
        {extra && extra(player)}
        {scores && (
          <span className="score-pill">
            {scores[player] || 0} <small>{ptsLabel}</small>
          </span>
        )}
      </li>
    ))}
  </ul>
);

export default PlayerList;

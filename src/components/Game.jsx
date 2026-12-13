import { useEffect, useState, useContext, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { onSnapshot } from 'firebase/firestore';
import { LanguageContext } from '../LanguageContext';
import translations from '../translations';
import audioManager from '../audioManager';
import { useFlashMessage } from '../utils/useFlashMessage';
import { getCategories, pickPair } from '../data/words';
import PlayerList, { Avatar } from './PlayerList';
import {
  GameError,
  VOTE_SECONDS,
  castVote,
  clearGameStorage,
  dealRound,
  describeEvent,
  endGame,
  gameRef,
  leaveGame,
  parseCustomWords,
  revealRound,
  shuffle,
  startVoting,
} from '../utils/game';

const MIN_CUSTOM_WORDS = 5;

const Game = () => {
  const { gameCode } = useParams();
  const navigate = useNavigate();
  const userName = localStorage.getItem('userName');
  const [game, setGame] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('random');
  const [customWords, setCustomWords] = useState('');
  const [blankMode, setBlankMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, flash] = useFlashMessage();
  const { language } = useContext(LanguageContext);
  const t = translations[language];
  const tRef = useRef(t);
  tRef.current = t;
  const leaving = useRef(false);
  const autoDealing = useRef(false);
  const lastEventAt = useRef(Date.now());

  const players = game?.players || [];
  const host = game?.host || '';
  const words = game?.words || [];
  const phase = game?.phase || 'clue';
  const votes = game?.votes || {};
  const scores = game?.scores || {};
  const result = game?.result || null;
  const isHost = host === userName;
  const me = words.find((w) => w.uid === userName);
  const isBlankMisCarded = Boolean(me?.odd && me.word === null);
  const myWord = me?.word || '';
  const dealt = words.length > 0;
  const categories = getCategories(language);

  useEffect(() => {
    if (!userName) {
      navigate(`/join/${gameCode}`);
      return undefined;
    }

    let leaveTimer = null;
    const unsubscribe = onSnapshot(
      gameRef(gameCode),
      (snap) => {
        if (leaving.current) return;
        if (!snap.exists() || snap.data().status === 'ended') {
          clearGameStorage(gameCode);
          setGame((g) => (g ? { ...g, status: 'ended', words: [] } : g));
          flash(tRef.current.gameEnded);
          leaveTimer = setTimeout(() => navigate('/choose'), 2500);
          return;
        }
        const data = snap.data();
        if (!(data.players || []).includes(userName)) {
          clearGameStorage(gameCode);
          navigate(`/join/${gameCode}`);
          return;
        }
        if (data.status === 'waiting') {
          navigate(`/lobby/${gameCode}`);
          return;
        }
        setGame(data);
        if (data.event && data.event.at > lastEventAt.current) {
          lastEventAt.current = data.event.at;
          switch (data.event.type) {
            case 'shuffled':
              if (navigator.vibrate) navigator.vibrate(60);
              audioManager.play('deal');
              if (data.starter === userName) setTimeout(() => audioManager.play('yourTurn'), 450);
              break;
            case 'voting':
              audioManager.play('voteStart');
              break;
            case 'reveal':
              audioManager.play('drumroll');
              audioManager.play(data.result?.caught ? 'caught' : 'escaped', 0.75);
              break;
            case 'left':
            case 'newHost':
              audioManager.play('leave');
              break;
            default:
          }
          const text = describeEvent(data.event, tRef.current);
          if (text) flash(text);
        }
      },
      (error) => {
        console.error('Game listener error:', error);
        flash(tRef.current.connectionError);
      },
    );

    return () => {
      clearTimeout(leaveTimer);
      unsubscribe();
    };
  }, [gameCode, userName, navigate, flash]);

  const deal = async (choice) => {
    let round;
    if (choice === 'custom') {
      const list = parseCustomWords(customWords);
      if (list.length < MIN_CUSTOM_WORDS) throw new GameError('minFiveWords');
      const [majorityWord, oddWord] = shuffle(list);
      round = { majorityWord, oddWord, category: { emoji: '✏️', name: t.custom }, key: null };
    } else {
      round = pickPair(categories, choice, game?.usedPairs || []);
      if (!round) throw new GameError('noCategories');
    }
    await dealRound(gameCode, {
      majorityWord: round.majorityWord,
      oddWord: round.oddWord,
      category: round.category,
      pairKey: round.key,
      blank: blankMode,
    });
  };

  const showError = (error) => {
    if (!(error instanceof GameError)) console.error(error);
    audioManager.playFail();
    flash(t[error.message] || t.shuffleError);
  };

  // A fresh game has no words yet: the host deals the first round automatically.
  useEffect(() => {
    if (!isHost || game?.status !== 'started' || dealt || autoDealing.current) return;
    autoDealing.current = true;
    deal('random')
      .catch(showError)
      .finally(() => {
        autoDealing.current = false;
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHost, game?.status, dealt]);

  // ---- Voting countdown ----
  // Each phone counts down from the moment it sees voting start. When time is up the host's phone
  // reveals the round; everyone else's phone does it 2s later as a backup (e.g. host's screen is locked).
  const [voteLeftMs, setVoteLeftMs] = useState(VOTE_SECONDS * 1000);
  const voteLeft = Math.ceil(voteLeftMs / 1000);
  const votingKey = phase === 'vote' ? `${game?.round || 0}` : null;
  useEffect(() => {
    if (!votingKey) return undefined;
    const endsAt = Date.now() + VOTE_SECONDS * 1000;
    const graceMs = isHost ? 0 : 2000;
    let revealed = false;
    let lastTick = null;
    setVoteLeftMs(VOTE_SECONDS * 1000);
    const timer = setInterval(() => {
      const leftMs = endsAt - Date.now();
      setVoteLeftMs(Math.max(0, leftMs));
      const secs = Math.ceil(leftMs / 1000);
      if (secs >= 1 && secs <= 3 && secs !== lastTick) {
        lastTick = secs;
        audioManager.play('tick', secs);
      }
      if (leftMs <= -graceMs && !revealed) {
        revealed = true;
        clearInterval(timer);
        revealRound(gameCode).catch((error) => console.error('Auto reveal failed:', error));
      }
    }, 100);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [votingKey]);

  const run = async (action, sound) => {
    if (busy) return;
    if (sound) audioManager.play(sound);
    else audioManager.playButtonClick();
    setBusy(true);
    try {
      await action();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  };

  const exitGame = async () => {
    audioManager.playButtonClick();
    leaving.current = true;
    try {
      await leaveGame(gameCode, userName);
    } catch (error) {
      console.error('Error leaving game:', error);
    }
    navigate('/choose');
  };

  const handleEndGame = async () => {
    audioManager.playButtonClick();
    leaving.current = true;
    try {
      await endGame(gameCode);
    } catch (error) {
      console.error('Error ending game:', error);
    }
    navigate('/choose');
  };

  const votedCount = players.filter((p) => votes[p]).length;
  const myVote = votes[userName];
  const ranked = [...players].sort((a, b) => (scores[b] || 0) - (scores[a] || 0));
  const showScores = (game?.round || 0) > 0 && Object.keys(scores).length > 0;

  return (
    <div className="page page--game">
      {message && <p className="message" role="status">{message}</p>}

      {/* ---- The card ---- */}
      <section className="word-card-wrap">
        <div
          className={`word-card${dealt ? ' is-dealt' : ''}${isBlankMisCarded ? ' word-card--blank' : ''}`}
          key={`${game?.round || 0}`}
        >
          <span className="word-card__corner" aria-hidden="true">?</span>
          {game?.round > 0 && (
            <p className="word-card__round">
              {t.round} {game.round}
            </p>
          )}
          {isBlankMisCarded ? (
            <>
              <p className="word-card__word">🤫</p>
              <p className="word-card__title">{t.youAreMisCarded}</p>
              <p className="word-card__hint">{t.blendIn}</p>
            </>
          ) : (
            <>
              <p className="word-card__label">{t.yourWord}</p>
              <p className="word-card__word">{myWord || t.waitingForWords}</p>
            </>
          )}
          {dealt && game?.category && (
            <p className="word-card__category">
              {game.category.emoji} {game.category.name}
            </p>
          )}
          <span className="word-card__corner word-card__corner--bottom" aria-hidden="true">?</span>
        </div>
      </section>

      {/* ---- Round phase ---- */}
      {dealt && phase === 'clue' && (
        <section className="card card--phase">
          <div className="starter">
            <Avatar name={game.starter || '?'} size="lg" />
            <p className="starter__text">
              🎤{' '}
              <bdi>
                <strong>{game.starter}</strong>
              </bdi>{' '}
              {t.goesFirst}
            </p>
          </div>
          <p className="hint">{t.clueHint}</p>
          {isHost && (
            <button className="btn btn--secondary btn--block" disabled={busy} onClick={() => run(() => startVoting(gameCode))}>
              🗳️ {t.startVoting}
            </button>
          )}
        </section>
      )}

      {dealt && phase === 'vote' && (
        <section className="card card--phase">
          <div className={`countdown${voteLeft <= 3 ? ' countdown--urgent' : ''}`} role="timer" aria-live="off">
            <span className="countdown__num">{voteLeft}</span>
            <span
              className="countdown__bar"
              style={{ '--progress': voteLeftMs / (VOTE_SECONDS * 1000) }}
              aria-hidden="true"
            />
          </div>
          <h2 className="subtitle">{t.votePrompt}</h2>
          <div className="vote-grid">
            {players
              .filter((p) => p !== userName)
              .map((p) => (
                <button
                  key={p}
                  className={`vote-option${myVote === p ? ' is-picked' : ''}`}
                  aria-pressed={myVote === p}
                  disabled={busy || voteLeft === 0}
                  onClick={() => run(() => castVote(gameCode, userName, p), 'vote')}
                >
                  <Avatar name={p} />
                  <span className="vote-option__name" dir="auto">{p}</span>
                </button>
              ))}
          </div>
          <p className="hint">
            {myVote ? `✅ ${t.youVoted} · ` : ''}
            {votedCount}/{players.length} {t.voted}
          </p>
          {isHost && (
            <button className="btn btn--secondary btn--block" disabled={busy} onClick={() => run(() => revealRound(gameCode))}>
              🃏 {t.revealNow}
            </button>
          )}
        </section>
      )}

      {phase === 'reveal' && result && (
        <section className={`card card--reveal ${result.caught ? 'is-caught' : 'is-escaped'}`}>
          <span className={`stamp ${result.caught ? 'stamp--caught' : 'stamp--escaped'}`}>
            {result.caught ? `🎯 ${t.caught}` : `😈 ${t.escaped}`}
          </span>
          {result.odd && (
            <div className="reveal-who">
              <Avatar name={result.odd} size="lg" />
              <p>
                <bdi>
                  <strong>{result.odd}</strong>
                </bdi>{' '}
                {t.wasMisCarded}
              </p>
            </div>
          )}
          <div className="reveal-words">
            <div>
              <span>{t.everyoneHad}</span>
              <strong>{result.majorityWord}</strong>
            </div>
            <div className="reveal-words__odd">
              <span>{t.misCardedHad}</span>
              <strong>{result.oddWord ?? `🤫 ${t.blankCard}`}</strong>
            </div>
          </div>
          {Object.keys(result.tally || {}).length === 0 && <p className="hint">{t.noVotes}</p>}
        </section>
      )}

      {/* ---- Players / scoreboard ---- */}
      <section className="card">
        <div className="section-head">
          <h2 className="subtitle">{showScores ? `🏆 ${t.scores}` : t.playersInGame}</h2>
          <span className="count count--ok">{players.length}</span>
        </div>
        <PlayerList
          players={showScores ? ranked : players}
          host={host}
          me={userName}
          hostLabel={t.host}
          youLabel={t.you}
          scores={showScores ? scores : null}
          ptsLabel={t.pts}
          highlight={phase === 'reveal' ? result?.odd : null}
          extra={(p) => (
            <>
              {phase === 'reveal' && result?.tally?.[p] > 0 && (
                <span className="tag tag--votes">🗳️ {result.tally[p]}</span>
              )}
              {phase === 'reveal' && result?.gained?.[p] > 0 && (
                <span className="tag tag--gain" dir="ltr">+{result.gained[p]}</span>
              )}
            </>
          )}
        />

        {isHost && phase !== 'vote' && (
          <div className="host-panel">
            <h3 className="host-panel__title">👑 {t.hostControls}</h3>
            <label className="field-label">
              {t.selectCategory}
              <select className="field" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                <option value="random">🎲 {t.random}</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.emoji} {category.name}
                  </option>
                ))}
                <option value="custom">✏️ {t.custom}</option>
              </select>
            </label>
            {selectedCategory === 'custom' && (
              <input
                type="text"
                className="field"
                placeholder={t.enterCustomWords}
                aria-label={t.enterCustomWords}
                value={customWords}
                onChange={(e) => setCustomWords(e.target.value)}
              />
            )}
            <label className="toggle">
              <input type="checkbox" checked={blankMode} onChange={(e) => setBlankMode(e.target.checked)} />
              <span className="toggle__track" aria-hidden="true" />
              <span>🤫 {t.blankMode}</span>
            </label>
            <button
              onClick={() => run(() => deal(selectedCategory))}
              className="btn btn--blue btn--block"
              disabled={busy}
            >
              {phase === 'reveal' ? `▶ ${t.nextRound}` : `🔀 ${t.shuffleWords}`}
            </button>
            <button onClick={handleEndGame} className="btn btn--danger btn--block">{t.endGame}</button>
          </div>
        )}

        <div className="actions">
          <button onClick={exitGame} className="btn btn--danger-outline btn--block">{t.exitGame}</button>
        </div>
      </section>
    </div>
  );
};

export default Game;

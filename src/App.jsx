import { useState, useEffect } from "react";
import Card from "./components/Card.jsx";
import "./App.css";

const apiKey = import.meta.env.VITE_GIPHY_API;
const API_URL = `https://api.giphy.com/v1/gifs/search?api_key=${apiKey}&q=spongebob&limit=12&rating=g`;
const EXPLOSION_URL = `https://api.giphy.com/v1/stickers/search?api_key=${apiKey}&q=explosion&limit=10&rating=g`;

function App() {
  const [clicked, setClicked] = useState(new Set());
  const [cardList, setCardList] = useState([]);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [won, setWon] = useState(false);
  const [explosionGif, setExplosionGif] = useState(null);

  useEffect(() => {
    async function init() {
      const [cardsRes, explosionRes] = await Promise.all([
        fetch(API_URL),
        fetch(EXPLOSION_URL),
      ]);
      const cardsData = await cardsRes.json();
      const explosionData = await explosionRes.json();

      setCardList(
        cardsData.data.map((gif) => ({
          id: gif.id,
          title: gif.title,
          imageUrl: gif.images.fixed_height.url,
        })),
      );

      if (explosionData.data.length) {
        setExplosionGif(explosionData.data[0].images.original.url);
      }
    }
    init();
  }, []);

  function shuffleList(list) {
    return [...list].sort(() => Math.random() - 0.5);
  }

  function handleClick(id) {
    if (clicked.has(id)) {
      setHighScore(Math.max(highScore, score));
      setClicked(new Set());
      setScore(0);
      setCardList(shuffleList(cardList));
    } else {
      const next = new Set(clicked);
      next.add(id);
      const nextScore = score + 1;
      setClicked(next);
      setScore(nextScore);
      setCardList(shuffleList(cardList));
      if (nextScore === 1) {
        setHighScore(Math.max(highScore, nextScore));
        setWon(true);
      }
    }
  }

  function handleExplosionEnd() {
    setWon(false);
    setClicked(new Set());
    setScore(0);
    setCardList(shuffleList(cardList));
  }

  return (
    <>
      <header className="game-header">
        <div className="game-header-left">
          <h1>Spongebob Memory</h1>
          <p className="instructions">
            Click each spongebob once. Don't repeat!
          </p>
        </div>
        <div className="scoreboard">
          <span>Score: {score}</span>
          <span>Best: {highScore}</span>
        </div>
      </header>
      <div className="card-grid">
        {cardList.map((card) => (
          <Card
            key={card.id}
            id={card.id}
            img={card.imageUrl}
            title={card.title}
            handleClick={handleClick}
          />
        ))}
      </div>
      {won && explosionGif && (
        <img
          className="explosion-gif"
          src={explosionGif}
          alt="explosion"
          onAnimationEnd={handleExplosionEnd}
        />
      )}
    </>
  );
}

export default App;

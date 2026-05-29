export default function Card({ id, img, title, handleClick }) {
  return (
    <div className="card" onClick={() => handleClick(id)}>
      <img src={img} alt={title} />
    </div>
  );
}

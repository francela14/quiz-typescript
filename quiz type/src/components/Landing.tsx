import logo from "../img/pngtree-supermarket-logo-vector-png-image_17472458.webp";
import "../style/Landing.css";

type Props = {}

function Landing(props: Props) {
  return (
    <div className="landing-container">
      <div className="landing-logo-container">
        <img src={logo} alt="Nasling Market" className="landing-logo" />
      </div>
      <h1 className="landing-title">¡Bienvenido a Nasling Market! 🛒</h1>
      <p className="landing-subtitle">
        Tu supermercado de confianza, ahora más rápido, seguro y moderno.
        Explora nuestros productos y disfruta de una experiencia de compra <span className="landing-accent">premium</span>.
      </p>
    </div>
  );
}

export default Landing;

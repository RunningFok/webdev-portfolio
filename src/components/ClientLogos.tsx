import chanelLogo from "../assets/clients/chanel.svg";
import fwdLogo from "../assets/clients/fwd.svg";
import hksarCsdLogo from "../assets/clients/hksar-csd.svg";
import hulaLogo from "../assets/clients/hula.png";
import marzoniLogo from "../assets/clients/marzoni.jpeg";
import mcdonaldsLogo from "../assets/clients/mcdonalds.svg";
import optLogo from "../assets/clients/opt-logo.png";
import toveLogo from "../assets/clients/tove.png";
import vibewiseLogo from "../assets/clients/vibewise-logo.png";

interface ClientItem {
  name: string;
  src: string;
  darkCircle?: boolean;
  large?: boolean;
}

const CLIENTS: ClientItem[] = [
  { name: "HKSAR C&SD", src: hksarCsdLogo, large: true },
  { name: "McDonald's", src: mcdonaldsLogo, large: true },
  { name: "FWD MAX", src: fwdLogo },
  { name: "Chanel", src: chanelLogo },
  { name: "The HULA", src: hulaLogo, large: true },
  { name: "Tove & Libra", src: toveLogo },
  { name: "Marzoni", src: marzoniLogo },
  { name: "VibeWise", src: vibewiseLogo, large: true },
  { name: "Optimise Personal Training", src: optLogo, darkCircle: true },
];

function ClientTrack({ ariaHidden = false }: { ariaHidden?: boolean }) {
  return (
    <div className="clients-track" aria-hidden={ariaHidden}>
      {CLIENTS.map((c) => (
        <div
          key={c.name}
          className="client-logo-card"
          data-tooltip={c.name}
          aria-label={c.name}
        >
          {c.darkCircle ? (
            <div className="client-logo-circle">
              <img src={c.src} alt={c.name} className="client-logo-circle-img" />
            </div>
          ) : (
            <img
              src={c.src}
              alt={c.name}
              className={`client-logo-img ${c.large ? "client-logo-img--large" : ""}`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

export default function ClientLogos() {
  return (
    <div className="clients-marquee">
      <ClientTrack />
      <ClientTrack ariaHidden />
    </div>
  );
}

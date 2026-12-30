import { LOGO_SRC, SLOGAN } from '../config'

export default function Footer() {
  return (
    <footer id="actualites" className="footer">
      <img src={LOGO_SRC} alt="WISWIN" width={40} height={40} />
      <p>{SLOGAN}</p>
      <p className="footer__legal">© {new Date().getFullYear()} WISWIN. Tous droits réservés.</p>
    </footer>
  )
}
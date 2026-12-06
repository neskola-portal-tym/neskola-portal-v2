import Link from 'next/link'

/** Stejná stránka pro neplatný token i neexistující adresu, aby nešlo poznat rozdíl. */
export default function NotFound() {
  return (
    <div className="card login">
      <div className="bar" />
      <h1>Tahle stránka neexistuje</h1>
      <p>Odkaz je neplatný nebo se v něm překlepl znak. Zkus ho otevřít znovu přímo z e-mailu.</p>
      <Link className="btn" href="/">
        Na úvod
      </Link>
    </div>
  )
}

import Link from "next/link";
import Identity from "./Identity";

export default function Header() {
    return (
        <header>
            <nav className="navbar navbar-expand-sm navbar-toggleable-sm navbar-light bg-white border-bottom box-shadow mb-3">
                <div className="container">
                    <Link href="/" className="navbar-brand">PokerApp</Link>
                    <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target=".navbar-collapse" aria-controls="navbarSupportedContent"
                            aria-expanded="false" aria-label="Toggle navigation">
                        <span className="navbar-toggler-icon"></span>
                    </button>
                    <div className="navbar-collapse collapse d-sm-inline-flex justify-content-between">
                        <ul className="navbar-nav flex-grow-1">
                            <li className="nav-item">
                                <Link href="/" className="nav-link text-dark">Home</Link>
                            </li>
                            <li className="nav-item">
                                <Link href="/poker/dealers" className="nav-link text-dark">Dealers</Link>
                            </li>
                            <li className="nav-item">
                                <Link href="/poker/locations" className="nav-link text-dark">Locations</Link>
                            </li>
                            <li className="nav-item">
                                <Link href="/poker/placements" className="nav-link text-dark">Placements</Link>
                            </li>
                            <li className="nav-item">
                                <Link href="/poker/prizes" className="nav-link text-dark">Prizes</Link>
                            </li>
                            <li className="nav-item">
                                <Link href="/poker/tables" className="nav-link text-dark">Tables</Link>
                            </li>
                            <li className="nav-item">
                                <Link href="/poker/tournaments" className="nav-link text-dark">Tournaments</Link>
                            </li>
                            <li className="nav-item">
                                <Link href="/poker/tournamenttypes" className="nav-link text-dark">TournamentTypes</Link>
                            </li>
                            <li className="nav-item">
                                <Link href="/poker/units" className="nav-link text-dark">Units</Link>
                            </li>
                            <li className="nav-item">
                                <Link href="/poker/userintournaments" className="nav-link text-dark">UserInTournaments</Link>
                            </li>
                        </ul>
                        <Identity/>
                    </div>
                </div>
            </nav>
        </header>
    );
}